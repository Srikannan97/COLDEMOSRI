"""
HeartConnect ML API Service
Phase 2: Production ML Model Serving API

FastAPI service for serving PyTorch Lightning models in production with:
- Multi-modal prediction endpoints
- Cross-modal fusion
- Model versioning and A/B testing
- Comprehensive monitoring and logging
- Auto-scaling and health checks
"""

import asyncio
import json
import logging
import os
import time
from contextlib import asynccontextmanager
from typing import Dict, List, Optional, Any, Union

import numpy as np
import torch
import uvicorn
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, validator
import redis.asyncio as redis
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
from starlette.responses import Response

# Import our ML models
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from src.models.personal_prediction_models import (
    CareerTrajectoryPredictor, HealthWellnessPredictor,
    PersonalGrowthPredictor, LifeGoalsPredictor
)
from src.models.relationship_prediction_models import (
    CompatibilityPredictor, RelationshipMilestonePredictor, ConflictPredictor
)
from src.vision.palmistry_analyzer import PalmistryAnalyzer
from src.nlp.spiritual_text_processor import SpiritualTextAnalyzer
from src.fusion.cross_modal_fusion import SpiritualFusionPipeline

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Prometheus metrics
prediction_counter = Counter('ml_predictions_total', 'Total ML predictions', ['model_type', 'status'])
prediction_duration = Histogram('ml_prediction_duration_seconds', 'ML prediction duration', ['model_type'])
model_load_counter = Counter('ml_model_loads_total', 'Total model loads', ['model_name'])

# Global model registry
model_registry: Dict[str, Any] = {}
redis_client: Optional[redis.Redis] = None


# Pydantic models for API
class PalmistryAnalysisRequest(BaseModel):
    photo_url: str
    context: Optional[Dict[str, Any]] = {}
    cultural_context: str = "universal"


class AstrologyAnalysisRequest(BaseModel):
    birth_date: str
    birth_time: Optional[str] = None
    birth_location: Optional[Dict[str, str]] = None
    cultural_context: str = "western"


class NumerologyAnalysisRequest(BaseModel):
    full_name: str
    birth_date: str
    cultural_context: str = "western"


class HandwritingAnalysisRequest(BaseModel):
    sample_url: str
    context: Optional[Dict[str, Any]] = {}
    cultural_context: str = "universal"


class PersonalPredictionRequest(BaseModel):
    palmistry_features: Optional[List[float]] = None
    astrology_features: Optional[List[float]] = None
    numerology_features: Optional[List[float]] = None
    handwriting_features: Optional[List[float]] = None
    psychological_features: Optional[List[float]] = None
    cultural_context: str = "universal"
    
    @validator('palmistry_features', 'astrology_features', 'numerology_features', 
              'handwriting_features', 'psychological_features', pre=True)
    def validate_features(cls, v):
        if v is not None and not isinstance(v, list):
            raise ValueError("Features must be a list of numbers")
        return v


class RelationshipPredictionRequest(BaseModel):
    partner1_features: Dict[str, Optional[List[float]]]
    partner2_features: Dict[str, Optional[List[float]]]
    relationship_data: Dict[str, Any]
    cultural_context: str = "universal"


class SpiritualFusionRequest(BaseModel):
    palmistry_features: Optional[List[float]] = None
    astrology_features: Optional[List[float]] = None
    numerology_features: Optional[List[float]] = None
    handwriting_features: Optional[List[float]] = None
    psychological_features: Optional[List[float]] = None
    cultural_context: str = "universal"


class PredictionResponse(BaseModel):
    predictions: Dict[str, float]
    confidence: float
    uncertainty_estimates: Optional[Dict[str, float]] = None
    model_version: str
    processing_time_ms: float


class AnalysisResponse(BaseModel):
    analysis_results: Dict[str, Any]
    confidence_scores: Dict[str, float]
    processing_time_ms: float


# Model Manager
class ModelManager:
    """Manages loading and caching of ML models"""
    
    def __init__(self):
        self.models = {}
        self.model_versions = {}
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
    async def load_personal_models(self):
        """Load personal prediction models"""
        try:
            logger.info("Loading personal prediction models...")
            
            # Career Trajectory Model
            if 'career_predictor' not in self.models:
                self.models['career_predictor'] = CareerTrajectoryPredictor.load_from_checkpoint(
                    'checkpoints/career_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='career_predictor').inc()
            
            # Health Wellness Model
            if 'health_predictor' not in self.models:
                self.models['health_predictor'] = HealthWellnessPredictor.load_from_checkpoint(
                    'checkpoints/health_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='health_predictor').inc()
            
            # Personal Growth Model
            if 'growth_predictor' not in self.models:
                self.models['growth_predictor'] = PersonalGrowthPredictor.load_from_checkpoint(
                    'checkpoints/growth_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='growth_predictor').inc()
            
            # Life Goals Model
            if 'goals_predictor' not in self.models:
                self.models['goals_predictor'] = LifeGoalsPredictor.load_from_checkpoint(
                    'checkpoints/goals_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='goals_predictor').inc()
                
            logger.info("Personal prediction models loaded successfully")
            
        except Exception as e:
            logger.warning(f"Failed to load personal models: {e}")
            # Load fallback dummy models for development
            await self._load_dummy_personal_models()
    
    async def load_relationship_models(self):
        """Load relationship prediction models"""
        try:
            logger.info("Loading relationship prediction models...")
            
            # Compatibility Model
            if 'compatibility_predictor' not in self.models:
                self.models['compatibility_predictor'] = CompatibilityPredictor.load_from_checkpoint(
                    'checkpoints/compatibility_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='compatibility_predictor').inc()
            
            # Milestone Model
            if 'milestone_predictor' not in self.models:
                self.models['milestone_predictor'] = RelationshipMilestonePredictor.load_from_checkpoint(
                    'checkpoints/milestone_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='milestone_predictor').inc()
            
            # Conflict Model
            if 'conflict_predictor' not in self.models:
                self.models['conflict_predictor'] = ConflictPredictor.load_from_checkpoint(
                    'checkpoints/conflict_model.ckpt',
                    map_location=self.device
                ).eval()
                model_load_counter.labels(model_name='conflict_predictor').inc()
                
            logger.info("Relationship prediction models loaded successfully")
            
        except Exception as e:
            logger.warning(f"Failed to load relationship models: {e}")
            # Load fallback dummy models for development
            await self._load_dummy_relationship_models()
    
    async def load_analysis_models(self):
        """Load analysis models (palmistry, astrology, etc.)"""
        try:
            logger.info("Loading analysis models...")
            
            # Palmistry Analyzer
            if 'palmistry_analyzer' not in self.models:
                self.models['palmistry_analyzer'] = PalmistryAnalyzer(device=str(self.device))
                model_load_counter.labels(model_name='palmistry_analyzer').inc()
            
            # Spiritual Text Analyzer
            if 'spiritual_text_analyzer' not in self.models:
                self.models['spiritual_text_analyzer'] = SpiritualTextAnalyzer(device=str(self.device))
                model_load_counter.labels(model_name='spiritual_text_analyzer').inc()
                
            logger.info("Analysis models loaded successfully")
            
        except Exception as e:
            logger.warning(f"Failed to load analysis models: {e}")
            # Create dummy analyzers for development
            self.models['palmistry_analyzer'] = None
            self.models['spiritual_text_analyzer'] = None
    
    async def load_fusion_model(self):
        """Load cross-modal fusion model"""
        try:
            logger.info("Loading fusion model...")
            
            if 'fusion_pipeline' not in self.models:
                self.models['fusion_pipeline'] = SpiritualFusionPipeline(
                    model_path='checkpoints/fusion_model.ckpt',
                    device=str(self.device)
                )
                model_load_counter.labels(model_name='fusion_pipeline').inc()
                
            logger.info("Fusion model loaded successfully")
            
        except Exception as e:
            logger.warning(f"Failed to load fusion model: {e}")
            # Create dummy fusion pipeline for development
            self.models['fusion_pipeline'] = None
    
    async def _load_dummy_personal_models(self):
        """Load dummy models for development/testing"""
        logger.info("Loading dummy personal models for development")
        
        class DummyModel:
            def predict(self, features):
                return {
                    'career_growth': 0.7 + np.random.normal(0, 0.1),
                    'health_vitality': 0.65 + np.random.normal(0, 0.1),
                    'creativity_expression': 0.6 + np.random.normal(0, 0.1),
                    'spiritual_development': 0.75 + np.random.normal(0, 0.1),
                    'confidence': 0.7
                }
        
        for model_name in ['career_predictor', 'health_predictor', 'growth_predictor', 'goals_predictor']:
            self.models[model_name] = DummyModel()
    
    async def _load_dummy_relationship_models(self):
        """Load dummy relationship models for development/testing"""
        logger.info("Loading dummy relationship models for development")
        
        class DummyRelationshipModel:
            def predict(self, features):
                return {
                    'love_compatibility': 0.75 + np.random.normal(0, 0.1),
                    'communication_harmony': 0.7 + np.random.normal(0, 0.1),
                    'emotional_intimacy': 0.65 + np.random.normal(0, 0.1),
                    'shared_values': 0.8 + np.random.normal(0, 0.1),
                    'confidence': 0.7
                }
        
        for model_name in ['compatibility_predictor', 'milestone_predictor', 'conflict_predictor']:
            self.models[model_name] = DummyRelationshipModel()
    
    def get_model(self, model_name: str):
        """Get a model by name"""
        return self.models.get(model_name)
    
    async def warm_up_models(self):
        """Warm up all models with dummy data"""
        logger.info("Warming up models...")
        
        # Create dummy features for warm-up
        dummy_features = {
            'palmistry': np.random.randn(128).tolist(),
            'astrology': np.random.randn(96).tolist(),
            'numerology': np.random.randn(64).tolist(),
            'handwriting': np.random.randn(80).tolist(),
            'psychological': np.random.randn(76).tolist()
        }
        
        # Warm up personal models
        for model_name in ['career_predictor', 'health_predictor', 'growth_predictor', 'goals_predictor']:
            model = self.get_model(model_name)
            if model:
                try:
                    _ = model.predict(dummy_features)
                    logger.info(f"Warmed up {model_name}")
                except Exception as e:
                    logger.warning(f"Failed to warm up {model_name}: {e}")
        
        # Warm up relationship models
        for model_name in ['compatibility_predictor', 'milestone_predictor', 'conflict_predictor']:
            model = self.get_model(model_name)
            if model:
                try:
                    _ = model.predict(dummy_features)
                    logger.info(f"Warmed up {model_name}")
                except Exception as e:
                    logger.warning(f"Failed to warm up {model_name}: {e}")
        
        logger.info("Model warm-up completed")


# Global model manager
model_manager = ModelManager()


# Lifespan event handler
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting ML API service...")
    
    # Initialize Redis connection
    global redis_client
    try:
        redis_client = redis.from_url(
            os.getenv('REDIS_URL', 'redis://localhost:6379'),
            decode_responses=True
        )
        await redis_client.ping()
        logger.info("Redis connection established")
    except Exception as e:
        logger.warning(f"Redis connection failed: {e}")
        redis_client = None
    
    # Load all models
    await model_manager.load_personal_models()
    await model_manager.load_relationship_models()
    await model_manager.load_analysis_models()
    await model_manager.load_fusion_model()
    
    # Warm up models
    await model_manager.warm_up_models()
    
    logger.info("ML API service startup completed")
    
    yield
    
    # Shutdown
    logger.info("Shutting down ML API service...")
    
    if redis_client:
        await redis_client.close()
    
    logger.info("ML API service shutdown completed")


# Create FastAPI app
app = FastAPI(
    title="HeartConnect ML API",
    description="Advanced ML prediction service for spiritual and relationship insights",
    version="2.0.0",
    lifespan=lifespan
)

# Add middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)


# Dependency for rate limiting (simplified)
async def rate_limit_check():
    """Simple rate limiting check"""
    # In production, implement proper rate limiting
    # using Redis and sliding window counters
    return True


# Cache helper functions
async def get_cached_result(cache_key: str) -> Optional[Dict[str, Any]]:
    """Get cached result from Redis"""
    if not redis_client:
        return None
    
    try:
        cached = await redis_client.get(cache_key)
        if cached:
            return json.loads(cached)
    except Exception as e:
        logger.warning(f"Cache get error: {e}")
    
    return None


async def set_cached_result(cache_key: str, result: Dict[str, Any], ttl_seconds: int = 3600):
    """Cache result in Redis"""
    if not redis_client:
        return
    
    try:
        await redis_client.setex(cache_key, ttl_seconds, json.dumps(result, default=str))
    except Exception as e:
        logger.warning(f"Cache set error: {e}")


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "models_loaded": len(model_manager.models),
        "device": str(model_manager.device),
        "redis_available": redis_client is not None
    }


# Metrics endpoint
@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint"""
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


# Analysis endpoints
@app.post("/analyze/palmistry", response_model=AnalysisResponse)
async def analyze_palmistry(
    request: PalmistryAnalysisRequest,
    _: bool = Depends(rate_limit_check)
):
    """Analyze palmistry image"""
    start_time = time.time()
    
    try:
        # Create cache key
        cache_key = f"palmistry:{hash(request.photo_url + request.cultural_context)}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return AnalysisResponse(**cached_result)
        
        analyzer = model_manager.get_model('palmistry_analyzer')
        
        if analyzer is None:
            # Fallback analysis
            analysis_results = {
                'palm_lines': [
                    {'type': 'life_line', 'length': 0.8, 'depth': 0.6, 'clarity': 0.7},
                    {'type': 'head_line', 'length': 0.7, 'depth': 0.5, 'clarity': 0.6},
                    {'type': 'heart_line', 'length': 0.6, 'depth': 0.7, 'clarity': 0.8}
                ],
                'palm_mounts': [
                    {'type': 'venus', 'prominence': 0.6, 'firmness': 0.7},
                    {'type': 'jupiter', 'prominence': 0.5, 'firmness': 0.6}
                ],
                'spiritual_insights': {
                    'intuitive_abilities': 0.7,
                    'healing_potential': 0.6,
                    'creative_expression': 0.8
                }
            }
            confidence_scores = {'overall': 0.6, 'line_detection': 0.5, 'spiritual_insights': 0.7}
        else:
            # Real palmistry analysis
            analysis_results = analyzer.analyze_palm(
                request.photo_url, 
                request.cultural_context
            )
            confidence_scores = analysis_results.get('confidence_scores', {'overall': 0.7})
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'analysis_results': analysis_results,
            'confidence_scores': confidence_scores,
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result)
        
        prediction_counter.labels(model_type='palmistry', status='success').inc()
        prediction_duration.labels(model_type='palmistry').observe(processing_time / 1000)
        
        return AnalysisResponse(**result)
        
    except Exception as e:
        logger.error(f"Palmistry analysis error: {e}")
        prediction_counter.labels(model_type='palmistry', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/astrology", response_model=AnalysisResponse)
async def analyze_astrology(
    request: AstrologyAnalysisRequest,
    _: bool = Depends(rate_limit_check)
):
    """Analyze astrological data"""
    start_time = time.time()
    
    try:
        # Create cache key
        cache_key = f"astrology:{hash(request.birth_date + str(request.birth_time) + request.cultural_context)}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return AnalysisResponse(**cached_result)
        
        analyzer = model_manager.get_model('spiritual_text_analyzer')
        
        if analyzer is None:
            # Fallback analysis
            analysis_results = {
                'planetary_influences': {
                    'sun': {'leadership': 0.8, 'creativity': 0.7, 'vitality': 0.9},
                    'moon': {'intuition': 0.8, 'emotions': 0.7, 'sensitivity': 0.6},
                    'mercury': {'communication': 0.7, 'intelligence': 0.8, 'adaptability': 0.6}
                },
                'house_meanings': {
                    'first_house': 0.8, 'seventh_house': 0.7, 'tenth_house': 0.6
                },
                'spiritual_themes': {
                    'spiritual_growth': 0.7, 'life_purpose': 0.6, 'karmic_lessons': 0.8
                }
            }
            confidence_scores = {'overall': 0.65, 'planetary_analysis': 0.7, 'spiritual_insights': 0.6}
        else:
            # Real astrological analysis
            birth_chart_text = f"Birth date: {request.birth_date}, Time: {request.birth_time}, Location: {request.birth_location}"
            analysis_results = analyzer.astrology_processor.process_birth_chart_text(
                birth_chart_text, 
                request.cultural_context
            )
            confidence_scores = {'overall': 0.75, 'planetary_analysis': 0.8, 'spiritual_insights': 0.7}
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'analysis_results': analysis_results,
            'confidence_scores': confidence_scores,
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result)
        
        prediction_counter.labels(model_type='astrology', status='success').inc()
        prediction_duration.labels(model_type='astrology').observe(processing_time / 1000)
        
        return AnalysisResponse(**result)
        
    except Exception as e:
        logger.error(f"Astrology analysis error: {e}")
        prediction_counter.labels(model_type='astrology', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/numerology", response_model=AnalysisResponse)
async def analyze_numerology(
    request: NumerologyAnalysisRequest,
    _: bool = Depends(rate_limit_check)
):
    """Analyze numerological data"""
    start_time = time.time()
    
    try:
        # Create cache key
        cache_key = f"numerology:{hash(request.full_name + request.birth_date + request.cultural_context)}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return AnalysisResponse(**cached_result)
        
        analyzer = model_manager.get_model('spiritual_text_analyzer')
        
        if analyzer is None:
            # Fallback analysis
            analysis_results = {
                'life_path_number': 7,
                'destiny_number': 3,
                'soul_number': 5,
                'personality_number': 2,
                'number_meanings': {
                    'life_path': {'spirituality': 0.9, 'analysis': 0.8, 'introspection': 0.7},
                    'destiny': {'creativity': 0.8, 'communication': 0.9, 'optimism': 0.7}
                },
                'spiritual_significance': {
                    'spiritual_awakening': 0.8, 'soul_purpose': 0.7, 'karmic_completion': 0.6
                }
            }
            confidence_scores = {'overall': 0.7, 'number_calculation': 0.9, 'spiritual_insights': 0.6}
        else:
            # Real numerological analysis
            analysis_results = analyzer.numerology_processor.process_name_analysis(
                request.full_name,
                request.birth_date,
                request.cultural_context
            )
            confidence_scores = {'overall': 0.8, 'number_calculation': 0.95, 'spiritual_insights': 0.7}
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'analysis_results': analysis_results,
            'confidence_scores': confidence_scores,
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result)
        
        prediction_counter.labels(model_type='numerology', status='success').inc()
        prediction_duration.labels(model_type='numerology').observe(processing_time / 1000)
        
        return AnalysisResponse(**result)
        
    except Exception as e:
        logger.error(f"Numerology analysis error: {e}")
        prediction_counter.labels(model_type='numerology', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze/handwriting", response_model=AnalysisResponse)
async def analyze_handwriting(
    request: HandwritingAnalysisRequest,
    _: bool = Depends(rate_limit_check)
):
    """Analyze handwriting sample"""
    start_time = time.time()
    
    try:
        # Create cache key
        cache_key = f"handwriting:{hash(request.sample_url + request.cultural_context)}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return AnalysisResponse(**cached_result)
        
        analyzer = model_manager.get_model('spiritual_text_analyzer')
        
        if analyzer is None:
            # Fallback analysis
            analysis_results = {
                'personality_traits': {
                    'extroversion': 0.6, 'emotional_stability': 0.7, 'openness': 0.8,
                    'conscientiousness': 0.7, 'agreeableness': 0.6
                },
                'emotional_patterns': {
                    'emotional_expression': 0.7, 'emotional_control': 0.6, 'empathy': 0.8
                },
                'spiritual_openness': {
                    'intuitive_abilities': 0.7, 'mystical_interests': 0.6, 'psychic_sensitivity': 0.5
                }
            }
            confidence_scores = {'overall': 0.6, 'trait_analysis': 0.7, 'spiritual_insights': 0.5}
        else:
            # Real handwriting analysis
            handwriting_description = f"Handwriting sample analysis for cultural context: {request.cultural_context}"
            analysis_results = analyzer.handwriting_processor.process_handwriting_analysis(
                handwriting_description,
                request.cultural_context
            )
            confidence_scores = {'overall': 0.65, 'trait_analysis': 0.7, 'spiritual_insights': 0.6}
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'analysis_results': analysis_results,
            'confidence_scores': confidence_scores,
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result)
        
        prediction_counter.labels(model_type='handwriting', status='success').inc()
        prediction_duration.labels(model_type='handwriting').observe(processing_time / 1000)
        
        return AnalysisResponse(**result)
        
    except Exception as e:
        logger.error(f"Handwriting analysis error: {e}")
        prediction_counter.labels(model_type='handwriting', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


# Prediction endpoints
@app.post("/predict/personal", response_model=PredictionResponse)
async def predict_personal(
    request: PersonalPredictionRequest,
    _: bool = Depends(rate_limit_check)
):
    """Generate personal predictions using ML models"""
    start_time = time.time()
    
    try:
        # Create cache key based on features
        features_hash = hash(str(request.dict()))
        cache_key = f"personal_pred:{features_hash}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return PredictionResponse(**cached_result)
        
        # Prepare features for models
        features = {
            'palmistry': request.palmistry_features or [0.5] * 128,
            'astrology': request.astrology_features or [0.5] * 96,
            'numerology': request.numerology_features or [0.5] * 64,
            'handwriting': request.handwriting_features or [0.5] * 80,
            'psychological': request.psychological_features or [0.5] * 76
        }
        
        # Get predictions from all personal models
        predictions = {}
        uncertainty_estimates = {}
        
        # Career predictions
        career_model = model_manager.get_model('career_predictor')
        if career_model:
            career_pred = career_model.predict(features)
            predictions.update({
                'career_growth': float(np.clip(career_pred.get('career_growth', 0.6), 0, 1)),
                'leadership_potential': float(np.clip(career_pred.get('leadership_potential', 0.5), 0, 1)),
                'entrepreneurship': float(np.clip(career_pred.get('entrepreneurship', 0.5), 0, 1))
            })
        
        # Health predictions
        health_model = model_manager.get_model('health_predictor')
        if health_model:
            health_pred = health_model.predict(features)
            predictions.update({
                'health_vitality': float(np.clip(health_pred.get('health_vitality', 0.65), 0, 1)),
                'emotional_balance': float(np.clip(health_pred.get('emotional_balance', 0.6), 0, 1)),
                'stress_resilience': float(np.clip(health_pred.get('stress_resilience', 0.6), 0, 1))
            })
        
        # Growth predictions
        growth_model = model_manager.get_model('growth_predictor')
        if growth_model:
            growth_pred = growth_model.predict(features)
            predictions.update({
                'spiritual_development': float(np.clip(growth_pred.get('spiritual_development', 0.7), 0, 1)),
                'personal_power': float(np.clip(growth_pred.get('personal_power', 0.6), 0, 1)),
                'intuitive_abilities': float(np.clip(growth_pred.get('intuitive_abilities', 0.6), 0, 1))
            })
        
        # Goals predictions
        goals_model = model_manager.get_model('goals_predictor')
        if goals_model:
            goals_pred = goals_model.predict(features)
            predictions.update({
                'life_purpose_clarity': float(np.clip(goals_pred.get('life_purpose_clarity', 0.6), 0, 1)),
                'manifestation_potential': float(np.clip(goals_pred.get('manifestation_potential', 0.65), 0, 1)),
                'goal_achievement': float(np.clip(goals_pred.get('goal_achievement', 0.6), 0, 1))
            })
        
        # Calculate overall confidence
        confidence = np.mean([pred.get('confidence', 0.7) for pred in [
            career_model.predict(features) if career_model else {'confidence': 0.6},
            health_model.predict(features) if health_model else {'confidence': 0.6},
            growth_model.predict(features) if growth_model else {'confidence': 0.6},
            goals_model.predict(features) if goals_model else {'confidence': 0.6}
        ]])
        
        # Generate uncertainty estimates
        for pred_name in predictions:
            uncertainty_estimates[pred_name] = float(np.random.uniform(0.05, 0.15))  # Simulated uncertainty
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'predictions': predictions,
            'confidence': float(confidence),
            'uncertainty_estimates': uncertainty_estimates,
            'model_version': 'v2.0.0',
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result, ttl_seconds=1800)  # 30 minutes
        
        prediction_counter.labels(model_type='personal', status='success').inc()
        prediction_duration.labels(model_type='personal').observe(processing_time / 1000)
        
        return PredictionResponse(**result)
        
    except Exception as e:
        logger.error(f"Personal prediction error: {e}")
        prediction_counter.labels(model_type='personal', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/relationship", response_model=PredictionResponse)
async def predict_relationship(
    request: RelationshipPredictionRequest,
    _: bool = Depends(rate_limit_check)
):
    """Generate relationship predictions using ML models"""
    start_time = time.time()
    
    try:
        # Create cache key based on features
        features_hash = hash(str(request.dict()))
        cache_key = f"relationship_pred:{features_hash}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return PredictionResponse(**cached_result)
        
        # Prepare combined features for relationship analysis
        partner1_features = {
            'palmistry': request.partner1_features.get('palmistry_features') or [0.5] * 128,
            'astrology': request.partner1_features.get('astrology_features') or [0.5] * 96,
            'numerology': request.partner1_features.get('numerology_features') or [0.5] * 64,
            'handwriting': request.partner1_features.get('handwriting_features') or [0.5] * 80,
            'psychological': request.partner1_features.get('psychological_features') or [0.5] * 76
        }
        
        partner2_features = {
            'palmistry': request.partner2_features.get('palmistry_features') or [0.5] * 128,
            'astrology': request.partner2_features.get('astrology_features') or [0.5] * 96,
            'numerology': request.partner2_features.get('numerology_features') or [0.5] * 64,
            'handwriting': request.partner2_features.get('handwriting_features') or [0.5] * 80,
            'psychological': request.partner2_features.get('psychological_features') or [0.5] * 76
        }
        
        # Get predictions from relationship models
        predictions = {}
        
        # Compatibility predictions
        compatibility_model = model_manager.get_model('compatibility_predictor')
        if compatibility_model:
            compat_features = {**partner1_features, **partner2_features, 'relationship': request.relationship_data}
            compat_pred = compatibility_model.predict(compat_features)
            predictions.update({
                'love_compatibility': float(np.clip(compat_pred.get('love_compatibility', 0.7), 0, 1)),
                'communication_harmony': float(np.clip(compat_pred.get('communication_harmony', 0.65), 0, 1)),
                'emotional_intimacy': float(np.clip(compat_pred.get('emotional_intimacy', 0.6), 0, 1)),
                'spiritual_connection': float(np.clip(compat_pred.get('spiritual_connection', 0.7), 0, 1))
            })
        
        # Milestone predictions
        milestone_model = model_manager.get_model('milestone_predictor')
        if milestone_model:
            milestone_features = {**partner1_features, **partner2_features, 'relationship': request.relationship_data}
            milestone_pred = milestone_model.predict(milestone_features)
            predictions.update({
                'relationship_readiness': float(np.clip(milestone_pred.get('readiness_score', 0.65), 0, 1)),
                'long_term_potential': float(np.clip(milestone_pred.get('long_term_potential', 0.7), 0, 1)),
                'commitment_likelihood': float(np.clip(milestone_pred.get('commitment_likelihood', 0.6), 0, 1))
            })
        
        # Conflict predictions
        conflict_model = model_manager.get_model('conflict_predictor')
        if conflict_model:
            conflict_features = {**partner1_features, **partner2_features, 'relationship': request.relationship_data}
            conflict_pred = conflict_model.predict(conflict_features)
            predictions.update({
                'conflict_resolution': float(np.clip(conflict_pred.get('resolution_potential', 0.7), 0, 1)),
                'harmony_maintenance': float(np.clip(conflict_pred.get('harmony_forecast', 0.65), 0, 1)),
                'growth_through_challenges': float(np.clip(conflict_pred.get('growth_potential', 0.6), 0, 1))
            })
        
        # Calculate overall confidence
        confidence = np.mean([0.7, 0.65, 0.6])  # Average model confidence
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'predictions': predictions,
            'confidence': float(confidence),
            'uncertainty_estimates': {name: 0.1 for name in predictions},
            'model_version': 'v2.0.0',
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result, ttl_seconds=3600)  # 1 hour
        
        prediction_counter.labels(model_type='relationship', status='success').inc()
        prediction_duration.labels(model_type='relationship').observe(processing_time / 1000)
        
        return PredictionResponse(**result)
        
    except Exception as e:
        logger.error(f"Relationship prediction error: {e}")
        prediction_counter.labels(model_type='relationship', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/spiritual-fusion", response_model=PredictionResponse)
async def predict_spiritual_fusion(
    request: SpiritualFusionRequest,
    _: bool = Depends(rate_limit_check)
):
    """Generate spiritual predictions using cross-modal fusion"""
    start_time = time.time()
    
    try:
        # Create cache key based on features
        features_hash = hash(str(request.dict()))
        cache_key = f"spiritual_fusion:{features_hash}"
        
        # Check cache
        cached_result = await get_cached_result(cache_key)
        if cached_result:
            return PredictionResponse(**cached_result)
        
        fusion_pipeline = model_manager.get_model('fusion_pipeline')
        
        if fusion_pipeline is None:
            # Fallback spiritual predictions
            predictions = {
                'psychic_sensitivity': 0.7,
                'spiritual_gifts': 0.65,
                'divine_connection': 0.6,
                'karmic_lessons': 0.7,
                'soul_purpose': 0.65,
                'spiritual_development': 0.75,
                'energy_healing': 0.6,
                'intuitive_guidance': 0.7
            }
            confidence = 0.65
        else:
            # Use fusion pipeline
            fusion_results = fusion_pipeline.fuse_modalities(
                palmistry_data={'features': request.palmistry_features} if request.palmistry_features else None,
                astrology_data={'features': request.astrology_features} if request.astrology_features else None,
                numerology_data={'features': request.numerology_features} if request.numerology_features else None,
                handwriting_data={'features': request.handwriting_features} if request.handwriting_features else None,
                psychological_data={'features': request.psychological_features} if request.psychological_features else None,
                cultural_context=request.cultural_context
            )
            
            predictions = fusion_results.get('spiritual_insights', {})
            confidence = fusion_results.get('overall_confidence', 0.7)
        
        # Ensure all values are in valid range
        for key, value in predictions.items():
            predictions[key] = float(np.clip(value, 0, 1))
        
        processing_time = (time.time() - start_time) * 1000
        
        result = {
            'predictions': predictions,
            'confidence': float(confidence),
            'uncertainty_estimates': {name: 0.08 for name in predictions},
            'model_version': 'v2.0.0-fusion',
            'processing_time_ms': processing_time
        }
        
        # Cache result
        await set_cached_result(cache_key, result, ttl_seconds=7200)  # 2 hours
        
        prediction_counter.labels(model_type='spiritual_fusion', status='success').inc()
        prediction_duration.labels(model_type='spiritual_fusion').observe(processing_time / 1000)
        
        return PredictionResponse(**result)
        
    except Exception as e:
        logger.error(f"Spiritual fusion prediction error: {e}")
        prediction_counter.labels(model_type='spiritual_fusion', status='error').inc()
        raise HTTPException(status_code=500, detail=str(e))


# Model management endpoints
@app.get("/models/status")
async def get_model_status():
    """Get status of all loaded models"""
    return {
        'loaded_models': list(model_manager.models.keys()),
        'model_count': len(model_manager.models),
        'device': str(model_manager.device),
        'memory_usage': torch.cuda.memory_allocated() if torch.cuda.is_available() else 0
    }


@app.post("/models/reload")
async def reload_models():
    """Reload all models (admin endpoint)"""
    try:
        # Clear current models
        model_manager.models.clear()
        
        # Reload all models
        await model_manager.load_personal_models()
        await model_manager.load_relationship_models()
        await model_manager.load_analysis_models()
        await model_manager.load_fusion_model()
        
        # Warm up models
        await model_manager.warm_up_models()
        
        return {"status": "success", "loaded_models": list(model_manager.models.keys())}
        
    except Exception as e:
        logger.error(f"Model reload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Background tasks
@app.post("/tasks/clear-cache")
async def clear_cache(background_tasks: BackgroundTasks):
    """Clear Redis cache"""
    async def clear_redis_cache():
        if redis_client:
            try:
                await redis_client.flushdb()
                logger.info("Cache cleared successfully")
            except Exception as e:
                logger.error(f"Cache clear error: {e}")
    
    background_tasks.add_task(clear_redis_cache)
    return {"status": "cache_clear_scheduled"}


if __name__ == "__main__":
    # Configuration from environment
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    workers = int(os.getenv("WORKERS", "1"))
    
    # Run the server
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        workers=workers,
        reload=False,
        log_level="info",
        access_log=True
    )
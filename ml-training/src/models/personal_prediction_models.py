"""
HeartConnect Personal Prediction Models
Phase 2: Core ML Models Implementation

This module contains the core ML models for personal predictions:
- CareerTrajectoryPredictor: LSTM-based career prediction
- HealthWellnessPredictor: Multi-modal health and wellness forecasting
- PersonalGrowthPredictor: Graph neural network for personal development
- LifeGoalsPredictor: Hierarchical attention network for goal achievement
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import Dataset, DataLoader
import pytorch_lightning as pl
from transformers import AutoModel, AutoTokenizer
import numpy as np
from typing import Dict, List, Tuple, Optional, Any
import logging
from dataclasses import dataclass
from abc import ABC, abstractmethod

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class PredictionFeatures:
    """Data structure for prediction input features"""
    # Psychological features
    domain_scores: torch.Tensor  # [22] - Assessment domain scores
    psychological_profile: torch.Tensor  # [50] - Processed psychological data
    
    # Spiritual features
    palmistry_features: Optional[torch.Tensor] = None  # [30] - Palm analysis features
    astrology_features: Optional[torch.Tensor] = None  # [25] - Astrological data
    numerology_features: Optional[torch.Tensor] = None  # [15] - Numerology calculations
    handwriting_features: Optional[torch.Tensor] = None  # [20] - Handwriting analysis
    
    # Temporal features
    age: float = 25.0
    relationship_duration: float = 0.0
    life_stage: int = 1  # 1-5 scale
    
    # Cultural context
    cultural_background: str = "default"
    spiritual_openness: float = 0.5  # 0-1 scale
    
    # Privacy and ethics
    privacy_level: int = 1  # 1-5 scale
    consent_spiritual_use: bool = True

@dataclass
class PredictionOutput:
    """Standardized prediction output structure"""
    prediction_type: str
    predictions: Dict[str, float]  # Multiple prediction values
    confidence_score: float  # 0-100
    probability: float  # 0-1
    uncertainty_bounds: Tuple[float, float]  # Lower, upper bounds
    spiritual_influences: List[Dict[str, Any]]
    cultural_sensitivity_score: float  # 1-5 scale
    explanation: str
    recommendation: str
    optimal_timing: Optional[str] = None

class BasePersonalPredictor(pl.LightningModule, ABC):
    """Base class for all personal prediction models"""
    
    def __init__(
        self,
        input_dim: int = 142,  # Total feature dimension
        hidden_dims: List[int] = [256, 128, 64],
        dropout_rate: float = 0.2,
        learning_rate: float = 1e-3,
        cultural_embedding_dim: int = 16,
        spiritual_attention_heads: int = 8
    ):
        super().__init__()
        self.save_hyperparameters()
        
        # Input processing layers
        self.feature_processor = self._build_feature_processor(input_dim, hidden_dims[0])
        self.cultural_embedding = nn.Embedding(20, cultural_embedding_dim)  # 20 cultural contexts
        self.spiritual_attention = nn.MultiheadAttention(
            embed_dim=hidden_dims[0], 
            num_heads=spiritual_attention_heads,
            dropout=dropout_rate,
            batch_first=True
        )
        
        # Core prediction network
        self.prediction_network = self._build_prediction_network(
            hidden_dims[0] + cultural_embedding_dim,
            hidden_dims,
            dropout_rate
        )
        
        # Uncertainty quantification
        self.uncertainty_head = nn.Linear(hidden_dims[-1], 2)  # Mean and variance
        
        # Cultural sensitivity scorer
        self.cultural_scorer = nn.Sequential(
            nn.Linear(hidden_dims[-1], 32),
            nn.ReLU(),
            nn.Linear(32, 1),
            nn.Sigmoid()
        )
        
        self.criterion = nn.MSELoss()
        self.learning_rate = learning_rate
    
    def _build_feature_processor(self, input_dim: int, output_dim: int) -> nn.Module:
        """Build feature processing layers"""
        return nn.Sequential(
            nn.Linear(input_dim, output_dim * 2),
            nn.ReLU(),
            nn.Dropout(self.hparams.dropout_rate),
            nn.Linear(output_dim * 2, output_dim),
            nn.LayerNorm(output_dim)
        )
    
    def _build_prediction_network(
        self, 
        input_dim: int, 
        hidden_dims: List[int], 
        dropout_rate: float
    ) -> nn.Module:
        """Build core prediction network"""
        layers = []
        prev_dim = input_dim
        
        for hidden_dim in hidden_dims:
            layers.extend([
                nn.Linear(prev_dim, hidden_dim),
                nn.ReLU(),
                nn.Dropout(dropout_rate),
                nn.BatchNorm1d(hidden_dim)
            ])
            prev_dim = hidden_dim
        
        return nn.Sequential(*layers)
    
    def _process_spiritual_features(
        self, 
        features: PredictionFeatures,
        processed_features: torch.Tensor
    ) -> torch.Tensor:
        """Process and fuse spiritual features with attention mechanism"""
        spiritual_features = []
        
        # Collect available spiritual features
        if features.palmistry_features is not None:
            spiritual_features.append(features.palmistry_features.unsqueeze(1))
        if features.astrology_features is not None:
            spiritual_features.append(features.astrology_features.unsqueeze(1))
        if features.numerology_features is not None:
            spiritual_features.append(features.numerology_features.unsqueeze(1))
        if features.handwriting_features is not None:
            spiritual_features.append(features.handwriting_features.unsqueeze(1))
        
        if not spiritual_features:
            return processed_features
        
        # Pad spiritual features to same dimension
        max_dim = max(sf.shape[-1] for sf in spiritual_features)
        padded_features = []
        
        for sf in spiritual_features:
            if sf.shape[-1] < max_dim:
                pad_size = max_dim - sf.shape[-1]
                sf = F.pad(sf, (0, pad_size))
            padded_features.append(sf)
        
        # Stack and apply attention
        spiritual_stack = torch.cat(padded_features, dim=1)  # [batch, modalities, features]
        query = processed_features.unsqueeze(1)  # [batch, 1, features]
        
        attended_spiritual, attention_weights = self.spiritual_attention(
            query, spiritual_stack, spiritual_stack
        )
        
        # Combine with main features
        combined_features = processed_features + attended_spiritual.squeeze(1)
        return combined_features
    
    def forward(self, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Forward pass - implemented by subclasses"""
        # Process main features
        main_features = torch.cat([
            features.domain_scores,
            features.psychological_profile,
            torch.tensor([features.age, features.relationship_duration, features.life_stage])
        ], dim=-1)
        
        processed_features = self.feature_processor(main_features)
        
        # Add cultural context
        cultural_idx = self._get_cultural_index(features.cultural_background)
        cultural_emb = self.cultural_embedding(cultural_idx)
        
        # Process spiritual features with attention
        if features.consent_spiritual_use:
            processed_features = self._process_spiritual_features(features, processed_features)
        
        # Combine with cultural embedding
        combined_features = torch.cat([processed_features, cultural_emb], dim=-1)
        
        # Generate predictions
        hidden = self.prediction_network(combined_features)
        predictions = self._generate_predictions(hidden, features)
        
        # Calculate uncertainty
        uncertainty_params = self.uncertainty_head(hidden)
        mean, log_var = uncertainty_params[..., 0], uncertainty_params[..., 1]
        uncertainty_bounds = self._calculate_uncertainty_bounds(mean, log_var)
        
        # Cultural sensitivity scoring
        cultural_sensitivity = self.cultural_scorer(hidden).squeeze(-1) * 4 + 1  # Scale to 1-5
        
        return {
            'predictions': predictions,
            'uncertainty_bounds': uncertainty_bounds,
            'cultural_sensitivity': cultural_sensitivity,
            'attention_weights': getattr(self, '_last_attention_weights', None)
        }
    
    def _get_cultural_index(self, cultural_background: str) -> torch.Tensor:
        """Map cultural background to embedding index"""
        cultural_map = {
            'western': 0, 'eastern': 1, 'latin': 2, 'african': 3, 'middle_eastern': 4,
            'nordic': 5, 'mediterranean': 6, 'south_asian': 7, 'east_asian': 8,
            'indigenous': 9, 'mixed': 10, 'default': 11
        }
        idx = cultural_map.get(cultural_background, 11)
        return torch.tensor(idx, dtype=torch.long)
    
    @abstractmethod
    def _generate_predictions(self, hidden: torch.Tensor, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Generate model-specific predictions - implemented by subclasses"""
        pass
    
    def _calculate_uncertainty_bounds(self, mean: torch.Tensor, log_var: torch.Tensor) -> torch.Tensor:
        """Calculate uncertainty bounds using learned variance"""
        std = torch.exp(0.5 * log_var)
        lower_bound = mean - 1.96 * std  # 95% confidence interval
        upper_bound = mean + 1.96 * std
        return torch.stack([lower_bound, upper_bound], dim=-1)
    
    def training_step(self, batch, batch_idx):
        """Training step"""
        features, targets = batch
        outputs = self(features)
        loss = self._calculate_loss(outputs, targets)
        
        self.log('train_loss', loss, prog_bar=True)
        return loss
    
    def validation_step(self, batch, batch_idx):
        """Validation step"""
        features, targets = batch
        outputs = self(features)
        loss = self._calculate_loss(outputs, targets)
        accuracy = self._calculate_accuracy(outputs, targets)
        
        self.log('val_loss', loss, prog_bar=True)
        self.log('val_accuracy', accuracy, prog_bar=True)
        return loss
    
    def configure_optimizers(self):
        """Configure optimizer and scheduler"""
        optimizer = torch.optim.AdamW(
            self.parameters(),
            lr=self.learning_rate,
            weight_decay=0.01
        )
        
        scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
            optimizer,
            mode='min',
            factor=0.5,
            patience=10,
            verbose=True
        )
        
        return {
            'optimizer': optimizer,
            'lr_scheduler': {
                'scheduler': scheduler,
                'monitor': 'val_loss'
            }
        }
    
    @abstractmethod
    def _calculate_loss(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate model-specific loss"""
        pass
    
    @abstractmethod
    def _calculate_accuracy(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate model-specific accuracy"""
        pass

class CareerTrajectoryPredictor(BasePersonalPredictor):
    """LSTM-based career trajectory prediction model"""
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        
        # Career-specific LSTM layers
        self.career_lstm = nn.LSTM(
            input_size=self.hparams.hidden_dims[-1],
            hidden_size=64,
            num_layers=2,
            dropout=self.hparams.dropout_rate,
            batch_first=True
        )
        
        # Career prediction heads
        self.career_heads = nn.ModuleDict({
            'promotion_likelihood': nn.Linear(64, 1),
            'career_change_probability': nn.Linear(64, 1),
            'salary_growth_rate': nn.Linear(64, 1),
            'leadership_potential': nn.Linear(64, 1),
            'skill_development_score': nn.Linear(64, 1),
            'job_satisfaction_trajectory': nn.Linear(64, 1)
        })
        
        # Career timing predictor
        self.timing_predictor = nn.Sequential(
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Linear(32, 4)  # Immediate, 3mo, 6mo, 12mo
        )
    
    def _generate_predictions(self, hidden: torch.Tensor, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Generate career-specific predictions"""
        # Add sequence dimension for LSTM
        hidden_seq = hidden.unsqueeze(1)  # [batch, 1, hidden_dim]
        
        lstm_out, (h_n, c_n) = self.career_lstm(hidden_seq)
        career_features = lstm_out[:, -1, :]  # Last output
        
        predictions = {}
        for name, head in self.career_heads.items():
            pred = torch.sigmoid(head(career_features))  # Scale to [0, 1]
            predictions[name] = pred.squeeze(-1)
        
        # Timing predictions
        timing_logits = self.timing_predictor(career_features)
        timing_probs = F.softmax(timing_logits, dim=-1)
        predictions['optimal_timing'] = timing_probs
        
        return predictions
    
    def _calculate_loss(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate career prediction loss"""
        losses = []
        
        for key in ['promotion_likelihood', 'career_change_probability', 'salary_growth_rate', 
                   'leadership_potential', 'skill_development_score', 'job_satisfaction_trajectory']:
            if key in targets:
                loss = F.mse_loss(outputs['predictions'][key], targets[key])
                losses.append(loss)
        
        # Timing loss (cross-entropy)
        if 'optimal_timing' in targets:
            timing_loss = F.cross_entropy(outputs['predictions']['optimal_timing'], targets['optimal_timing'])
            losses.append(timing_loss)
        
        return sum(losses) / len(losses) if losses else torch.tensor(0.0)
    
    def _calculate_accuracy(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate career prediction accuracy"""
        accuracies = []
        
        for key in ['promotion_likelihood', 'career_change_probability', 'leadership_potential']:
            if key in targets:
                pred = outputs['predictions'][key]
                target = targets[key]
                accuracy = 1.0 - torch.abs(pred - target)  # 1 - MAE
                accuracies.append(accuracy.mean())
        
        return sum(accuracies) / len(accuracies) if accuracies else torch.tensor(0.0)

class HealthWellnessPredictor(BasePersonalPredictor):
    """Multi-modal health and wellness prediction model"""
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        
        # Health-specific multi-modal fusion
        self.health_modality_encoders = nn.ModuleDict({
            'lifestyle': nn.Sequential(nn.Linear(20, 32), nn.ReLU()),
            'stress': nn.Sequential(nn.Linear(15, 32), nn.ReLU()),
            'spiritual': nn.Sequential(nn.Linear(25, 32), nn.ReLU()),
            'psychological': nn.Sequential(nn.Linear(30, 32), nn.ReLU())
        })
        
        # Cross-modal attention for health
        self.health_cross_attention = nn.MultiheadAttention(
            embed_dim=32, num_heads=4, dropout=self.hparams.dropout_rate, batch_first=True
        )
        
        # Health prediction heads
        self.health_heads = nn.ModuleDict({
            'stress_levels': nn.Linear(128, 1),  # 4 modalities * 32
            'energy_trajectory': nn.Linear(128, 1),
            'wellness_score': nn.Linear(128, 1),
            'burnout_risk': nn.Linear(128, 1),
            'recovery_potential': nn.Linear(128, 1),
            'lifestyle_optimization': nn.Linear(128, 5)  # 5 lifestyle categories
        })
    
    def _generate_predictions(self, hidden: torch.Tensor, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Generate health and wellness predictions"""
        batch_size = hidden.shape[0]
        
        # Encode different health modalities (using dummy splits for demo)
        modality_features = []
        split_sizes = [20, 15, 25, 30]  # lifestyle, stress, spiritual, psychological
        start_idx = 0
        
        for (modality, encoder), size in zip(self.health_modality_encoders.items(), split_sizes):
            if start_idx + size <= hidden.shape[-1]:
                modality_input = hidden[:, start_idx:start_idx + size]
            else:
                # Pad if necessary
                modality_input = torch.randn(batch_size, size, device=hidden.device)
            
            encoded = encoder(modality_input)
            modality_features.append(encoded.unsqueeze(1))
            start_idx += size
        
        # Stack modalities and apply cross-attention
        modality_stack = torch.cat(modality_features, dim=1)  # [batch, 4, 32]
        attended_features, _ = self.health_cross_attention(
            modality_stack, modality_stack, modality_stack
        )
        
        # Flatten for prediction heads
        health_features = attended_features.flatten(start_dim=1)  # [batch, 128]
        
        predictions = {}
        for name, head in self.health_heads.items():
            if name == 'lifestyle_optimization':
                pred = F.softmax(head(health_features), dim=-1)
            else:
                pred = torch.sigmoid(head(health_features))
            predictions[name] = pred.squeeze(-1) if pred.dim() > 1 and pred.shape[-1] == 1 else pred
        
        return predictions
    
    def _calculate_loss(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate health prediction loss"""
        losses = []
        
        regression_keys = ['stress_levels', 'energy_trajectory', 'wellness_score', 'burnout_risk', 'recovery_potential']
        for key in regression_keys:
            if key in targets:
                loss = F.mse_loss(outputs['predictions'][key], targets[key])
                losses.append(loss)
        
        # Classification loss for lifestyle optimization
        if 'lifestyle_optimization' in targets:
            lifestyle_loss = F.cross_entropy(outputs['predictions']['lifestyle_optimization'], targets['lifestyle_optimization'])
            losses.append(lifestyle_loss)
        
        return sum(losses) / len(losses) if losses else torch.tensor(0.0)
    
    def _calculate_accuracy(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate health prediction accuracy"""
        accuracies = []
        
        for key in ['wellness_score', 'energy_trajectory']:
            if key in targets:
                pred = outputs['predictions'][key]
                target = targets[key]
                accuracy = 1.0 - torch.abs(pred - target)
                accuracies.append(accuracy.mean())
        
        return sum(accuracies) / len(accuracies) if accuracies else torch.tensor(0.0)

class PersonalGrowthPredictor(BasePersonalPredictor):
    """Graph neural network for personal development prediction"""
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        
        # Growth domain graph structure (22 psychological domains)
        self.num_domains = 22
        self.domain_embedding = nn.Embedding(self.num_domains, 32)
        
        # Graph convolutional layers
        self.graph_conv1 = self._build_graph_conv_layer(32, 64)
        self.graph_conv2 = self._build_graph_conv_layer(64, 32)
        
        # Growth prediction heads
        self.growth_heads = nn.ModuleDict({
            'emotional_intelligence_growth': nn.Linear(32, 1),
            'communication_improvement': nn.Linear(32, 1),
            'self_awareness_development': nn.Linear(32, 1),
            'relationship_skills_growth': nn.Linear(32, 1),
            'resilience_building': nn.Linear(32, 1),
            'life_satisfaction_trajectory': nn.Linear(32, 1)
        })
        
        # Growth pattern classifier
        self.growth_pattern_classifier = nn.Sequential(
            nn.Linear(32 * self.num_domains, 64),
            nn.ReLU(),
            nn.Linear(64, 4)  # 4 growth patterns: Rapid, Steady, Gradual, Stagnant
        )
    
    def _build_graph_conv_layer(self, in_features: int, out_features: int) -> nn.Module:
        """Build graph convolutional layer"""
        return nn.Sequential(
            nn.Linear(in_features, out_features),
            nn.ReLU(),
            nn.Dropout(self.hparams.dropout_rate)
        )
    
    def _generate_predictions(self, hidden: torch.Tensor, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Generate personal growth predictions using graph neural network"""
        batch_size = hidden.shape[0]
        
        # Create domain embeddings
        domain_indices = torch.arange(self.num_domains, device=hidden.device)
        domain_embeds = self.domain_embedding(domain_indices)  # [22, 32]
        domain_embeds = domain_embeds.unsqueeze(0).expand(batch_size, -1, -1)  # [batch, 22, 32]
        
        # Add domain scores as node features
        if features.domain_scores.shape[-1] >= self.num_domains:
            domain_scores = features.domain_scores[:, :self.num_domains].unsqueeze(-1)  # [batch, 22, 1]
            domain_embeds = torch.cat([domain_embeds, domain_scores], dim=-1)  # [batch, 22, 33]
        
        # Graph convolution (simplified - using attention as proxy for graph structure)
        # In practice, this would use proper graph adjacency matrices
        x = self.graph_conv1(domain_embeds[:, :, :32])  # [batch, 22, 64]
        
        # Self-attention as graph message passing
        attn_output, _ = torch.nn.functional.scaled_dot_product_attention(
            query=x, key=x, value=x
        )
        
        x = self.graph_conv2(attn_output)  # [batch, 22, 32]
        
        # Domain-specific predictions
        predictions = {}
        for name, head in self.growth_heads.items():
            # Average across domains for each prediction type
            domain_preds = torch.sigmoid(head(x))  # [batch, 22, 1]
            predictions[name] = domain_preds.mean(dim=1).squeeze(-1)  # [batch]
        
        # Growth pattern classification
        flattened_features = x.flatten(start_dim=1)  # [batch, 22*32]
        growth_pattern_logits = self.growth_pattern_classifier(flattened_features)
        predictions['growth_pattern'] = F.softmax(growth_pattern_logits, dim=-1)
        
        return predictions
    
    def _calculate_loss(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate personal growth prediction loss"""
        losses = []
        
        regression_keys = [
            'emotional_intelligence_growth', 'communication_improvement', 
            'self_awareness_development', 'relationship_skills_growth',
            'resilience_building', 'life_satisfaction_trajectory'
        ]
        
        for key in regression_keys:
            if key in targets:
                loss = F.mse_loss(outputs['predictions'][key], targets[key])
                losses.append(loss)
        
        # Classification loss for growth pattern
        if 'growth_pattern' in targets:
            pattern_loss = F.cross_entropy(outputs['predictions']['growth_pattern'], targets['growth_pattern'])
            losses.append(pattern_loss)
        
        return sum(losses) / len(losses) if losses else torch.tensor(0.0)
    
    def _calculate_accuracy(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate personal growth prediction accuracy"""
        accuracies = []
        
        for key in ['emotional_intelligence_growth', 'self_awareness_development']:
            if key in targets:
                pred = outputs['predictions'][key]
                target = targets[key]
                accuracy = 1.0 - torch.abs(pred - target)
                accuracies.append(accuracy.mean())
        
        return sum(accuracies) / len(accuracies) if accuracies else torch.tensor(0.0)

class LifeGoalsPredictor(BasePersonalPredictor):
    """Hierarchical attention network for life goal achievement prediction"""
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        
        # Goal category encoders
        self.goal_categories = ['relationship', 'career', 'financial', 'personal', 'health', 'spiritual']
        self.category_encoders = nn.ModuleDict({
            category: nn.Sequential(
                nn.Linear(self.hparams.hidden_dims[-1] // len(self.goal_categories), 32),
                nn.ReLU(),
                nn.Dropout(self.hparams.dropout_rate)
            )
            for category in self.goal_categories
        })
        
        # Hierarchical attention
        self.category_attention = nn.MultiheadAttention(
            embed_dim=32, num_heads=4, dropout=self.hparams.dropout_rate, batch_first=True
        )
        
        self.goal_attention = nn.MultiheadAttention(
            embed_dim=32, num_heads=4, dropout=self.hparams.dropout_rate, batch_first=True
        )
        
        # Goal prediction heads
        self.goal_heads = nn.ModuleDict({
            'achievement_probability': nn.Linear(192, 1),  # 6 categories * 32
            'timeline_estimation': nn.Linear(192, 5),  # 1mo, 3mo, 6mo, 1y, 2y+
            'resource_requirements': nn.Linear(192, 4),  # Low, Medium, High, Very High
            'motivation_sustainability': nn.Linear(192, 1),
            'obstacle_likelihood': nn.Linear(192, 1),
            'success_confidence': nn.Linear(192, 1)
        })
    
    def _generate_predictions(self, hidden: torch.Tensor, features: PredictionFeatures) -> Dict[str, torch.Tensor]:
        """Generate life goals predictions using hierarchical attention"""
        batch_size = hidden.shape[0]
        
        # Split features across goal categories
        category_features = []
        feature_size = hidden.shape[-1] // len(self.goal_categories)
        
        for i, (category, encoder) in enumerate(self.category_encoders.items()):
            start_idx = i * feature_size
            end_idx = (i + 1) * feature_size
            category_input = hidden[:, start_idx:end_idx]
            
            encoded = encoder(category_input)
            category_features.append(encoded.unsqueeze(1))
        
        # Stack category features
        category_stack = torch.cat(category_features, dim=1)  # [batch, 6, 32]
        
        # Apply category-level attention
        attended_categories, category_weights = self.category_attention(
            category_stack, category_stack, category_stack
        )
        
        # Apply goal-level attention
        goal_attended, goal_weights = self.goal_attention(
            attended_categories, attended_categories, attended_categories
        )
        
        # Flatten for prediction heads
        goal_features = goal_attended.flatten(start_dim=1)  # [batch, 192]
        
        predictions = {}
        for name, head in self.goal_heads.items():
            if name in ['timeline_estimation', 'resource_requirements']:
                pred = F.softmax(head(goal_features), dim=-1)
            else:
                pred = torch.sigmoid(head(goal_features))
            predictions[name] = pred.squeeze(-1) if pred.dim() > 1 and pred.shape[-1] == 1 else pred
        
        # Store attention weights for interpretability
        predictions['category_attention_weights'] = category_weights
        predictions['goal_attention_weights'] = goal_weights
        
        return predictions
    
    def _calculate_loss(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate life goals prediction loss"""
        losses = []
        
        regression_keys = ['achievement_probability', 'motivation_sustainability', 'obstacle_likelihood', 'success_confidence']
        for key in regression_keys:
            if key in targets:
                loss = F.mse_loss(outputs['predictions'][key], targets[key])
                losses.append(loss)
        
        # Classification losses
        classification_keys = ['timeline_estimation', 'resource_requirements']
        for key in classification_keys:
            if key in targets:
                loss = F.cross_entropy(outputs['predictions'][key], targets[key])
                losses.append(loss)
        
        return sum(losses) / len(losses) if losses else torch.tensor(0.0)
    
    def _calculate_accuracy(self, outputs: Dict[str, torch.Tensor], targets: Dict[str, torch.Tensor]) -> torch.Tensor:
        """Calculate life goals prediction accuracy"""
        accuracies = []
        
        for key in ['achievement_probability', 'success_confidence']:
            if key in targets:
                pred = outputs['predictions'][key]
                target = targets[key]
                accuracy = 1.0 - torch.abs(pred - target)
                accuracies.append(accuracy.mean())
        
        return sum(accuracies) / len(accuracies) if accuracies else torch.tensor(0.0)

# Model factory function
def create_personal_prediction_model(model_type: str, **kwargs) -> BasePersonalPredictor:
    """Factory function to create personal prediction models"""
    models = {
        'career': CareerTrajectoryPredictor,
        'health': HealthWellnessPredictor,
        'growth': PersonalGrowthPredictor,
        'goals': LifeGoalsPredictor
    }
    
    if model_type not in models:
        raise ValueError(f"Unknown model type: {model_type}. Available: {list(models.keys())}")
    
    return models[model_type](**kwargs)

if __name__ == "__main__":
    # Example usage and testing
    logger.info("Testing personal prediction models...")
    
    # Create sample features
    sample_features = PredictionFeatures(
        domain_scores=torch.randn(1, 22),
        psychological_profile=torch.randn(1, 50),
        palmistry_features=torch.randn(1, 30),
        astrology_features=torch.randn(1, 25),
        numerology_features=torch.randn(1, 15),
        age=28.0,
        cultural_background="western"
    )
    
    # Test each model
    for model_type in ['career', 'health', 'growth', 'goals']:
        logger.info(f"Testing {model_type} model...")
        model = create_personal_prediction_model(model_type)
        model.eval()
        
        with torch.no_grad():
            outputs = model(sample_features)
            logger.info(f"{model_type} predictions: {list(outputs['predictions'].keys())}")
    
    logger.info("All personal prediction models tested successfully!")
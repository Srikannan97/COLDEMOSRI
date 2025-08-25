"""
HeartConnect Spiritual Text Processing Module
Phase 2: Advanced NLP for Spiritual Context Understanding

Comprehensive natural language processing system for spiritual insights including:
- Astrological text analysis and birth chart interpretation
- Numerological name analysis and life path calculations
- Handwriting analysis text processing and personality extraction
- Cultural context understanding and sensitivity validation
- Spiritual insight generation with multi-language support
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
import pytorch_lightning as pl
from transformers import (
    AutoModel, AutoTokenizer, AutoConfig,
    BertModel, BertTokenizer,
    RobertaModel, RobertaTokenizer
)
from sentence_transformers import SentenceTransformer
import spacy
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
import numpy as np
import re
import json
from typing import Dict, List, Tuple, Optional, Any, Union
from dataclasses import dataclass, asdict
from enum import Enum
import unicodedata
from collections import Counter
import math
from datetime import datetime, timezone
import pytz


class SpiritualDomain(Enum):
    """Spiritual analysis domains"""
    ASTROLOGY = "astrology"
    NUMEROLOGY = "numerology"
    HANDWRITING = "handwriting"
    TAROT = "tarot"
    GENERAL_SPIRITUAL = "general_spiritual"


class CulturalContext(Enum):
    """Cultural contexts for spiritual analysis"""
    WESTERN = "western"
    VEDIC = "vedic"
    CHINESE = "chinese"
    ARABIC = "arabic"
    JEWISH = "jewish"
    UNIVERSAL = "universal"


@dataclass
class SpiritualTextInput:
    """Input structure for spiritual text analysis"""
    text: str
    domain: SpiritualDomain
    cultural_context: CulturalContext
    language: str = "en"
    metadata: Dict[str, Any] = None


@dataclass
class AstrologyAnalysis:
    """Astrological analysis results"""
    birth_chart_interpretation: Dict[str, float]
    planetary_influences: Dict[str, Dict[str, float]]
    house_meanings: Dict[str, float]
    aspect_interpretations: Dict[str, float]
    transit_predictions: Dict[str, float]
    compatibility_factors: Dict[str, float]
    spiritual_themes: Dict[str, float]
    life_purpose_indicators: Dict[str, float]


@dataclass
class NumerologyAnalysis:
    """Numerological analysis results"""
    life_path_number: int
    destiny_number: int
    soul_number: int
    personality_number: int
    number_meanings: Dict[str, Dict[str, float]]
    name_vibrations: Dict[str, float]
    karmic_lessons: Dict[str, float]
    lucky_numbers: List[int]
    challenge_numbers: List[int]
    spiritual_significance: Dict[str, float]


@dataclass
class HandwritingAnalysis:
    """Handwriting analysis results"""
    personality_traits: Dict[str, float]
    emotional_patterns: Dict[str, float]
    communication_style: Dict[str, float]
    relationship_tendencies: Dict[str, float]
    career_inclinations: Dict[str, float]
    stress_indicators: Dict[str, float]
    creativity_markers: Dict[str, float]
    spiritual_openness: Dict[str, float]


@dataclass
class SpiritualInsights:
    """Comprehensive spiritual insights"""
    domain: SpiritualDomain
    cultural_context: CulturalContext
    primary_insights: Dict[str, float]
    secondary_themes: Dict[str, float]
    spiritual_gifts: Dict[str, float]
    life_challenges: Dict[str, float]
    relationship_guidance: Dict[str, float]
    career_guidance: Dict[str, float]
    health_insights: Dict[str, float]
    spiritual_practices: List[str]
    cultural_sensitivity_score: float
    confidence_scores: Dict[str, float]


class SpiritualEmbeddingModel(nn.Module):
    """
    Specialized embedding model for spiritual terminology and concepts
    with cultural context awareness.
    """
    
    def __init__(
        self,
        base_model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
        spiritual_vocab_size: int = 5000,
        cultural_embedding_dim: int = 128,
        hidden_dim: int = 384
    ):
        super().__init__()
        
        # Base sentence transformer
        self.sentence_transformer = SentenceTransformer(base_model_name)
        
        # Spiritual vocabulary embeddings
        self.spiritual_embeddings = nn.Embedding(spiritual_vocab_size, hidden_dim)
        
        # Cultural context embeddings
        self.cultural_embeddings = nn.Embedding(len(CulturalContext), cultural_embedding_dim)
        
        # Domain-specific embeddings
        self.domain_embeddings = nn.Embedding(len(SpiritualDomain), cultural_embedding_dim)
        
        # Fusion layers
        base_dim = self.sentence_transformer.get_sentence_embedding_dimension()
        total_dim = base_dim + cultural_embedding_dim * 2
        
        self.fusion_layer = nn.Sequential(
            nn.Linear(total_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim)
        )
        
        # Spiritual concept attention
        self.spiritual_attention = nn.MultiheadAttention(
            embed_dim=hidden_dim,
            num_heads=8,
            dropout=0.1,
            batch_first=True
        )
        
        # Initialize spiritual vocabulary
        self.spiritual_vocab = self._initialize_spiritual_vocabulary()
        
    def _initialize_spiritual_vocabulary(self) -> Dict[str, int]:
        """Initialize comprehensive spiritual vocabulary"""
        spiritual_terms = {
            # Astrology terms
            "sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto",
            "aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
            "ascendant", "midheaven", "descendant", "imum_coeli", "conjunction", "sextile", "square", "trine", "opposition",
            "first_house", "second_house", "third_house", "fourth_house", "fifth_house", "sixth_house",
            "seventh_house", "eighth_house", "ninth_house", "tenth_house", "eleventh_house", "twelfth_house",
            
            # Numerology terms
            "life_path", "destiny", "soul_urge", "personality", "expression", "karmic_debt", "master_number",
            "numerology", "vibration", "frequency", "spiritual_number", "sacred_geometry",
            
            # Handwriting terms
            "graphology", "handwriting_analysis", "pen_pressure", "letter_size", "slant", "spacing",
            "baseline", "margins", "signature", "writing_speed", "flourishes", "dots", "crosses",
            
            # General spiritual terms
            "chakra", "aura", "meditation", "spirituality", "consciousness", "enlightenment", "karma",
            "dharma", "soul", "spirit", "divine", "cosmic", "universal", "energy", "vibration",
            "intuition", "psychic", "clairvoyance", "telepathy", "empathy", "healing", "crystal",
            "manifestation", "law_of_attraction", "synchronicity", "destiny", "purpose", "awakening"
        }
        
        return {term: idx for idx, term in enumerate(spiritual_terms)}
    
    def forward(
        self,
        texts: List[str],
        cultural_context: List[CulturalContext],
        domain: List[SpiritualDomain]
    ) -> torch.Tensor:
        
        # Get base sentence embeddings
        base_embeddings = self.sentence_transformer.encode(texts, convert_to_tensor=True)
        
        # Get cultural and domain embeddings
        cultural_ids = torch.tensor([ctx.value for ctx in cultural_context], dtype=torch.long)
        domain_ids = torch.tensor([dom.value for dom in domain], dtype=torch.long)
        
        cultural_emb = self.cultural_embeddings(cultural_ids)
        domain_emb = self.domain_embeddings(domain_ids)
        
        # Combine embeddings
        combined_embeddings = torch.cat([base_embeddings, cultural_emb, domain_emb], dim=1)
        
        # Apply fusion layer
        fused_embeddings = self.fusion_layer(combined_embeddings)
        
        # Apply spiritual attention
        attended_embeddings, _ = self.spiritual_attention(
            fused_embeddings.unsqueeze(1),
            fused_embeddings.unsqueeze(1),
            fused_embeddings.unsqueeze(1)
        )
        
        return attended_embeddings.squeeze(1)


class AstrologyTextProcessor(pl.LightningModule):
    """
    Advanced astrological text processor for birth chart interpretation,
    planetary analysis, and predictive insights.
    """
    
    def __init__(
        self,
        model_name: str = "bert-base-uncased",
        hidden_dim: int = 768,
        num_planets: int = 10,
        num_signs: int = 12,
        num_houses: int = 12,
        learning_rate: float = 2e-5
    ):
        super().__init__()
        self.save_hyperparameters()
        
        # Pre-trained language model
        self.bert = BertModel.from_pretrained(model_name)
        self.tokenizer = BertTokenizer.from_pretrained(model_name)
        
        # Astrological entity embeddings
        self.planet_embeddings = nn.Embedding(num_planets, hidden_dim)
        self.sign_embeddings = nn.Embedding(num_signs, hidden_dim)
        self.house_embeddings = nn.Embedding(num_houses, hidden_dim)
        
        # Astrological relationship modeling
        self.aspect_analyzer = nn.TransformerEncoder(
            nn.TransformerEncoderLayer(
                d_model=hidden_dim,
                nhead=12,
                dim_feedforward=hidden_dim * 2,
                dropout=0.1,
                batch_first=True
            ),
            num_layers=3
        )
        
        # Prediction heads
        self.personality_predictor = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, 16)  # 16 personality dimensions
        )
        
        self.life_themes_predictor = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, 12)  # 12 life themes
        )
        
        self.compatibility_predictor = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim),  # For two charts
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, 8)  # 8 compatibility dimensions
        )
        
        # Initialize astrological mappings
        self.planet_names = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]
        self.sign_names = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"]
        self.house_numbers = list(range(1, 13))
        
    def process_birth_chart_text(self, chart_text: str, cultural_context: CulturalContext = CulturalContext.WESTERN) -> AstrologyAnalysis:
        """Process birth chart text and extract astrological insights"""
        
        # Tokenize input text
        inputs = self.tokenizer(
            chart_text,
            return_tensors="pt",
            max_length=512,
            truncation=True,
            padding=True
        )
        
        # Get BERT embeddings
        with torch.no_grad():
            outputs = self.bert(**inputs)
            text_embeddings = outputs.last_hidden_state.mean(dim=1)  # Average pooling
        
        # Extract astrological entities
        planetary_positions = self._extract_planetary_positions(chart_text)
        house_placements = self._extract_house_placements(chart_text)
        aspects = self._extract_aspects(chart_text)
        
        # Generate embeddings for astrological entities
        astrological_embeddings = self._generate_astrological_embeddings(
            planetary_positions, house_placements, aspects
        )
        
        # Combine text and astrological embeddings
        combined_embeddings = text_embeddings + astrological_embeddings.mean(dim=0, keepdim=True)
        
        # Apply aspect analysis
        aspect_features = self.aspect_analyzer(astrological_embeddings.unsqueeze(0))
        final_features = combined_embeddings + aspect_features.mean(dim=1)
        
        # Generate predictions
        personality_scores = torch.sigmoid(self.personality_predictor(final_features))
        life_themes_scores = torch.sigmoid(self.life_themes_predictor(final_features))
        
        # Convert to analysis object
        analysis = self._create_astrology_analysis(
            personality_scores, life_themes_scores, planetary_positions, 
            house_placements, aspects, cultural_context
        )
        
        return analysis
    
    def _extract_planetary_positions(self, text: str) -> Dict[str, Dict[str, Any]]:
        """Extract planetary positions from birth chart text"""
        positions = {}
        
        for planet in self.planet_names:
            for sign in self.sign_names:
                # Look for patterns like "Sun in Aries" or "Moon in 5th house"
                pattern = rf"\b{planet}.*?{sign}\b"
                matches = re.findall(pattern, text, re.IGNORECASE)
                
                if matches:
                    positions[planet] = {
                        'sign': sign,
                        'degree': self._extract_degree(matches[0]),
                        'retrograde': 'retrograde' in matches[0].lower()
                    }
        
        return positions
    
    def _extract_house_placements(self, text: str) -> Dict[str, List[str]]:
        """Extract house placements from birth chart text"""
        house_placements = {str(i): [] for i in range(1, 13)}
        
        for house_num in self.house_numbers:
            patterns = [
                rf"(\w+).*?{house_num}(?:st|nd|rd|th)?\s*house",
                rf"{house_num}(?:st|nd|rd|th)?\s*house.*?(\w+)"
            ]
            
            for pattern in patterns:
                matches = re.findall(pattern, text, re.IGNORECASE)
                for match in matches:
                    if isinstance(match, tuple):
                        for m in match:
                            if m and m.lower() in self.planet_names:
                                house_placements[str(house_num)].append(m.lower())
                    else:
                        if match.lower() in self.planet_names:
                            house_placements[str(house_num)].append(match.lower())
        
        return house_placements
    
    def _extract_aspects(self, text: str) -> Dict[str, List[Dict[str, Any]]]:
        """Extract astrological aspects from text"""
        aspects = {}
        aspect_types = ['conjunction', 'sextile', 'square', 'trine', 'opposition']
        
        for aspect_type in aspect_types:
            aspects[aspect_type] = []
            
            # Look for patterns like "Mars square Venus" or "Sun conjunction Moon"
            pattern = rf"(\w+)\s+{aspect_type}\s+(\w+)"
            matches = re.findall(pattern, text, re.IGNORECASE)
            
            for planet1, planet2 in matches:
                if planet1.lower() in self.planet_names and planet2.lower() in self.planet_names:
                    aspects[aspect_type].append({
                        'planet1': planet1.lower(),
                        'planet2': planet2.lower(),
                        'orb': self._extract_orb(text, planet1, planet2, aspect_type)
                    })
        
        return aspects
    
    def _extract_degree(self, text: str) -> Optional[float]:
        """Extract degree information from text"""
        degree_pattern = r"(\d+(?:\.\d+)?)\s*°"
        matches = re.findall(degree_pattern, text)
        
        if matches:
            return float(matches[0])
        return None
    
    def _extract_orb(self, text: str, planet1: str, planet2: str, aspect: str) -> Optional[float]:
        """Extract orb information for aspects"""
        # Simplified orb extraction
        orb_pattern = rf"{planet1}.*?{aspect}.*?{planet2}.*?(\d+(?:\.\d+)?)\s*°"
        matches = re.findall(orb_pattern, text, re.IGNORECASE)
        
        if matches:
            return float(matches[0])
        return None
    
    def _generate_astrological_embeddings(
        self,
        planetary_positions: Dict[str, Dict[str, Any]],
        house_placements: Dict[str, List[str]],
        aspects: Dict[str, List[Dict[str, Any]]]
    ) -> torch.Tensor:
        """Generate embeddings for astrological entities"""
        
        embeddings = []
        
        # Planet embeddings
        for planet, info in planetary_positions.items():
            if planet in self.planet_names:
                planet_idx = self.planet_names.index(planet)
                planet_emb = self.planet_embeddings(torch.tensor(planet_idx))
                
                # Add sign information
                sign = info.get('sign')
                if sign and sign in self.sign_names:
                    sign_idx = self.sign_names.index(sign)
                    sign_emb = self.sign_embeddings(torch.tensor(sign_idx))
                    combined_emb = planet_emb + sign_emb
                else:
                    combined_emb = planet_emb
                
                embeddings.append(combined_emb)
        
        # House embeddings
        for house_num, planets in house_placements.items():
            if house_num.isdigit() and int(house_num) in self.house_numbers:
                house_idx = int(house_num) - 1
                house_emb = self.house_embeddings(torch.tensor(house_idx))
                embeddings.append(house_emb)
        
        if embeddings:
            return torch.stack(embeddings)
        else:
            # Return zero embeddings if no astrological entities found
            return torch.zeros(1, self.hparams.hidden_dim)
    
    def _create_astrology_analysis(
        self,
        personality_scores: torch.Tensor,
        life_themes_scores: torch.Tensor,
        planetary_positions: Dict[str, Dict[str, Any]],
        house_placements: Dict[str, List[str]],
        aspects: Dict[str, List[Dict[str, Any]]],
        cultural_context: CulturalContext
    ) -> AstrologyAnalysis:
        """Create comprehensive astrology analysis object"""
        
        # Convert tensor scores to dictionaries
        personality_dims = [
            'leadership', 'creativity', 'communication', 'emotional_depth',
            'analytical_mind', 'intuition', 'ambition', 'compassion',
            'independence', 'stability', 'adaptability', 'spirituality',
            'passion', 'responsibility', 'optimism', 'determination'
        ]
        
        life_theme_dims = [
            'career_success', 'relationships', 'health', 'spirituality',
            'travel', 'education', 'family', 'creativity',
            'leadership', 'service', 'material_wealth', 'personal_growth'
        ]
        
        personality_dict = {
            dim: float(score) for dim, score in zip(personality_dims, personality_scores[0])
        }
        
        life_themes_dict = {
            dim: float(score) for dim, score in zip(life_theme_dims, life_themes_scores[0])
        }
        
        # Generate planetary influences
        planetary_influences = {}
        for planet, info in planetary_positions.items():
            influences = self._calculate_planetary_influences(planet, info)
            planetary_influences[planet] = influences
        
        # Generate house meanings
        house_meanings = {}
        for house, planets in house_placements.items():
            meanings = self._calculate_house_meanings(house, planets)
            house_meanings[f"house_{house}"] = meanings
        
        # Generate aspect interpretations
        aspect_interpretations = {}
        for aspect_type, aspect_list in aspects.items():
            interpretations = self._calculate_aspect_interpretations(aspect_type, aspect_list)
            aspect_interpretations[aspect_type] = interpretations
        
        return AstrologyAnalysis(
            birth_chart_interpretation=personality_dict,
            planetary_influences=planetary_influences,
            house_meanings=house_meanings,
            aspect_interpretations=aspect_interpretations,
            transit_predictions=self._generate_transit_predictions(),
            compatibility_factors=self._generate_compatibility_factors(),
            spiritual_themes=self._extract_spiritual_themes(life_themes_dict),
            life_purpose_indicators=self._generate_life_purpose_indicators(personality_dict)
        )
    
    def _calculate_planetary_influences(self, planet: str, info: Dict[str, Any]) -> Dict[str, float]:
        """Calculate influences of a planet based on its position"""
        influences = {}
        
        # Base influences for each planet
        planet_influences = {
            'sun': {'vitality': 0.9, 'leadership': 0.8, 'creativity': 0.7, 'confidence': 0.8},
            'moon': {'emotions': 0.9, 'intuition': 0.8, 'nurturing': 0.7, 'sensitivity': 0.8},
            'mercury': {'communication': 0.9, 'intelligence': 0.8, 'adaptability': 0.7, 'learning': 0.8},
            'venus': {'love': 0.9, 'beauty': 0.8, 'harmony': 0.7, 'relationships': 0.8},
            'mars': {'energy': 0.9, 'courage': 0.8, 'aggression': 0.6, 'action': 0.8},
            'jupiter': {'expansion': 0.9, 'wisdom': 0.8, 'optimism': 0.7, 'luck': 0.6},
            'saturn': {'discipline': 0.9, 'responsibility': 0.8, 'limitations': 0.6, 'structure': 0.8},
            'uranus': {'innovation': 0.9, 'rebellion': 0.7, 'uniqueness': 0.8, 'change': 0.7},
            'neptune': {'spirituality': 0.9, 'illusion': 0.6, 'creativity': 0.8, 'intuition': 0.7},
            'pluto': {'transformation': 0.9, 'power': 0.8, 'regeneration': 0.7, 'intensity': 0.8}
        }
        
        if planet in planet_influences:
            base_influences = planet_influences[planet]
            
            # Modify based on sign and other factors
            sign_modifier = self._get_sign_modifier(info.get('sign', ''))
            retrograde_modifier = 0.8 if info.get('retrograde', False) else 1.0
            
            for influence, base_score in base_influences.items():
                modified_score = base_score * sign_modifier * retrograde_modifier
                influences[influence] = min(1.0, modified_score)
        
        return influences
    
    def _get_sign_modifier(self, sign: str) -> float:
        """Get modifier based on astrological sign"""
        # Simplified sign modifiers
        sign_modifiers = {
            'aries': 1.2, 'taurus': 1.0, 'gemini': 1.1, 'cancer': 0.9,
            'leo': 1.2, 'virgo': 1.0, 'libra': 1.0, 'scorpio': 1.1,
            'sagittarius': 1.1, 'capricorn': 1.0, 'aquarius': 1.1, 'pisces': 0.9
        }
        return sign_modifiers.get(sign, 1.0)
    
    def _calculate_house_meanings(self, house: str, planets: List[str]) -> float:
        """Calculate the significance of planets in a house"""
        if not planets:
            return 0.5
        
        # Each planet adds influence to the house
        total_influence = 0.0
        for planet in planets:
            planet_weight = {
                'sun': 0.9, 'moon': 0.8, 'mercury': 0.7, 'venus': 0.7,
                'mars': 0.8, 'jupiter': 0.9, 'saturn': 0.8, 'uranus': 0.6,
                'neptune': 0.6, 'pluto': 0.7
            }
            total_influence += planet_weight.get(planet, 0.5)
        
        return min(1.0, total_influence / len(planets))
    
    def _calculate_aspect_interpretations(self, aspect_type: str, aspect_list: List[Dict[str, Any]]) -> float:
        """Calculate the overall interpretation of aspects"""
        if not aspect_list:
            return 0.5
        
        aspect_weights = {
            'conjunction': 0.9,
            'trine': 0.8,
            'sextile': 0.7,
            'square': 0.6,
            'opposition': 0.8
        }
        
        weight = aspect_weights.get(aspect_type, 0.5)
        return min(1.0, weight * len(aspect_list) / 10.0)
    
    def _generate_transit_predictions(self) -> Dict[str, float]:
        """Generate transit-based predictions"""
        return {
            'career_opportunities': 0.7,
            'relationship_changes': 0.6,
            'spiritual_growth': 0.8,
            'financial_prospects': 0.5,
            'health_focus': 0.6,
            'creative_inspiration': 0.7
        }
    
    def _generate_compatibility_factors(self) -> Dict[str, float]:
        """Generate relationship compatibility factors"""
        return {
            'emotional_compatibility': 0.7,
            'intellectual_connection': 0.6,
            'physical_attraction': 0.5,
            'spiritual_alignment': 0.8,
            'communication_harmony': 0.7,
            'long_term_potential': 0.6
        }
    
    def _extract_spiritual_themes(self, life_themes: Dict[str, float]) -> Dict[str, float]:
        """Extract spiritual themes from life themes"""
        return {
            'spiritual_growth': life_themes.get('spirituality', 0.5),
            'karmic_lessons': life_themes.get('personal_growth', 0.5),
            'soul_purpose': life_themes.get('service', 0.5),
            'divine_connection': life_themes.get('spirituality', 0.5) * 0.8
        }
    
    def _generate_life_purpose_indicators(self, personality: Dict[str, float]) -> Dict[str, float]:
        """Generate life purpose indicators from personality"""
        return {
            'teaching': personality.get('communication', 0.5) * personality.get('wisdom', 0.5),
            'healing': personality.get('compassion', 0.5) * personality.get('intuition', 0.5),
            'leadership': personality.get('leadership', 0.5) * personality.get('responsibility', 0.5),
            'creativity': personality.get('creativity', 0.5) * personality.get('independence', 0.5),
            'service': personality.get('compassion', 0.5) * personality.get('responsibility', 0.5)
        }


class NumerologyTextProcessor:
    """
    Advanced numerological text processor for name analysis,
    life path calculations, and spiritual number insights.
    """
    
    def __init__(self):
        self.letter_values = self._initialize_letter_values()
        self.master_numbers = [11, 22, 33, 44]
        
    def _initialize_letter_values(self) -> Dict[str, int]:
        """Initialize numerological letter values"""
        return {
            'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8, 'I': 9,
            'J': 1, 'K': 2, 'L': 3, 'M': 4, 'N': 5, 'O': 6, 'P': 7, 'Q': 8, 'R': 9,
            'S': 1, 'T': 2, 'U': 3, 'V': 4, 'W': 5, 'X': 6, 'Y': 7, 'Z': 8
        }
    
    def process_name_analysis(
        self,
        full_name: str,
        birth_date: str,
        cultural_context: CulturalContext = CulturalContext.WESTERN
    ) -> NumerologyAnalysis:
        """Process name and birth date for numerological analysis"""
        
        # Calculate core numbers
        life_path = self._calculate_life_path_number(birth_date)
        destiny = self._calculate_destiny_number(full_name)
        soul = self._calculate_soul_number(full_name)
        personality = self._calculate_personality_number(full_name)
        
        # Generate detailed meanings
        number_meanings = {
            'life_path': self._get_number_meaning(life_path),
            'destiny': self._get_number_meaning(destiny),
            'soul': self._get_number_meaning(soul),
            'personality': self._get_number_meaning(personality)
        }
        
        # Calculate name vibrations
        name_vibrations = self._calculate_name_vibrations(full_name)
        
        # Identify karmic lessons
        karmic_lessons = self._identify_karmic_lessons(full_name)
        
        # Generate lucky and challenge numbers
        lucky_numbers = self._generate_lucky_numbers(life_path, destiny)
        challenge_numbers = self._generate_challenge_numbers(life_path, destiny)
        
        # Calculate spiritual significance
        spiritual_significance = self._calculate_spiritual_significance(
            life_path, destiny, soul, personality
        )
        
        return NumerologyAnalysis(
            life_path_number=life_path,
            destiny_number=destiny,
            soul_number=soul,
            personality_number=personality,
            number_meanings=number_meanings,
            name_vibrations=name_vibrations,
            karmic_lessons=karmic_lessons,
            lucky_numbers=lucky_numbers,
            challenge_numbers=challenge_numbers,
            spiritual_significance=spiritual_significance
        )
    
    def _calculate_life_path_number(self, birth_date: str) -> int:
        """Calculate life path number from birth date"""
        # Remove non-numeric characters
        numbers = re.findall(r'\d', birth_date)
        
        if len(numbers) >= 6:  # Ensure we have at least day, month, year
            total = sum(int(num) for num in numbers)
            return self._reduce_to_single_digit(total)
        
        return 1  # Default if date parsing fails
    
    def _calculate_destiny_number(self, full_name: str) -> int:
        """Calculate destiny number from full name"""
        total = 0
        for char in full_name.upper():
            if char in self.letter_values:
                total += self.letter_values[char]
        
        return self._reduce_to_single_digit(total)
    
    def _calculate_soul_number(self, full_name: str) -> int:
        """Calculate soul number from vowels in name"""
        vowels = 'AEIOU'
        total = 0
        
        for char in full_name.upper():
            if char in vowels and char in self.letter_values:
                total += self.letter_values[char]
        
        return self._reduce_to_single_digit(total)
    
    def _calculate_personality_number(self, full_name: str) -> int:
        """Calculate personality number from consonants in name"""
        vowels = 'AEIOU'
        total = 0
        
        for char in full_name.upper():
            if char not in vowels and char in self.letter_values:
                total += self.letter_values[char]
        
        return self._reduce_to_single_digit(total)
    
    def _reduce_to_single_digit(self, number: int) -> int:
        """Reduce number to single digit, preserving master numbers"""
        while number > 9:
            if number in self.master_numbers:
                return number
            
            number = sum(int(digit) for digit in str(number))
        
        return number
    
    def _get_number_meaning(self, number: int) -> Dict[str, float]:
        """Get spiritual meaning for a numerological number"""
        meanings = {
            1: {'leadership': 0.9, 'independence': 0.8, 'creativity': 0.7, 'ambition': 0.8},
            2: {'cooperation': 0.9, 'sensitivity': 0.8, 'peace': 0.7, 'relationships': 0.8},
            3: {'creativity': 0.9, 'communication': 0.8, 'optimism': 0.7, 'artistic': 0.8},
            4: {'stability': 0.9, 'hard_work': 0.8, 'organization': 0.7, 'reliability': 0.8},
            5: {'freedom': 0.9, 'adventure': 0.8, 'change': 0.7, 'curiosity': 0.8},
            6: {'nurturing': 0.9, 'responsibility': 0.8, 'healing': 0.7, 'service': 0.8},
            7: {'spirituality': 0.9, 'analysis': 0.8, 'mysticism': 0.7, 'introspection': 0.8},
            8: {'material_success': 0.9, 'authority': 0.8, 'business': 0.7, 'achievement': 0.8},
            9: {'compassion': 0.9, 'universal_love': 0.8, 'completion': 0.7, 'wisdom': 0.8},
            11: {'intuition': 0.9, 'inspiration': 0.8, 'enlightenment': 0.7, 'spirituality': 0.9},
            22: {'master_builder': 0.9, 'practical_idealism': 0.8, 'vision': 0.7, 'achievement': 0.9},
            33: {'master_teacher': 0.9, 'healing': 0.8, 'compassion': 0.9, 'service': 0.8}
        }
        
        return meanings.get(number, {
            'balance': 0.5, 'growth': 0.5, 'learning': 0.5, 'development': 0.5
        })
    
    def _calculate_name_vibrations(self, full_name: str) -> Dict[str, float]:
        """Calculate vibrational frequencies of the name"""
        letter_counts = Counter(char.upper() for char in full_name if char.isalpha())
        total_letters = sum(letter_counts.values())
        
        vibrations = {}
        for letter, count in letter_counts.items():
            if letter in self.letter_values:
                frequency = count / total_letters
                vibrations[f"vibration_{self.letter_values[letter]}"] = frequency
        
        return vibrations
    
    def _identify_karmic_lessons(self, full_name: str) -> Dict[str, float]:
        """Identify karmic lessons from missing numbers in name"""
        present_numbers = set()
        
        for char in full_name.upper():
            if char in self.letter_values:
                present_numbers.add(self.letter_values[char])
        
        missing_numbers = set(range(1, 10)) - present_numbers
        
        karmic_lessons = {}
        lesson_meanings = {
            1: 'self_reliance', 2: 'cooperation', 3: 'creative_expression',
            4: 'discipline', 5: 'freedom_balance', 6: 'responsibility',
            7: 'spiritual_development', 8: 'material_balance', 9: 'universal_compassion'
        }
        
        for number in missing_numbers:
            lesson_name = lesson_meanings.get(number, f'lesson_{number}')
            karmic_lessons[lesson_name] = 0.8  # High importance for missing numbers
        
        return karmic_lessons
    
    def _generate_lucky_numbers(self, life_path: int, destiny: int) -> List[int]:
        """Generate lucky numbers based on core numbers"""
        lucky = [life_path, destiny]
        
        # Add derived numbers
        lucky.append((life_path + destiny) % 9 or 9)
        lucky.append((life_path * destiny) % 9 or 9)
        
        # Add complementary numbers
        for num in [life_path, destiny]:
            if num <= 5:
                lucky.append(num + 4)
            else:
                lucky.append(num - 4)
        
        return list(set(lucky))
    
    def _generate_challenge_numbers(self, life_path: int, destiny: int) -> List[int]:
        """Generate challenge numbers based on core numbers"""
        challenges = []
        
        # Opposition numbers
        challenges.append(9 - (life_path % 9) if life_path % 9 != 0 else 9)
        challenges.append(9 - (destiny % 9) if destiny % 9 != 0 else 9)
        
        # Square aspects
        if life_path <= 6:
            challenges.append(life_path + 3)
        else:
            challenges.append(life_path - 3)
        
        return list(set(challenges))
    
    def _calculate_spiritual_significance(
        self, life_path: int, destiny: int, soul: int, personality: int
    ) -> Dict[str, float]:
        """Calculate overall spiritual significance"""
        
        # Check for master number presence
        master_number_bonus = 0.0
        for number in [life_path, destiny, soul, personality]:
            if number in self.master_numbers:
                master_number_bonus += 0.2
        
        return {
            'spiritual_awakening': 0.6 + master_number_bonus,
            'karmic_completion': 0.5 + (0.1 if life_path == 9 else 0),
            'soul_purpose_clarity': 0.5 + (0.2 if soul in [7, 11, 22] else 0),
            'divine_connection': 0.4 + master_number_bonus,
            'psychic_abilities': 0.3 + (0.3 if life_path in [7, 11, 22] else 0),
            'healing_gifts': 0.4 + (0.3 if destiny == 6 else 0),
            'teaching_abilities': 0.4 + (0.3 if destiny in [3, 33] else 0),
            'leadership_calling': 0.4 + (0.3 if life_path == 1 else 0)
        }


class HandwritingTextProcessor:
    """
    Advanced handwriting analysis processor for personality extraction
    from handwriting description text.
    """
    
    def __init__(self):
        self.handwriting_features = self._initialize_handwriting_features()
        
    def _initialize_handwriting_features(self) -> Dict[str, Dict[str, float]]:
        """Initialize handwriting feature mappings to personality traits"""
        return {
            'size': {
                'large': {'confidence': 0.8, 'extroversion': 0.7, 'leadership': 0.6},
                'medium': {'balance': 0.7, 'adaptability': 0.6, 'stability': 0.5},
                'small': {'attention_to_detail': 0.8, 'introversion': 0.7, 'concentration': 0.6}
            },
            'slant': {
                'right': {'emotional_expression': 0.8, 'future_oriented': 0.7, 'impulsiveness': 0.6},
                'upright': {'emotional_control': 0.8, 'present_focus': 0.7, 'independence': 0.6},
                'left': {'past_oriented': 0.8, 'caution': 0.7, 'introspection': 0.6}
            },
            'pressure': {
                'heavy': {'determination': 0.8, 'intensity': 0.7, 'physical_energy': 0.6},
                'medium': {'balanced_energy': 0.7, 'consistency': 0.6, 'reliability': 0.5},
                'light': {'sensitivity': 0.8, 'gentleness': 0.7, 'spiritual_inclination': 0.6}
            },
            'spacing': {
                'wide': {'need_for_space': 0.8, 'independence': 0.7, 'broad_perspective': 0.6},
                'normal': {'social_comfort': 0.7, 'balance': 0.6, 'adaptability': 0.5},
                'narrow': {'caution': 0.8, 'conservation': 0.7, 'detail_focus': 0.6}
            },
            'baseline': {
                'rising': {'optimism': 0.8, 'ambition': 0.7, 'enthusiasm': 0.6},
                'straight': {'emotional_stability': 0.8, 'consistency': 0.7, 'discipline': 0.6},
                'falling': {'fatigue': 0.6, 'discouragement': 0.5, 'realism': 0.7}
            }
        }
    
    def process_handwriting_analysis(
        self,
        handwriting_description: str,
        cultural_context: CulturalContext = CulturalContext.WESTERN
    ) -> HandwritingAnalysis:
        """Process handwriting description text for personality analysis"""
        
        # Extract handwriting features from description
        features = self._extract_handwriting_features(handwriting_description)
        
        # Analyze personality traits
        personality_traits = self._analyze_personality_traits(features)
        
        # Analyze emotional patterns
        emotional_patterns = self._analyze_emotional_patterns(features)
        
        # Analyze communication style
        communication_style = self._analyze_communication_style(features)
        
        # Analyze relationship tendencies
        relationship_tendencies = self._analyze_relationship_tendencies(features)
        
        # Analyze career inclinations
        career_inclinations = self._analyze_career_inclinations(features)
        
        # Identify stress indicators
        stress_indicators = self._identify_stress_indicators(features)
        
        # Identify creativity markers
        creativity_markers = self._identify_creativity_markers(features)
        
        # Assess spiritual openness
        spiritual_openness = self._assess_spiritual_openness(features)
        
        return HandwritingAnalysis(
            personality_traits=personality_traits,
            emotional_patterns=emotional_patterns,
            communication_style=communication_style,
            relationship_tendencies=relationship_tendencies,
            career_inclinations=career_inclinations,
            stress_indicators=stress_indicators,
            creativity_markers=creativity_markers,
            spiritual_openness=spiritual_openness
        )
    
    def _extract_handwriting_features(self, description: str) -> Dict[str, str]:
        """Extract handwriting features from description text"""
        features = {}
        
        # Size analysis
        if any(word in description.lower() for word in ['large', 'big', 'expansive']):
            features['size'] = 'large'
        elif any(word in description.lower() for word in ['small', 'tiny', 'compact']):
            features['size'] = 'small'
        else:
            features['size'] = 'medium'
        
        # Slant analysis
        if any(word in description.lower() for word in ['right slant', 'forward', 'leaning right']):
            features['slant'] = 'right'
        elif any(word in description.lower() for word in ['left slant', 'backward', 'leaning left']):
            features['slant'] = 'left'
        else:
            features['slant'] = 'upright'
        
        # Pressure analysis
        if any(word in description.lower() for word in ['heavy pressure', 'dark', 'thick']):
            features['pressure'] = 'heavy'
        elif any(word in description.lower() for word in ['light pressure', 'faint', 'thin']):
            features['pressure'] = 'light'
        else:
            features['pressure'] = 'medium'
        
        # Spacing analysis
        if any(word in description.lower() for word in ['wide spacing', 'spaced out', 'spread']):
            features['spacing'] = 'wide'
        elif any(word in description.lower() for word in ['close', 'cramped', 'tight']):
            features['spacing'] = 'narrow'
        else:
            features['spacing'] = 'normal'
        
        # Baseline analysis
        if any(word in description.lower() for word in ['ascending', 'rising', 'upward']):
            features['baseline'] = 'rising'
        elif any(word in description.lower() for word in ['descending', 'falling', 'downward']):
            features['baseline'] = 'falling'
        else:
            features['baseline'] = 'straight'
        
        return features
    
    def _analyze_personality_traits(self, features: Dict[str, str]) -> Dict[str, float]:
        """Analyze personality traits from handwriting features"""
        traits = {}
        
        for feature_type, feature_value in features.items():
            if feature_type in self.handwriting_features:
                feature_traits = self.handwriting_features[feature_type].get(feature_value, {})
                for trait, score in feature_traits.items():
                    if trait in traits:
                        traits[trait] = min(1.0, traits[trait] + score * 0.3)
                    else:
                        traits[trait] = score
        
        # Ensure all major personality dimensions are covered
        major_traits = [
            'extroversion', 'introversion', 'emotional_stability', 'openness',
            'conscientiousness', 'agreeableness', 'confidence', 'creativity'
        ]
        
        for trait in major_traits:
            if trait not in traits:
                traits[trait] = 0.5  # Neutral score for missing traits
        
        return traits
    
    def _analyze_emotional_patterns(self, features: Dict[str, str]) -> Dict[str, float]:
        """Analyze emotional patterns from handwriting"""
        patterns = {
            'emotional_expression': 0.5,
            'emotional_control': 0.5,
            'mood_stability': 0.5,
            'stress_response': 0.5,
            'empathy': 0.5,
            'emotional_depth': 0.5
        }
        
        # Slant influences emotional expression
        if features.get('slant') == 'right':
            patterns['emotional_expression'] = 0.8
            patterns['emotional_control'] = 0.4
        elif features.get('slant') == 'left':
            patterns['emotional_control'] = 0.8
            patterns['emotional_expression'] = 0.4
        
        # Pressure influences emotional intensity
        if features.get('pressure') == 'heavy':
            patterns['emotional_depth'] = 0.8
            patterns['stress_response'] = 0.7
        elif features.get('pressure') == 'light':
            patterns['empathy'] = 0.8
            patterns['emotional_depth'] = 0.6
        
        return patterns
    
    def _analyze_communication_style(self, features: Dict[str, str]) -> Dict[str, float]:
        """Analyze communication style from handwriting"""
        style = {
            'directness': 0.5,
            'diplomacy': 0.5,
            'clarity': 0.5,
            'expressiveness': 0.5,
            'listening_ability': 0.5,
            'persuasiveness': 0.5
        }
        
        # Size affects communication style
        if features.get('size') == 'large':
            style['expressiveness'] = 0.8
            style['directness'] = 0.7
        elif features.get('size') == 'small':
            style['listening_ability'] = 0.8
            style['diplomacy'] = 0.7
        
        # Baseline affects communication energy
        if features.get('baseline') == 'rising':
            style['persuasiveness'] = 0.8
            style['expressiveness'] = 0.7
        
        return style
    
    def _analyze_relationship_tendencies(self, features: Dict[str, str]) -> Dict[str, float]:
        """Analyze relationship tendencies from handwriting"""
        tendencies = {
            'intimacy_comfort': 0.5,
            'independence_need': 0.5,
            'loyalty': 0.5,
            'jealousy_tendency': 0.5,
            'conflict_avoidance': 0.5,
            'romantic_expression': 0.5
        }
        
        # Spacing affects relationship comfort
        if features.get('spacing') == 'wide':
            tendencies['independence_need'] = 0.8
            tendencies['intimacy_comfort'] = 0.4
        elif features.get('spacing') == 'narrow':
            tendencies['intimacy_comfort'] = 0.8
            tendencies['independence_need'] = 0.4
        
        # Slant affects emotional availability
        if features.get('slant') == 'right':
            tendencies['romantic_expression'] = 0.8
        elif features.get('slant') == 'left':
            tendencies['conflict_avoidance'] = 0.7
        
        return tendencies
    
    def _analyze_career_inclinations(self, features: Dict[str, str]) -> Dict[str, float]:
        """Analyze career inclinations from handwriting"""
        inclinations = {
            'leadership_roles': 0.5,
            'creative_fields': 0.5,
            'analytical_work': 0.5,
            'people_oriented': 0.5,
            'detail_oriented': 0.5,
            'entrepreneurship': 0.5
        }
        
        # Size affects leadership tendency
        if features.get('size') == 'large':
            inclinations['leadership_roles'] = 0.8
            inclinations['entrepreneurship'] = 0.7
        elif features.get('size') == 'small':
            inclinations['detail_oriented'] = 0.8
            inclinations['analytical_work'] = 0.7
        
        # Pressure affects work intensity
        if features.get('pressure') == 'heavy':
            inclinations['leadership_roles'] = min(1.0, inclinations['leadership_roles'] + 0.2)
        
        return inclinations
    
    def _identify_stress_indicators(self, features: Dict[str, str]) -> Dict[str, float]:
        """Identify stress indicators from handwriting"""
        indicators = {
            'current_stress_level': 0.5,
            'stress_vulnerability': 0.5,
            'coping_ability': 0.5,
            'burnout_risk': 0.5
        }
        
        # Heavy pressure can indicate stress
        if features.get('pressure') == 'heavy':
            indicators['current_stress_level'] = 0.7
            indicators['burnout_risk'] = 0.6
        
        # Falling baseline can indicate fatigue/stress
        if features.get('baseline') == 'falling':
            indicators['current_stress_level'] = 0.8
            indicators['coping_ability'] = 0.4
        
        return indicators
    
    def _identify_creativity_markers(self, features: Dict[str, str]) -> Dict[str, float]:
        """Identify creativity markers from handwriting"""
        markers = {
            'artistic_ability': 0.5,
            'innovative_thinking': 0.5,
            'creative_expression': 0.5,
            'imagination': 0.5,
            'original_ideas': 0.5
        }
        
        # Light pressure often indicates creative sensitivity
        if features.get('pressure') == 'light':
            markers['artistic_ability'] = 0.7
            markers['imagination'] = 0.8
        
        # Variable features can indicate creativity
        # This would require more complex analysis in practice
        
        return markers
    
    def _assess_spiritual_openness(self, features: Dict[str, str]) -> Dict[str, float]:
        """Assess spiritual openness from handwriting"""
        openness = {
            'intuitive_abilities': 0.5,
            'mystical_interests': 0.5,
            'meditation_aptitude': 0.5,
            'psychic_sensitivity': 0.5,
            'spiritual_seeking': 0.5
        }
        
        # Light pressure often correlates with spiritual sensitivity
        if features.get('pressure') == 'light':
            openness['psychic_sensitivity'] = 0.7
            openness['intuitive_abilities'] = 0.8
        
        # Rising baseline can indicate spiritual aspiration
        if features.get('baseline') == 'rising':
            openness['spiritual_seeking'] = 0.7
        
        return openness


class SpiritualTextAnalyzer:
    """
    Main spiritual text analysis coordinator that processes all spiritual domains
    and generates comprehensive insights with cultural sensitivity.
    """
    
    def __init__(self, device: str = 'cuda' if torch.cuda.is_available() else 'cpu'):
        self.device = device
        
        # Initialize domain processors
        self.astrology_processor = AstrologyTextProcessor()
        self.numerology_processor = NumerologyTextProcessor()
        self.handwriting_processor = HandwritingTextProcessor()
        
        # Initialize embedding model
        self.embedding_model = SpiritualEmbeddingModel()
        
        # Initialize NLP tools
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("Warning: spaCy English model not found. Install with: python -m spacy download en_core_web_sm")
            self.nlp = None
        
        # Initialize NLTK sentiment analyzer
        try:
            self.sentiment_analyzer = SentimentIntensityAnalyzer()
        except:
            nltk.download('vader_lexicon')
            self.sentiment_analyzer = SentimentIntensityAnalyzer()
        
        # Move models to device
        self.embedding_model.to(device)
        self.astrology_processor.to(device)
        
    def analyze_spiritual_text(self, input_data: SpiritualTextInput) -> SpiritualInsights:
        """
        Comprehensive spiritual text analysis with cultural sensitivity
        """
        
        # Process based on spiritual domain
        domain_analysis = self._process_domain_specific_analysis(input_data)
        
        # Extract primary insights
        primary_insights = self._extract_primary_insights(domain_analysis, input_data.domain)
        
        # Extract secondary themes
        secondary_themes = self._extract_secondary_themes(input_data.text, input_data.domain)
        
        # Generate spiritual gifts
        spiritual_gifts = self._identify_spiritual_gifts(domain_analysis, input_data.domain)
        
        # Identify life challenges
        life_challenges = self._identify_life_challenges(domain_analysis, input_data.domain)
        
        # Generate guidance
        relationship_guidance = self._generate_relationship_guidance(domain_analysis, input_data.domain)
        career_guidance = self._generate_career_guidance(domain_analysis, input_data.domain)
        health_insights = self._generate_health_insights(domain_analysis, input_data.domain)
        
        # Recommend spiritual practices
        spiritual_practices = self._recommend_spiritual_practices(
            domain_analysis, input_data.domain, input_data.cultural_context
        )
        
        # Calculate cultural sensitivity
        cultural_sensitivity_score = self._calculate_cultural_sensitivity(
            input_data.text, input_data.cultural_context
        )
        
        # Generate confidence scores
        confidence_scores = self._calculate_confidence_scores(
            domain_analysis, input_data.text, input_data.domain
        )
        
        return SpiritualInsights(
            domain=input_data.domain,
            cultural_context=input_data.cultural_context,
            primary_insights=primary_insights,
            secondary_themes=secondary_themes,
            spiritual_gifts=spiritual_gifts,
            life_challenges=life_challenges,
            relationship_guidance=relationship_guidance,
            career_guidance=career_guidance,
            health_insights=health_insights,
            spiritual_practices=spiritual_practices,
            cultural_sensitivity_score=cultural_sensitivity_score,
            confidence_scores=confidence_scores
        )
    
    def _process_domain_specific_analysis(self, input_data: SpiritualTextInput) -> Any:
        """Process analysis specific to the spiritual domain"""
        
        if input_data.domain == SpiritualDomain.ASTROLOGY:
            return self.astrology_processor.process_birth_chart_text(
                input_data.text, input_data.cultural_context
            )
        
        elif input_data.domain == SpiritualDomain.NUMEROLOGY:
            # Extract name and birth date from text if available
            name = self._extract_name_from_text(input_data.text)
            birth_date = self._extract_birth_date_from_text(input_data.text)
            
            return self.numerology_processor.process_name_analysis(
                name or "Unknown", birth_date or "01/01/1990", input_data.cultural_context
            )
        
        elif input_data.domain == SpiritualDomain.HANDWRITING:
            return self.handwriting_processor.process_handwriting_analysis(
                input_data.text, input_data.cultural_context
            )
        
        else:
            # General spiritual analysis
            return self._process_general_spiritual_text(input_data.text)
    
    def _extract_name_from_text(self, text: str) -> Optional[str]:
        """Extract name from text using NLP"""
        if not self.nlp:
            return None
        
        doc = self.nlp(text)
        for ent in doc.ents:
            if ent.label_ == "PERSON":
                return ent.text
        
        return None
    
    def _extract_birth_date_from_text(self, text: str) -> Optional[str]:
        """Extract birth date from text using regex patterns"""
        date_patterns = [
            r'\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b',  # MM/DD/YYYY or MM-DD-YYYY
            r'\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b',  # YYYY/MM/DD or YYYY-MM-DD
            r'\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b'
        ]
        
        for pattern in date_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                return matches[0] if isinstance(matches[0], str) else '/'.join(matches[0])
        
        return None
    
    def _process_general_spiritual_text(self, text: str) -> Dict[str, Any]:
        """Process general spiritual text for insights"""
        
        # Sentiment analysis
        sentiment = self.sentiment_analyzer.polarity_scores(text)
        
        # Extract spiritual keywords
        spiritual_keywords = self._extract_spiritual_keywords(text)
        
        # Calculate spiritual themes
        themes = self._calculate_spiritual_themes(text, spiritual_keywords)
        
        return {
            'sentiment': sentiment,
            'spiritual_keywords': spiritual_keywords,
            'themes': themes,
            'text_length': len(text.split()),
            'spiritual_density': len(spiritual_keywords) / len(text.split()) if text.split() else 0
        }
    
    def _extract_spiritual_keywords(self, text: str) -> List[str]:
        """Extract spiritual keywords from text"""
        spiritual_vocab = self.embedding_model.spiritual_vocab
        words = text.lower().split()
        
        keywords = []
        for word in words:
            # Clean word
            clean_word = re.sub(r'[^\w]', '', word)
            if clean_word in spiritual_vocab:
                keywords.append(clean_word)
        
        return keywords
    
    def _calculate_spiritual_themes(self, text: str, keywords: List[str]) -> Dict[str, float]:
        """Calculate spiritual themes from text and keywords"""
        themes = {
            'mysticism': 0.0,
            'healing': 0.0,
            'divination': 0.0,
            'meditation': 0.0,
            'energy_work': 0.0,
            'cosmic_connection': 0.0,
            'personal_growth': 0.0,
            'enlightenment': 0.0
        }
        
        # Theme keywords
        theme_keywords = {
            'mysticism': ['mystical', 'esoteric', 'occult', 'hidden', 'secret'],
            'healing': ['healing', 'therapy', 'cure', 'wellness', 'health'],
            'divination': ['prediction', 'future', 'fortune', 'oracle', 'prophecy'],
            'meditation': ['meditation', 'mindfulness', 'awareness', 'presence', 'calm'],
            'energy_work': ['energy', 'chakra', 'aura', 'vibration', 'frequency'],
            'cosmic_connection': ['universe', 'cosmic', 'stars', 'planets', 'celestial'],
            'personal_growth': ['growth', 'development', 'evolution', 'transformation', 'change'],
            'enlightenment': ['enlightenment', 'awakening', 'consciousness', 'awareness', 'realization']
        }
        
        text_lower = text.lower()
        for theme, theme_words in theme_keywords.items():
            for word in theme_words:
                if word in text_lower:
                    themes[theme] += 0.2
            
            # Bonus for keywords in this theme
            theme_keyword_count = sum(1 for kw in keywords if kw in theme_words)
            themes[theme] += theme_keyword_count * 0.1
        
        # Normalize themes
        for theme in themes:
            themes[theme] = min(1.0, themes[theme])
        
        return themes
    
    def _extract_primary_insights(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Extract primary insights from domain-specific analysis"""
        
        if domain == SpiritualDomain.ASTROLOGY and isinstance(domain_analysis, AstrologyAnalysis):
            return {
                'personality_strength': np.mean(list(domain_analysis.birth_chart_interpretation.values())),
                'spiritual_connection': np.mean(list(domain_analysis.spiritual_themes.values())),
                'life_purpose_clarity': np.mean(list(domain_analysis.life_purpose_indicators.values())),
                'relationship_harmony': np.mean(list(domain_analysis.compatibility_factors.values()))
            }
        
        elif domain == SpiritualDomain.NUMEROLOGY and isinstance(domain_analysis, NumerologyAnalysis):
            return {
                'life_path_alignment': np.mean(list(domain_analysis.number_meanings['life_path'].values())),
                'spiritual_development': np.mean(list(domain_analysis.spiritual_significance.values())),
                'karmic_awareness': np.mean(list(domain_analysis.karmic_lessons.values())) if domain_analysis.karmic_lessons else 0.5,
                'name_power': np.mean(list(domain_analysis.name_vibrations.values())) if domain_analysis.name_vibrations else 0.5
            }
        
        elif domain == SpiritualDomain.HANDWRITING and isinstance(domain_analysis, HandwritingAnalysis):
            return {
                'personality_expression': np.mean(list(domain_analysis.personality_traits.values())),
                'emotional_balance': np.mean(list(domain_analysis.emotional_patterns.values())),
                'spiritual_openness': np.mean(list(domain_analysis.spiritual_openness.values())),
                'creative_potential': np.mean(list(domain_analysis.creativity_markers.values()))
            }
        
        else:
            # General spiritual analysis
            if isinstance(domain_analysis, dict) and 'themes' in domain_analysis:
                return {
                    'spiritual_awareness': np.mean(list(domain_analysis['themes'].values())),
                    'text_spirituality': domain_analysis.get('spiritual_density', 0.5),
                    'positive_energy': domain_analysis.get('sentiment', {}).get('pos', 0.5),
                    'overall_insight': 0.6  # Default for general analysis
                }
        
        return {'general_insight': 0.5, 'spiritual_connection': 0.5}
    
    def _extract_secondary_themes(self, text: str, domain: SpiritualDomain) -> Dict[str, float]:
        """Extract secondary themes from the text"""
        
        themes = {
            'love_and_relationships': 0.5,
            'career_and_purpose': 0.5,
            'health_and_wellness': 0.5,
            'spiritual_growth': 0.5,
            'creativity_and_arts': 0.5,
            'family_and_home': 0.5,
            'travel_and_adventure': 0.5,
            'learning_and_wisdom': 0.5
        }
        
        # Theme detection keywords
        theme_patterns = {
            'love_and_relationships': ['love', 'relationship', 'partner', 'marriage', 'romance', 'heart'],
            'career_and_purpose': ['career', 'job', 'work', 'purpose', 'calling', 'profession'],
            'health_and_wellness': ['health', 'wellness', 'healing', 'body', 'physical', 'medical'],
            'spiritual_growth': ['spiritual', 'growth', 'meditation', 'prayer', 'soul', 'divine'],
            'creativity_and_arts': ['creative', 'art', 'music', 'writing', 'artistic', 'expression'],
            'family_and_home': ['family', 'home', 'children', 'parents', 'household', 'domestic'],
            'travel_and_adventure': ['travel', 'journey', 'adventure', 'exploration', 'foreign', 'distant'],
            'learning_and_wisdom': ['learning', 'education', 'knowledge', 'wisdom', 'teaching', 'study']
        }
        
        text_lower = text.lower()
        for theme, keywords in theme_patterns.items():
            for keyword in keywords:
                if keyword in text_lower:
                    themes[theme] = min(1.0, themes[theme] + 0.2)
        
        return themes
    
    def _identify_spiritual_gifts(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Identify spiritual gifts from the analysis"""
        
        gifts = {
            'intuitive_abilities': 0.5,
            'healing_powers': 0.5,
            'psychic_sensitivity': 0.5,
            'spiritual_teaching': 0.5,
            'energy_work': 0.5,
            'divination_skills': 0.5,
            'meditation_aptitude': 0.5,
            'compassionate_service': 0.5
        }
        
        # Adjust based on domain-specific analysis
        if domain == SpiritualDomain.ASTROLOGY and isinstance(domain_analysis, AstrologyAnalysis):
            # Moon and Neptune influences suggest psychic abilities
            if 'moon' in domain_analysis.planetary_influences:
                moon_intuition = domain_analysis.planetary_influences['moon'].get('intuition', 0.5)
                gifts['intuitive_abilities'] = min(1.0, gifts['intuitive_abilities'] + moon_intuition * 0.3)
            
            if 'neptune' in domain_analysis.planetary_influences:
                neptune_mysticism = domain_analysis.planetary_influences['neptune'].get('spirituality', 0.5)
                gifts['psychic_sensitivity'] = min(1.0, gifts['psychic_sensitivity'] + neptune_mysticism * 0.3)
        
        elif domain == SpiritualDomain.NUMEROLOGY and isinstance(domain_analysis, NumerologyAnalysis):
            # Master numbers suggest spiritual gifts
            if domain_analysis.life_path_number in [11, 22, 33]:
                gifts['spiritual_teaching'] = min(1.0, gifts['spiritual_teaching'] + 0.3)
                gifts['intuitive_abilities'] = min(1.0, gifts['intuitive_abilities'] + 0.3)
            
            # Life path 7 suggests mystical abilities
            if domain_analysis.life_path_number == 7:
                gifts['meditation_aptitude'] = min(1.0, gifts['meditation_aptitude'] + 0.4)
                gifts['psychic_sensitivity'] = min(1.0, gifts['psychic_sensitivity'] + 0.3)
        
        elif domain == SpiritualDomain.HANDWRITING and isinstance(domain_analysis, HandwritingAnalysis):
            # Use spiritual openness scores
            for gift, current_score in gifts.items():
                spiritual_score = domain_analysis.spiritual_openness.get(gift, 0.5)
                gifts[gift] = (current_score + spiritual_score) / 2.0
        
        return gifts
    
    def _identify_life_challenges(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Identify life challenges from the analysis"""
        
        challenges = {
            'emotional_balance': 0.3,
            'self_doubt': 0.3,
            'relationship_conflicts': 0.3,
            'career_uncertainty': 0.3,
            'health_concerns': 0.3,
            'spiritual_disconnection': 0.3,
            'material_attachment': 0.3,
            'fear_of_change': 0.3
        }
        
        # Adjust based on domain analysis
        # This is simplified - real implementation would be more sophisticated
        
        return challenges
    
    def _generate_relationship_guidance(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Generate relationship guidance from analysis"""
        
        guidance = {
            'communication_improvement': 0.6,
            'emotional_intimacy': 0.6,
            'conflict_resolution': 0.6,
            'compatibility_enhancement': 0.6,
            'trust_building': 0.6,
            'shared_spiritual_practice': 0.6
        }
        
        # Domain-specific adjustments would go here
        
        return guidance
    
    def _generate_career_guidance(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Generate career guidance from analysis"""
        
        guidance = {
            'leadership_development': 0.6,
            'creative_expression': 0.6,
            'service_orientation': 0.6,
            'entrepreneurship': 0.6,
            'skill_development': 0.6,
            'networking': 0.6
        }
        
        return guidance
    
    def _generate_health_insights(self, domain_analysis: Any, domain: SpiritualDomain) -> Dict[str, float]:
        """Generate health insights from analysis"""
        
        insights = {
            'physical_vitality': 0.6,
            'emotional_wellbeing': 0.6,
            'stress_management': 0.6,
            'energy_balance': 0.6,
            'healing_potential': 0.6,
            'preventive_care': 0.6
        }
        
        return insights
    
    def _recommend_spiritual_practices(
        self,
        domain_analysis: Any,
        domain: SpiritualDomain,
        cultural_context: CulturalContext
    ) -> List[str]:
        """Recommend spiritual practices based on analysis and cultural context"""
        
        practices = []
        
        # Base practices for all contexts
        universal_practices = [
            "Daily meditation or mindfulness practice",
            "Gratitude journaling",
            "Nature connection and grounding exercises"
        ]
        
        # Domain-specific practices
        if domain == SpiritualDomain.ASTROLOGY:
            practices.extend([
                "Moon phase awareness and ritual",
                "Planetary meditation practices",
                "Birth chart study and reflection"
            ])
        elif domain == SpiritualDomain.NUMEROLOGY:
            practices.extend([
                "Personal number meditation",
                "Name vibration chanting",
                "Sacred geometry contemplation"
            ])
        elif domain == SpiritualDomain.HANDWRITING:
            practices.extend([
                "Journaling for self-discovery",
                "Mindful writing exercises",
                "Calligraphy as meditation"
            ])
        
        # Cultural context adjustments
        if cultural_context == CulturalContext.VEDIC:
            practices.extend([
                "Mantra recitation",
                "Yoga and pranayama",
                "Ayurvedic lifestyle practices"
            ])
        elif cultural_context == CulturalContext.CHINESE:
            practices.extend([
                "Qi Gong or Tai Chi practice",
                "Feng Shui harmonization",
                "Traditional Chinese Medicine principles"
            ])
        elif cultural_context == CulturalContext.WESTERN:
            practices.extend([
                "Contemplative prayer or reflection",
                "Crystal meditation",
                "Chakra balancing exercises"
            ])
        
        # Combine and limit to reasonable number
        all_practices = universal_practices + practices
        return all_practices[:8]  # Return top 8 recommendations
    
    def _calculate_cultural_sensitivity(self, text: str, cultural_context: CulturalContext) -> float:
        """Calculate cultural sensitivity score for the analysis"""
        
        # Base score
        sensitivity_score = 0.8
        
        # Check for cultural appropriation indicators
        # This is simplified - real implementation would be more sophisticated
        
        # Positive indicators for cultural awareness
        cultural_keywords = {
            CulturalContext.VEDIC: ['yoga', 'ayurveda', 'chakra', 'karma', 'dharma'],
            CulturalContext.CHINESE: ['qi', 'yin', 'yang', 'feng shui', 'tao'],
            CulturalContext.WESTERN: ['angel', 'christian', 'celtic', 'wiccan'],
            CulturalContext.ARABIC: ['sufi', 'islamic', 'arabic'],
            CulturalContext.JEWISH: ['kabbalah', 'hebrew', 'jewish']
        }
        
        if cultural_context in cultural_keywords:
            context_words = cultural_keywords[cultural_context]
            text_lower = text.lower()
            
            matches = sum(1 for word in context_words if word in text_lower)
            if matches > 0:
                sensitivity_score = min(1.0, sensitivity_score + 0.1 * matches)
        
        return sensitivity_score
    
    def _calculate_confidence_scores(
        self,
        domain_analysis: Any,
        text: str,
        domain: SpiritualDomain
    ) -> Dict[str, float]:
        """Calculate confidence scores for different aspects of the analysis"""
        
        scores = {
            'overall_analysis': 0.7,
            'domain_accuracy': 0.7,
            'cultural_appropriateness': 0.8,
            'insight_relevance': 0.7,
            'practical_guidance': 0.6
        }
        
        # Adjust based on text quality
        text_length = len(text.split())
        if text_length < 10:
            scores['overall_analysis'] *= 0.6
        elif text_length > 100:
            scores['overall_analysis'] = min(1.0, scores['overall_analysis'] + 0.1)
        
        # Domain-specific confidence adjustments
        if domain == SpiritualDomain.ASTROLOGY:
            # Check if we found astrological terms
            astro_terms = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']
            found_terms = sum(1 for term in astro_terms if term in text.lower())
            if found_terms >= 3:
                scores['domain_accuracy'] = min(1.0, scores['domain_accuracy'] + 0.2)
        
        return scores


# Factory functions
def create_spiritual_text_analyzer(**kwargs) -> SpiritualTextAnalyzer:
    """Factory function to create a spiritual text analyzer"""
    return SpiritualTextAnalyzer(**kwargs)


def analyze_spiritual_text(
    text: str,
    domain: str = "general_spiritual",
    cultural_context: str = "universal",
    language: str = "en",
    **kwargs
) -> Dict[str, Any]:
    """
    Convenience function to analyze spiritual text and return results as dictionary
    """
    # Convert string parameters to enums
    domain_enum = SpiritualDomain(domain) if domain in [e.value for e in SpiritualDomain] else SpiritualDomain.GENERAL_SPIRITUAL
    context_enum = CulturalContext(cultural_context) if cultural_context in [e.value for e in CulturalContext] else CulturalContext.UNIVERSAL
    
    # Create input object
    input_data = SpiritualTextInput(
        text=text,
        domain=domain_enum,
        cultural_context=context_enum,
        language=language,
        metadata=kwargs
    )
    
    # Analyze
    analyzer = create_spiritual_text_analyzer()
    analysis = analyzer.analyze_spiritual_text(input_data)
    
    # Convert to dictionary for JSON serialization
    return asdict(analysis)
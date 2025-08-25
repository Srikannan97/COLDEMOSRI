"""
HeartConnect Relationship Prediction Models
Phase 2: Core ML Models for Couple Compatibility, Milestones, and Conflict Prediction

Advanced deep learning models for relationship outcome prediction using multi-modal
spiritual data fusion, psychological assessment integration, and cultural sensitivity.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
import pytorch_lightning as pl
from torch.optim import AdamW
from torch.optim.lr_scheduler import CosineAnnealingLR
from transformers import AutoModel, AutoTokenizer
import numpy as np
from typing import Dict, List, Optional, Tuple, Any
import json
from dataclasses import dataclass


@dataclass
class RelationshipFeatures:
    """Structured relationship features for model input"""
    partner1_assessment: torch.Tensor  # [76] - psychological assessment scores
    partner2_assessment: torch.Tensor  # [76] - psychological assessment scores
    spiritual_compatibility: torch.Tensor  # [32] - multi-modal spiritual alignment
    communication_patterns: torch.Tensor  # [16] - derived from assessments
    shared_values: torch.Tensor  # [12] - value alignment scores
    cultural_context: torch.Tensor  # [8] - cultural compatibility factors
    relationship_history: torch.Tensor  # [24] - previous relationship patterns
    life_stage_alignment: torch.Tensor  # [6] - life phase compatibility


class SpiritualCompatibilityEncoder(nn.Module):
    """
    Encodes multi-modal spiritual compatibility features from palmistry,
    astrology, numerology, and handwriting analysis data.
    """
    
    def __init__(self, hidden_dim: int = 256):
        super().__init__()
        self.hidden_dim = hidden_dim
        
        # Individual spiritual modality encoders
        self.palmistry_encoder = nn.Sequential(
            nn.Linear(64, hidden_dim // 4),  # Palm features: lines, mounts, shapes
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 4, hidden_dim // 4)
        )
        
        self.astrology_encoder = nn.Sequential(
            nn.Linear(48, hidden_dim // 4),  # Astrological aspects and house positions
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 4, hidden_dim // 4)
        )
        
        self.numerology_encoder = nn.Sequential(
            nn.Linear(24, hidden_dim // 4),  # Life path, destiny, soul numbers
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 4, hidden_dim // 4)
        )
        
        self.handwriting_encoder = nn.Sequential(
            nn.Linear(32, hidden_dim // 4),  # Handwriting traits and patterns
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 4, hidden_dim // 4)
        )
        
        # Cross-modal attention for spiritual compatibility
        self.compatibility_attention = nn.MultiheadAttention(
            embed_dim=hidden_dim,
            num_heads=8,
            dropout=0.1,
            batch_first=True
        )
        
        # Compatibility scoring layers
        self.compatibility_scorer = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, 32)  # Compatibility dimensions
        )
        
    def forward(self, spiritual_data: Dict[str, torch.Tensor]) -> torch.Tensor:
        # Encode individual modalities
        palmistry_emb = self.palmistry_encoder(spiritual_data['palmistry'])
        astrology_emb = self.astrology_encoder(spiritual_data['astrology'])
        numerology_emb = self.numerology_encoder(spiritual_data['numerology'])
        handwriting_emb = self.handwriting_encoder(spiritual_data['handwriting'])
        
        # Stack modalities for attention
        modality_stack = torch.stack([
            palmistry_emb, astrology_emb, numerology_emb, handwriting_emb
        ], dim=1)  # [batch, 4, hidden_dim//4]
        
        # Apply cross-modal attention
        attended_features, _ = self.compatibility_attention(
            modality_stack, modality_stack, modality_stack
        )
        
        # Pool and score compatibility
        pooled_features = attended_features.mean(dim=1)  # [batch, hidden_dim//4]
        compatibility_scores = self.compatibility_scorer(pooled_features)
        
        return compatibility_scores


class CompatibilityPredictor(pl.LightningModule):
    """
    Advanced relationship compatibility prediction using multi-modal fusion
    of psychological assessments and spiritual insights.
    """
    
    def __init__(
        self,
        hidden_dim: int = 512,
        num_compatibility_dimensions: int = 12,
        cultural_embedding_dim: int = 64,
        learning_rate: float = 2e-4,
        cultural_sensitivity_weight: float = 0.3
    ):
        super().__init__()
        self.save_hyperparameters()
        
        # Spiritual compatibility encoder
        self.spiritual_encoder = SpiritualCompatibilityEncoder(hidden_dim)
        
        # Psychological compatibility encoder
        self.psych_encoder = nn.Sequential(
            nn.Linear(152, hidden_dim),  # Both partners' assessments: 76 * 2
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, hidden_dim // 2)
        )
        
        # Cultural context encoder
        self.cultural_encoder = nn.Embedding(50, cultural_embedding_dim)  # 50 cultural contexts
        self.cultural_processor = nn.Sequential(
            nn.Linear(cultural_embedding_dim, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, hidden_dim // 4)
        )
        
        # Multi-modal fusion transformer
        fusion_dim = hidden_dim // 2 + 32 + hidden_dim // 4  # psych + spiritual + cultural
        self.fusion_transformer = nn.TransformerEncoder(
            nn.TransformerEncoderLayer(
                d_model=fusion_dim,
                nhead=8,
                dim_feedforward=fusion_dim * 2,
                dropout=0.1,
                batch_first=True
            ),
            num_layers=3
        )
        
        # Compatibility prediction heads
        self.compatibility_predictor = nn.Sequential(
            nn.Linear(fusion_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, num_compatibility_dimensions)
        )
        
        # Cultural sensitivity scorer
        self.cultural_sensitivity_scorer = nn.Sequential(
            nn.Linear(fusion_dim, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, 1),
            nn.Sigmoid()
        )
        
        # Uncertainty quantification
        self.uncertainty_head = nn.Sequential(
            nn.Linear(fusion_dim, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, num_compatibility_dimensions),
            nn.Softplus()
        )
        
    def forward(self, features: RelationshipFeatures) -> Dict[str, torch.Tensor]:
        batch_size = features.partner1_assessment.shape[0]
        
        # Encode psychological compatibility
        combined_assessments = torch.cat([
            features.partner1_assessment, 
            features.partner2_assessment
        ], dim=1)
        psych_features = self.psych_encoder(combined_assessments)
        
        # Encode spiritual compatibility
        spiritual_data = {
            'palmistry': features.spiritual_compatibility[:, :64],
            'astrology': features.spiritual_compatibility[:, 64:112],
            'numerology': features.spiritual_compatibility[:, 112:136],
            'handwriting': features.spiritual_compatibility[:, 136:168]
        }
        spiritual_features = self.spiritual_encoder(spiritual_data)
        
        # Encode cultural context
        cultural_ids = features.cultural_context.argmax(dim=1)  # Get primary cultural context
        cultural_emb = self.cultural_encoder(cultural_ids)
        cultural_features = self.cultural_processor(cultural_emb)
        
        # Fuse all modalities
        fused_features = torch.cat([
            psych_features, spiritual_features, cultural_features
        ], dim=1).unsqueeze(1)  # Add sequence dimension
        
        # Apply fusion transformer
        transformed_features = self.fusion_transformer(fused_features).squeeze(1)
        
        # Generate predictions
        compatibility_scores = self.compatibility_predictor(transformed_features)
        cultural_sensitivity = self.cultural_sensitivity_scorer(transformed_features)
        uncertainty = self.uncertainty_head(transformed_features)
        
        return {
            'compatibility_scores': compatibility_scores,
            'cultural_sensitivity': cultural_sensitivity,
            'uncertainty': uncertainty,
            'features': transformed_features
        }
    
    def training_step(self, batch, batch_idx):
        features, targets = batch
        outputs = self(features)
        
        # Compatibility prediction loss
        compatibility_loss = F.mse_loss(
            outputs['compatibility_scores'], 
            targets['compatibility_scores']
        )
        
        # Cultural sensitivity regularization
        cultural_loss = -torch.mean(torch.log(outputs['cultural_sensitivity'] + 1e-8))
        
        # Uncertainty calibration loss
        uncertainty_loss = F.mse_loss(
            outputs['uncertainty'],
            torch.abs(outputs['compatibility_scores'] - targets['compatibility_scores'])
        )
        
        total_loss = (
            compatibility_loss + 
            self.hparams.cultural_sensitivity_weight * cultural_loss +
            0.1 * uncertainty_loss
        )
        
        self.log_dict({
            'train_loss': total_loss,
            'train_compatibility_loss': compatibility_loss,
            'train_cultural_loss': cultural_loss,
            'train_uncertainty_loss': uncertainty_loss
        })
        
        return total_loss
    
    def configure_optimizers(self):
        optimizer = AdamW(self.parameters(), lr=self.hparams.learning_rate, weight_decay=0.01)
        scheduler = CosineAnnealingLR(optimizer, T_max=100, eta_min=1e-6)
        return [optimizer], [scheduler]


class RelationshipMilestonePredictor(pl.LightningModule):
    """
    Predicts relationship milestones and timeline using temporal sequence modeling
    with spiritual and psychological feature integration.
    """
    
    def __init__(
        self,
        hidden_dim: int = 384,
        num_milestone_types: int = 15,
        sequence_length: int = 24,  # 24 months prediction horizon
        learning_rate: float = 1e-4
    ):
        super().__init__()
        self.save_hyperparameters()
        
        # Feature dimension calculation
        feature_dim = (
            152 +  # Combined assessments (76 * 2)
            32 +   # Spiritual compatibility
            16 +   # Communication patterns
            12 +   # Shared values
            8 +    # Cultural context
            24 +   # Relationship history
            6      # Life stage alignment
        )
        
        # Feature encoder
        self.feature_encoder = nn.Sequential(
            nn.Linear(feature_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(hidden_dim, hidden_dim)
        )
        
        # Temporal sequence modeling with LSTM
        self.temporal_lstm = nn.LSTM(
            input_size=hidden_dim,
            hidden_size=hidden_dim,
            num_layers=3,
            dropout=0.2,
            batch_first=True,
            bidirectional=True
        )
        
        # Milestone prediction transformer
        self.milestone_transformer = nn.TransformerEncoder(
            nn.TransformerEncoderLayer(
                d_model=hidden_dim * 2,  # Bidirectional LSTM output
                nhead=8,
                dim_feedforward=hidden_dim * 4,
                dropout=0.1,
                batch_first=True
            ),
            num_layers=4
        )
        
        # Milestone prediction heads
        self.milestone_classifier = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, num_milestone_types)
        )
        
        # Timeline prediction (months until milestone)
        self.timeline_predictor = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, num_milestone_types),
            nn.ReLU()  # Ensure positive timeline predictions
        )
        
        # Confidence estimation
        self.confidence_estimator = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, num_milestone_types),
            nn.Sigmoid()
        )
        
    def forward(self, features: RelationshipFeatures) -> Dict[str, torch.Tensor]:
        # Combine all relationship features
        combined_features = torch.cat([
            features.partner1_assessment,
            features.partner2_assessment,
            features.spiritual_compatibility,
            features.communication_patterns,
            features.shared_values,
            features.cultural_context,
            features.relationship_history,
            features.life_stage_alignment
        ], dim=1)
        
        # Encode features
        encoded_features = self.feature_encoder(combined_features)
        
        # Expand for sequence modeling (simulate temporal evolution)
        batch_size = encoded_features.shape[0]
        sequence_features = encoded_features.unsqueeze(1).repeat(1, self.hparams.sequence_length, 1)
        
        # Add positional encoding for time progression
        time_encoding = torch.arange(self.hparams.sequence_length, device=encoded_features.device)
        time_encoding = time_encoding.unsqueeze(0).repeat(batch_size, 1).unsqueeze(2).float() / self.hparams.sequence_length
        sequence_features = sequence_features + time_encoding
        
        # Temporal modeling with LSTM
        lstm_output, _ = self.temporal_lstm(sequence_features)
        
        # Apply transformer for milestone prediction
        milestone_features = self.milestone_transformer(lstm_output)
        
        # Final predictions (use final timestep)
        final_features = milestone_features[:, -1, :]
        
        milestone_probs = torch.sigmoid(self.milestone_classifier(final_features))
        timeline_predictions = self.timeline_predictor(final_features)
        confidence_scores = self.confidence_estimator(final_features)
        
        return {
            'milestone_probabilities': milestone_probs,
            'timeline_months': timeline_predictions,
            'confidence_scores': confidence_scores,
            'sequence_features': milestone_features
        }
    
    def training_step(self, batch, batch_idx):
        features, targets = batch
        outputs = self(features)
        
        # Milestone classification loss
        milestone_loss = F.binary_cross_entropy(
            outputs['milestone_probabilities'],
            targets['milestones'].float()
        )
        
        # Timeline regression loss (only for positive milestones)
        milestone_mask = targets['milestones'] > 0
        if milestone_mask.sum() > 0:
            timeline_loss = F.mse_loss(
                outputs['timeline_months'][milestone_mask],
                targets['timeline_months'][milestone_mask]
            )
        else:
            timeline_loss = torch.tensor(0.0, device=self.device)
        
        # Confidence calibration loss
        confidence_loss = F.mse_loss(
            outputs['confidence_scores'],
            targets['confidence_targets']
        )
        
        total_loss = milestone_loss + 0.5 * timeline_loss + 0.2 * confidence_loss
        
        self.log_dict({
            'train_loss': total_loss,
            'train_milestone_loss': milestone_loss,
            'train_timeline_loss': timeline_loss,
            'train_confidence_loss': confidence_loss
        })
        
        return total_loss
    
    def configure_optimizers(self):
        optimizer = AdamW(self.parameters(), lr=self.hparams.learning_rate, weight_decay=0.01)
        scheduler = CosineAnnealingLR(optimizer, T_max=150, eta_min=1e-6)
        return [optimizer], [scheduler]


class ConflictPredictor(pl.LightningModule):
    """
    Predicts relationship conflict patterns and resolution strategies using
    advanced attention mechanisms and behavioral pattern analysis.
    """
    
    def __init__(
        self,
        hidden_dim: int = 256,
        num_conflict_types: int = 8,
        num_resolution_strategies: int = 12,
        attention_heads: int = 8,
        learning_rate: float = 2e-4
    ):
        super().__init__()
        self.save_hyperparameters()
        
        # Feature processing
        feature_dim = 250  # All relationship features combined
        
        self.feature_processor = nn.Sequential(
            nn.Linear(feature_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.LayerNorm(hidden_dim),
            nn.Linear(hidden_dim, hidden_dim)
        )
        
        # Multi-head attention for conflict pattern recognition
        self.conflict_attention = nn.MultiheadAttention(
            embed_dim=hidden_dim,
            num_heads=attention_heads,
            dropout=0.1,
            batch_first=True
        )
        
        # Behavioral pattern encoder
        self.pattern_encoder = nn.TransformerEncoder(
            nn.TransformerEncoderLayer(
                d_model=hidden_dim,
                nhead=attention_heads,
                dim_feedforward=hidden_dim * 2,
                dropout=0.1,
                batch_first=True
            ),
            num_layers=3
        )
        
        # Conflict type prediction
        self.conflict_classifier = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, num_conflict_types)
        )
        
        # Conflict severity prediction
        self.severity_predictor = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, 1),
            nn.Sigmoid()
        )
        
        # Resolution strategy recommender
        self.resolution_recommender = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, num_resolution_strategies)
        )
        
        # Conflict frequency predictor
        self.frequency_predictor = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 4),
            nn.ReLU(),
            nn.Linear(hidden_dim // 4, 1),
            nn.ReLU()
        )
        
    def forward(self, features: RelationshipFeatures) -> Dict[str, torch.Tensor]:
        # Combine all features
        combined_features = torch.cat([
            features.partner1_assessment,
            features.partner2_assessment,
            features.spiritual_compatibility,
            features.communication_patterns,
            features.shared_values,
            features.cultural_context,
            features.relationship_history,
            features.life_stage_alignment
        ], dim=1)
        
        # Process features
        processed_features = self.feature_processor(combined_features)
        
        # Add batch dimension for attention (treat as sequence of length 1)
        attention_input = processed_features.unsqueeze(1)
        
        # Apply self-attention for pattern recognition
        attended_features, attention_weights = self.conflict_attention(
            attention_input, attention_input, attention_input
        )
        
        # Process through transformer encoder
        encoded_patterns = self.pattern_encoder(attended_features)
        final_features = encoded_patterns.squeeze(1)  # Remove sequence dimension
        
        # Generate predictions
        conflict_probs = torch.sigmoid(self.conflict_classifier(final_features))
        severity_scores = self.severity_predictor(final_features)
        resolution_scores = torch.sigmoid(self.resolution_recommender(final_features))
        frequency_prediction = self.frequency_predictor(final_features)
        
        return {
            'conflict_probabilities': conflict_probs,
            'severity_scores': severity_scores,
            'resolution_strategies': resolution_scores,
            'conflict_frequency': frequency_prediction,
            'attention_weights': attention_weights.squeeze(1)
        }
    
    def training_step(self, batch, batch_idx):
        features, targets = batch
        outputs = self(features)
        
        # Conflict type prediction loss
        conflict_loss = F.binary_cross_entropy(
            outputs['conflict_probabilities'],
            targets['conflict_types'].float()
        )
        
        # Severity prediction loss
        severity_loss = F.mse_loss(
            outputs['severity_scores'],
            targets['severity_scores']
        )
        
        # Resolution strategy loss
        resolution_loss = F.binary_cross_entropy(
            outputs['resolution_strategies'],
            targets['effective_strategies'].float()
        )
        
        # Frequency prediction loss
        frequency_loss = F.mse_loss(
            outputs['conflict_frequency'],
            targets['conflict_frequency']
        )
        
        total_loss = (
            conflict_loss + 
            0.8 * severity_loss + 
            0.6 * resolution_loss + 
            0.4 * frequency_loss
        )
        
        self.log_dict({
            'train_loss': total_loss,
            'train_conflict_loss': conflict_loss,
            'train_severity_loss': severity_loss,
            'train_resolution_loss': resolution_loss,
            'train_frequency_loss': frequency_loss
        })
        
        return total_loss
    
    def configure_optimizers(self):
        optimizer = AdamW(self.parameters(), lr=self.hparams.learning_rate, weight_decay=0.01)
        scheduler = CosineAnnealingLR(optimizer, T_max=100, eta_min=1e-6)
        return [optimizer], [scheduler]


class RelationshipPredictionEnsemble(pl.LightningModule):
    """
    Ensemble model combining compatibility, milestone, and conflict prediction
    for comprehensive relationship outcome forecasting.
    """
    
    def __init__(
        self,
        compatibility_model: CompatibilityPredictor,
        milestone_model: RelationshipMilestonePredictor,
        conflict_model: ConflictPredictor,
        ensemble_dim: int = 128
    ):
        super().__init__()
        
        self.compatibility_model = compatibility_model
        self.milestone_model = milestone_model
        self.conflict_model = conflict_model
        
        # Ensemble fusion layer
        ensemble_input_dim = (
            compatibility_model.hparams.num_compatibility_dimensions +
            milestone_model.hparams.num_milestone_types * 2 +  # probs + timelines
            conflict_model.hparams.num_conflict_types + 1 + 
            conflict_model.hparams.num_resolution_strategies + 1  # + severity + frequency
        )
        
        self.ensemble_fusion = nn.Sequential(
            nn.Linear(ensemble_input_dim, ensemble_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(ensemble_dim, ensemble_dim // 2),
            nn.ReLU(),
            nn.Linear(ensemble_dim // 2, 1),  # Overall relationship success probability
            nn.Sigmoid()
        )
        
    def forward(self, features: RelationshipFeatures) -> Dict[str, torch.Tensor]:
        # Get predictions from all models
        compatibility_output = self.compatibility_model(features)
        milestone_output = self.milestone_model(features)
        conflict_output = self.conflict_model(features)
        
        # Combine predictions for ensemble
        ensemble_features = torch.cat([
            compatibility_output['compatibility_scores'],
            milestone_output['milestone_probabilities'],
            milestone_output['timeline_months'],
            conflict_output['conflict_probabilities'],
            conflict_output['severity_scores'],
            conflict_output['resolution_strategies'],
            conflict_output['conflict_frequency']
        ], dim=1)
        
        # Generate final relationship success prediction
        success_probability = self.ensemble_fusion(ensemble_features)
        
        return {
            'relationship_success_probability': success_probability,
            'compatibility_scores': compatibility_output['compatibility_scores'],
            'milestone_predictions': milestone_output,
            'conflict_predictions': conflict_output,
            'cultural_sensitivity': compatibility_output['cultural_sensitivity']
        }


# Model factory functions
def create_compatibility_predictor(**kwargs) -> CompatibilityPredictor:
    """Create a compatibility prediction model with default parameters."""
    return CompatibilityPredictor(**kwargs)

def create_milestone_predictor(**kwargs) -> RelationshipMilestonePredictor:
    """Create a milestone prediction model with default parameters."""
    return RelationshipMilestonePredictor(**kwargs)

def create_conflict_predictor(**kwargs) -> ConflictPredictor:
    """Create a conflict prediction model with default parameters."""
    return ConflictPredictor(**kwargs)

def create_relationship_ensemble(
    compatibility_model: CompatibilityPredictor,
    milestone_model: RelationshipMilestonePredictor,
    conflict_model: ConflictPredictor,
    **kwargs
) -> RelationshipPredictionEnsemble:
    """Create an ensemble model combining all relationship prediction models."""
    return RelationshipPredictionEnsemble(
        compatibility_model, milestone_model, conflict_model, **kwargs
    )
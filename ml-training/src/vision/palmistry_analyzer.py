"""
HeartConnect Palmistry Computer Vision Pipeline
Phase 2: Advanced Computer Vision for Palm Reading and Analysis

State-of-the-art computer vision system for palmistry analysis including:
- Palm segmentation and landmark detection
- Palm line extraction and classification
- Mount analysis and finger characteristics
- Spiritual insight generation with cultural sensitivity
"""

import cv2
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms
from torchvision.models import efficientnet_b4, EfficientNet_B4_Weights
import pytorch_lightning as pl
from PIL import Image
import albumentations as A
from albumentations.pytorch import ToTensorV2
import mediapipe as mp
from sklearn.cluster import DBSCAN
from scipy.spatial.distance import euclidean
from scipy.interpolate import splprep, splev
import json
from typing import Dict, List, Tuple, Optional, Any
from dataclasses import dataclass, asdict
from enum import Enum


class PalmLineType(Enum):
    """Classification of major palm lines"""
    LIFE_LINE = "life_line"
    HEAD_LINE = "head_line"
    HEART_LINE = "heart_line"
    FATE_LINE = "fate_line"
    SUN_LINE = "sun_line"
    MERCURY_LINE = "mercury_line"
    MARRIAGE_LINE = "marriage_line"
    TRAVEL_LINE = "travel_line"


class PalmMount(Enum):
    """Classification of palm mounts"""
    VENUS = "venus"
    JUPITER = "jupiter"
    SATURN = "saturn"
    APOLLO = "apollo"
    MERCURY = "mercury"
    MARS_POSITIVE = "mars_positive"
    MARS_NEGATIVE = "mars_negative"
    MOON = "moon"
    NEPTUNE = "neptune"


@dataclass
class PalmLine:
    """Represents a detected palm line with characteristics"""
    line_type: PalmLineType
    coordinates: List[Tuple[int, int]]
    length: float
    depth: float
    clarity: float
    breaks: List[Tuple[int, int]]  # Break positions
    islands: List[Tuple[int, int, int]]  # Island positions and sizes
    forks: List[Tuple[int, int]]  # Fork positions
    spiritual_significance: Dict[str, float]


@dataclass
class PalmMountCharacteristics:
    """Characteristics of a palm mount"""
    mount_type: PalmMount
    prominence: float  # 0-1 scale
    firmness: float    # 0-1 scale
    size_ratio: float  # Relative to palm size
    spiritual_meaning: Dict[str, float]


@dataclass
class HandShapeAnalysis:
    """Overall hand shape characteristics"""
    hand_type: str  # Earth, Air, Fire, Water
    palm_length_ratio: float
    finger_length_ratio: float
    thumb_characteristics: Dict[str, float]
    flexibility_index: float
    spiritual_element: str


@dataclass
class PalmistryAnalysis:
    """Complete palmistry analysis results"""
    palm_lines: List[PalmLine]
    palm_mounts: List[PalmMountCharacteristics]
    hand_shape: HandShapeAnalysis
    overall_life_themes: Dict[str, float]
    relationship_insights: Dict[str, float]
    career_predictions: Dict[str, float]
    health_indicators: Dict[str, float]
    spiritual_gifts: Dict[str, float]
    cultural_context_score: float
    confidence_scores: Dict[str, float]


class PalmSegmentationNetwork(nn.Module):
    """
    Advanced palm segmentation network using EfficientNet backbone
    with attention mechanisms for precise palm region detection.
    """
    
    def __init__(self, num_classes: int = 3):  # background, palm, fingers
        super().__init__()
        
        # EfficientNet backbone
        self.backbone = efficientnet_b4(weights=EfficientNet_B4_Weights.IMAGENET1K_V1)
        self.backbone.classifier = nn.Identity()  # Remove final classifier
        
        # Feature dimensions from EfficientNet-B4
        feature_dims = [24, 32, 56, 112, 160, 272, 448]
        
        # Feature Pyramid Network for multi-scale features
        self.fpn_convs = nn.ModuleList([
            nn.Conv2d(dim, 256, 1) for dim in feature_dims[-4:]  # Use top 4 levels
        ])
        
        # Attention mechanism for palm-specific features
        self.palm_attention = nn.ModuleList([
            nn.Sequential(
                nn.Conv2d(256, 64, 1),
                nn.ReLU(),
                nn.Conv2d(64, 1, 1),
                nn.Sigmoid()
            ) for _ in range(4)
        ])
        
        # Decoder with skip connections
        self.decoder = nn.Sequential(
            nn.Conv2d(256 * 4, 512, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(512, 256, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(256, 128, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(128, num_classes, 3, padding=1)
        )
        
        # Upsampling layers
        self.upsample = nn.Upsample(scale_factor=2, mode='bilinear', align_corners=True)
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Extract multi-scale features using EfficientNet
        features = []
        x_temp = x
        
        # Forward through backbone layers
        for i, layer in enumerate(self.backbone.features):
            x_temp = layer(x_temp)
            if i in [2, 3, 5, 7]:  # Collect features at different scales
                features.append(x_temp)
        
        # Apply FPN convolutions
        fpn_features = []
        for i, (feat, conv) in enumerate(zip(features, self.fpn_convs)):
            fpn_feat = conv(feat)
            
            # Apply attention
            attention = self.palm_attention[i](fpn_feat)
            attended_feat = fpn_feat * attention
            
            fpn_features.append(attended_feat)
        
        # Resize all features to same size and concatenate
        target_size = fpn_features[0].shape[2:]
        resized_features = []
        
        for feat in fpn_features:
            if feat.shape[2:] != target_size:
                feat = F.interpolate(feat, size=target_size, mode='bilinear', align_corners=True)
            resized_features.append(feat)
        
        # Concatenate features
        combined_features = torch.cat(resized_features, dim=1)
        
        # Decode to segmentation map
        seg_map = self.decoder(combined_features)
        
        # Upsample to input resolution
        seg_map = F.interpolate(seg_map, size=x.shape[2:], mode='bilinear', align_corners=True)
        
        return seg_map


class PalmLandmarkDetector(nn.Module):
    """
    Detects key palm landmarks including fingertips, palm center,
    wrist position, and major anatomical points.
    """
    
    def __init__(self, num_landmarks: int = 21):  # MediaPipe hand landmarks
        super().__init__()
        
        # Feature extractor
        self.feature_extractor = nn.Sequential(
            nn.Conv2d(3, 64, 7, stride=2, padding=3),
            nn.ReLU(),
            nn.MaxPool2d(3, stride=2, padding=1),
            
            nn.Conv2d(64, 128, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(128, 128, 3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),
            
            nn.Conv2d(128, 256, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(256, 256, 3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),
            
            nn.Conv2d(256, 512, 3, padding=1),
            nn.ReLU(),
            nn.Conv2d(512, 512, 3, padding=1),
            nn.ReLU(),
        )
        
        # Global average pooling
        self.global_pool = nn.AdaptiveAvgPool2d(1)
        
        # Landmark prediction heads
        self.landmark_predictor = nn.Sequential(
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_landmarks * 2)  # x, y coordinates
        )
        
        # Confidence predictor
        self.confidence_predictor = nn.Sequential(
            nn.Linear(512, 128),
            nn.ReLU(),
            nn.Linear(128, num_landmarks),
            nn.Sigmoid()
        )
        
    def forward(self, x: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        # Extract features
        features = self.feature_extractor(x)
        pooled_features = self.global_pool(features).flatten(1)
        
        # Predict landmarks and confidence
        landmarks = self.landmark_predictor(pooled_features)
        landmarks = landmarks.view(-1, 21, 2)  # Reshape to (batch, landmarks, coordinates)
        
        confidence = self.confidence_predictor(pooled_features)
        
        return landmarks, confidence


class PalmLineExtractor:
    """
    Advanced palm line extraction using computer vision techniques
    combined with machine learning for line classification.
    """
    
    def __init__(self):
        self.line_templates = self._initialize_line_templates()
        
    def _initialize_line_templates(self) -> Dict[PalmLineType, np.ndarray]:
        """Initialize template patterns for different palm lines"""
        templates = {}
        
        # Life line template (curved around thumb)
        life_template = np.array([
            [0.15, 0.3], [0.12, 0.4], [0.1, 0.5], [0.12, 0.6], [0.18, 0.7], [0.25, 0.8]
        ])
        templates[PalmLineType.LIFE_LINE] = life_template
        
        # Head line template (horizontal across palm)
        head_template = np.array([
            [0.15, 0.45], [0.25, 0.44], [0.35, 0.43], [0.45, 0.42], [0.55, 0.45], [0.65, 0.48]
        ])
        templates[PalmLineType.HEAD_LINE] = head_template
        
        # Heart line template (curved above head line)
        heart_template = np.array([
            [0.15, 0.25], [0.25, 0.22], [0.35, 0.2], [0.45, 0.22], [0.55, 0.25], [0.65, 0.28]
        ])
        templates[PalmLineType.HEART_LINE] = heart_template
        
        # Fate line template (vertical through center)
        fate_template = np.array([
            [0.4, 0.8], [0.39, 0.7], [0.38, 0.6], [0.37, 0.5], [0.36, 0.4], [0.35, 0.3]
        ])
        templates[PalmLineType.FATE_LINE] = fate_template
        
        return templates
    
    def extract_lines(self, palm_image: np.ndarray, landmarks: np.ndarray) -> List[PalmLine]:
        """
        Extract palm lines from segmented palm image using advanced CV techniques
        """
        # Preprocess image for line detection
        gray = cv2.cvtColor(palm_image, cv2.COLOR_RGB2GRAY)
        
        # Apply Gaussian blur to reduce noise
        blurred = cv2.GaussianBlur(gray, (3, 3), 0)
        
        # Enhance contrast using CLAHE
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(blurred)
        
        # Extract ridge patterns using Gabor filters
        ridge_map = self._apply_gabor_filters(enhanced)
        
        # Detect line candidates using Hough transform
        lines = cv2.HoughLinesP(
            ridge_map,
            rho=1,
            theta=np.pi/180,
            threshold=50,
            minLineLength=30,
            maxLineGap=10
        )
        
        # Classify and refine detected lines
        classified_lines = []
        
        if lines is not None:
            for line in lines:
                x1, y1, x2, y2 = line[0]
                
                # Extract line characteristics
                line_coords = [(x1, y1), (x2, y2)]
                length = np.sqrt((x2 - x1)**2 + (y2 - y1)**2)
                
                # Classify line type using template matching
                line_type = self._classify_line_type(line_coords, palm_image.shape)
                
                if line_type:
                    # Analyze line characteristics
                    depth = self._calculate_line_depth(enhanced, line_coords)
                    clarity = self._calculate_line_clarity(enhanced, line_coords)
                    breaks = self._detect_line_breaks(enhanced, line_coords)
                    islands = self._detect_line_islands(enhanced, line_coords)
                    forks = self._detect_line_forks(enhanced, line_coords)
                    
                    # Generate spiritual significance
                    spiritual_sig = self._calculate_spiritual_significance(line_type, length, depth, clarity)
                    
                    palm_line = PalmLine(
                        line_type=line_type,
                        coordinates=line_coords,
                        length=length,
                        depth=depth,
                        clarity=clarity,
                        breaks=breaks,
                        islands=islands,
                        forks=forks,
                        spiritual_significance=spiritual_sig
                    )
                    
                    classified_lines.append(palm_line)
        
        return classified_lines
    
    def _apply_gabor_filters(self, image: np.ndarray) -> np.ndarray:
        """Apply Gabor filters to enhance ridge patterns"""
        result = np.zeros_like(image)
        
        # Apply filters at different orientations
        for angle in range(0, 180, 30):
            theta = angle * np.pi / 180
            kernel = cv2.getGaborKernel((21, 21), 5, theta, 10, 0.5, 0, ktype=cv2.CV_32F)
            filtered = cv2.filter2D(image, cv2.CV_8UC3, kernel)
            result = np.maximum(result, filtered)
        
        return result
    
    def _classify_line_type(self, line_coords: List[Tuple[int, int]], image_shape: Tuple) -> Optional[PalmLineType]:
        """Classify line type using template matching"""
        if len(line_coords) < 2:
            return None
            
        # Normalize coordinates to [0, 1] range
        h, w = image_shape[:2]
        normalized_coords = [(x/w, y/h) for x, y in line_coords]
        
        best_match = None
        best_score = 0
        
        for line_type, template in self.line_templates.items():
            score = self._calculate_template_match_score(normalized_coords, template)
            if score > best_score and score > 0.6:  # Minimum confidence threshold
                best_score = score
                best_match = line_type
        
        return best_match
    
    def _calculate_template_match_score(self, coords: List[Tuple[float, float]], template: np.ndarray) -> float:
        """Calculate similarity score between detected line and template"""
        if len(coords) < 2:
            return 0
        
        # Simple distance-based matching (can be improved with DTW)
        start_dist = euclidean(coords[0], template[0])
        end_dist = euclidean(coords[-1], template[-1])
        
        # Normalize distances
        max_dist = np.sqrt(2)  # Maximum possible distance in unit square
        similarity = 1 - (start_dist + end_dist) / (2 * max_dist)
        
        return max(0, similarity)
    
    def _calculate_line_depth(self, image: np.ndarray, coords: List[Tuple[int, int]]) -> float:
        """Calculate the depth/intensity of the line"""
        if len(coords) < 2:
            return 0
        
        # Sample points along the line
        x1, y1 = coords[0]
        x2, y2 = coords[-1]
        
        # Create line mask
        line_mask = np.zeros(image.shape, dtype=np.uint8)
        cv2.line(line_mask, (x1, y1), (x2, y2), 255, 3)
        
        # Calculate average intensity along the line
        line_pixels = image[line_mask > 0]
        if len(line_pixels) > 0:
            # Invert intensity (darker lines = deeper)
            depth = 1.0 - (np.mean(line_pixels) / 255.0)
            return depth
        
        return 0
    
    def _calculate_line_clarity(self, image: np.ndarray, coords: List[Tuple[int, int]]) -> float:
        """Calculate the clarity/sharpness of the line"""
        if len(coords) < 2:
            return 0
        
        x1, y1 = coords[0]
        x2, y2 = coords[-1]
        
        # Extract small region around the line
        margin = 5
        roi = image[
            max(0, min(y1, y2) - margin):min(image.shape[0], max(y1, y2) + margin),
            max(0, min(x1, x2) - margin):min(image.shape[1], max(x1, x2) + margin)
        ]
        
        if roi.size > 0:
            # Calculate variance (higher variance = clearer line)
            clarity = np.var(roi) / (255**2)  # Normalize to [0, 1]
            return min(1.0, clarity)
        
        return 0
    
    def _detect_line_breaks(self, image: np.ndarray, coords: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
        """Detect breaks in the palm line"""
        # Simplified break detection - look for intensity variations
        breaks = []
        # TODO: Implement sophisticated break detection algorithm
        return breaks
    
    def _detect_line_islands(self, image: np.ndarray, coords: List[Tuple[int, int]]) -> List[Tuple[int, int, int]]:
        """Detect islands (enclosed areas) in the palm line"""
        islands = []
        # TODO: Implement island detection using contour analysis
        return islands
    
    def _detect_line_forks(self, image: np.ndarray, coords: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
        """Detect forks/branches in the palm line"""
        forks = []
        # TODO: Implement fork detection using line intersection analysis
        return forks
    
    def _calculate_spiritual_significance(self, line_type: PalmLineType, length: float, depth: float, clarity: float) -> Dict[str, float]:
        """Calculate spiritual significance scores for the line"""
        significance = {}
        
        # Base significance values for each line type
        base_values = {
            PalmLineType.LIFE_LINE: {
                'vitality': 0.8, 'health': 0.9, 'longevity': 0.7, 'stability': 0.6
            },
            PalmLineType.HEAD_LINE: {
                'intelligence': 0.9, 'logic': 0.8, 'creativity': 0.6, 'decision_making': 0.7
            },
            PalmLineType.HEART_LINE: {
                'emotions': 0.9, 'love': 0.8, 'relationships': 0.9, 'passion': 0.7
            },
            PalmLineType.FATE_LINE: {
                'destiny': 0.9, 'career': 0.8, 'success': 0.7, 'life_path': 0.8
            }
        }
        
        if line_type in base_values:
            base = base_values[line_type]
            
            # Modify based on line characteristics
            length_factor = min(1.0, length / 100.0)  # Normalize length
            quality_factor = (depth + clarity) / 2.0
            
            for aspect, base_score in base.items():
                adjusted_score = base_score * length_factor * quality_factor
                significance[aspect] = min(1.0, adjusted_score)
        
        return significance


class PalmMountAnalyzer:
    """
    Analyzes palm mounts (raised areas) and their characteristics
    for spiritual and personality insights.
    """
    
    def __init__(self):
        self.mount_regions = self._initialize_mount_regions()
        
    def _initialize_mount_regions(self) -> Dict[PalmMount, Tuple[Tuple[float, float], Tuple[float, float]]]:
        """Initialize normalized regions for each palm mount"""
        # Regions defined as ((x_min, y_min), (x_max, y_max)) in normalized coordinates
        regions = {
            PalmMount.VENUS: ((0.05, 0.4), (0.25, 0.75)),      # Base of thumb
            PalmMount.JUPITER: ((0.15, 0.1), (0.3, 0.3)),      # Under index finger
            PalmMount.SATURN: ((0.3, 0.1), (0.45, 0.3)),       # Under middle finger
            PalmMount.APOLLO: ((0.45, 0.1), (0.6, 0.3)),       # Under ring finger
            PalmMount.MERCURY: ((0.6, 0.1), (0.75, 0.3)),      # Under pinky
            PalmMount.MARS_POSITIVE: ((0.2, 0.3), (0.35, 0.5)), # Between thumb and index
            PalmMount.MARS_NEGATIVE: ((0.65, 0.4), (0.8, 0.6)), # Edge of palm
            PalmMount.MOON: ((0.65, 0.55), (0.85, 0.8)),       # Lower edge
            PalmMount.NEPTUNE: ((0.35, 0.75), (0.55, 0.9))     # Wrist area
        }
        return regions
    
    def analyze_mounts(self, palm_image: np.ndarray, depth_map: Optional[np.ndarray] = None) -> List[PalmMountCharacteristics]:
        """
        Analyze all palm mounts and return their characteristics
        """
        if depth_map is None:
            depth_map = self._estimate_depth_map(palm_image)
        
        mount_characteristics = []
        h, w = palm_image.shape[:2]
        
        for mount_type, ((x_min, y_min), (x_max, y_max)) in self.mount_regions.items():
            # Convert normalized coordinates to pixel coordinates
            x1, y1 = int(x_min * w), int(y_min * h)
            x2, y2 = int(x_max * w), int(y_max * h)
            
            # Extract mount region
            mount_region = depth_map[y1:y2, x1:x2]
            
            if mount_region.size > 0:
                # Calculate mount characteristics
                prominence = self._calculate_prominence(mount_region)
                firmness = self._calculate_firmness(mount_region)
                size_ratio = self._calculate_size_ratio(mount_region, depth_map.shape)
                
                # Generate spiritual meanings
                spiritual_meaning = self._get_spiritual_meaning(mount_type, prominence, firmness)
                
                mount_char = PalmMountCharacteristics(
                    mount_type=mount_type,
                    prominence=prominence,
                    firmness=firmness,
                    size_ratio=size_ratio,
                    spiritual_meaning=spiritual_meaning
                )
                
                mount_characteristics.append(mount_char)
        
        return mount_characteristics
    
    def _estimate_depth_map(self, palm_image: np.ndarray) -> np.ndarray:
        """Estimate depth/height map from palm image using shading analysis"""
        gray = cv2.cvtColor(palm_image, cv2.COLOR_RGB2GRAY)
        
        # Apply Gaussian blur
        blurred = cv2.GaussianBlur(gray, (21, 21), 0)
        
        # Estimate depth using gradient magnitude
        grad_x = cv2.Sobel(blurred, cv2.CV_64F, 1, 0, ksize=3)
        grad_y = cv2.Sobel(blurred, cv2.CV_64F, 0, 1, ksize=3)
        gradient_magnitude = np.sqrt(grad_x**2 + grad_y**2)
        
        # Normalize and invert (higher gradients = raised areas)
        depth_map = 1.0 - (gradient_magnitude / gradient_magnitude.max())
        
        return depth_map
    
    def _calculate_prominence(self, mount_region: np.ndarray) -> float:
        """Calculate the prominence/height of the mount"""
        return np.mean(mount_region)
    
    def _calculate_firmness(self, mount_region: np.ndarray) -> float:
        """Calculate the firmness/consistency of the mount"""
        return 1.0 - np.std(mount_region)  # Lower variance = firmer
    
    def _calculate_size_ratio(self, mount_region: np.ndarray, full_palm_shape: Tuple[int, int]) -> float:
        """Calculate the size ratio of the mount relative to the full palm"""
        mount_area = mount_region.shape[0] * mount_region.shape[1]
        palm_area = full_palm_shape[0] * full_palm_shape[1]
        return mount_area / palm_area
    
    def _get_spiritual_meaning(self, mount_type: PalmMount, prominence: float, firmness: float) -> Dict[str, float]:
        """Generate spiritual meanings based on mount characteristics"""
        
        # Base spiritual meanings for each mount
        base_meanings = {
            PalmMount.VENUS: {
                'love_capacity': 0.8, 'sensuality': 0.7, 'artistic_ability': 0.6, 'family_bonds': 0.8
            },
            PalmMount.JUPITER: {
                'leadership': 0.9, 'ambition': 0.8, 'confidence': 0.7, 'spirituality': 0.6
            },
            PalmMount.SATURN: {
                'discipline': 0.8, 'wisdom': 0.7, 'responsibility': 0.9, 'patience': 0.8
            },
            PalmMount.APOLLO: {
                'creativity': 0.9, 'success': 0.7, 'fame_potential': 0.6, 'artistic_talent': 0.8
            },
            PalmMount.MERCURY: {
                'communication': 0.9, 'business_acumen': 0.8, 'intelligence': 0.7, 'adaptability': 0.8
            },
            PalmMount.MARS_POSITIVE: {
                'courage': 0.9, 'aggression': 0.6, 'physical_strength': 0.8, 'determination': 0.7
            },
            PalmMount.MARS_NEGATIVE: {
                'persistence': 0.8, 'resistance': 0.7, 'moral_courage': 0.8, 'self_control': 0.6
            },
            PalmMount.MOON: {
                'intuition': 0.9, 'imagination': 0.8, 'psychic_ability': 0.7, 'travel_inclination': 0.6
            },
            PalmMount.NEPTUNE: {
                'mysticism': 0.8, 'inspiration': 0.7, 'charisma': 0.6, 'spiritual_gifts': 0.9
            }
        }
        
        if mount_type in base_meanings:
            base = base_meanings[mount_type]
            
            # Adjust scores based on prominence and firmness
            prominence_factor = prominence
            firmness_factor = firmness
            overall_factor = (prominence_factor + firmness_factor) / 2.0
            
            adjusted_meanings = {}
            for aspect, base_score in base.items():
                adjusted_score = base_score * overall_factor
                adjusted_meanings[aspect] = min(1.0, adjusted_score)
            
            return adjusted_meanings
        
        return {}


class PalmistryAnalyzer:
    """
    Main palmistry analyzer that coordinates all computer vision components
    and generates comprehensive spiritual insights.
    """
    
    def __init__(self, device: str = 'cuda' if torch.cuda.is_available() else 'cpu'):
        self.device = device
        
        # Initialize models
        self.segmentation_model = PalmSegmentationNetwork()
        self.landmark_detector = PalmLandmarkDetector()
        
        # Initialize analyzers
        self.line_extractor = PalmLineExtractor()
        self.mount_analyzer = PalmMountAnalyzer()
        
        # Load pretrained weights (if available)
        # self._load_pretrained_weights()
        
        # Move models to device
        self.segmentation_model.to(device)
        self.landmark_detector.to(device)
        
        # Set to evaluation mode
        self.segmentation_model.eval()
        self.landmark_detector.eval()
        
        # Initialize MediaPipe for hand detection
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=True,
            max_num_hands=1,
            min_detection_confidence=0.5
        )
        
        # Transform for model input
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
    def analyze_palm(self, image_path: str, cultural_context: str = "universal") -> PalmistryAnalysis:
        """
        Comprehensive palmistry analysis of a palm image
        """
        # Load and preprocess image
        palm_image = cv2.imread(image_path)
        palm_image = cv2.cvtColor(palm_image, cv2.COLOR_BGR2RGB)
        
        # Segment palm region
        segmented_palm = self._segment_palm(palm_image)
        
        # Detect landmarks
        landmarks, landmark_confidence = self._detect_landmarks(palm_image)
        
        # Extract palm lines
        palm_lines = self.line_extractor.extract_lines(segmented_palm, landmarks)
        
        # Analyze palm mounts
        palm_mounts = self.mount_analyzer.analyze_mounts(segmented_palm)
        
        # Analyze hand shape
        hand_shape = self._analyze_hand_shape(palm_image, landmarks)
        
        # Generate comprehensive insights
        life_themes = self._generate_life_themes(palm_lines, palm_mounts)
        relationship_insights = self._generate_relationship_insights(palm_lines, palm_mounts)
        career_predictions = self._generate_career_predictions(palm_lines, palm_mounts)
        health_indicators = self._generate_health_indicators(palm_lines, palm_mounts)
        spiritual_gifts = self._generate_spiritual_gifts(palm_lines, palm_mounts, hand_shape)
        
        # Calculate cultural context score
        cultural_score = self._calculate_cultural_sensitivity(cultural_context)
        
        # Generate confidence scores
        confidence_scores = self._calculate_confidence_scores(
            landmark_confidence, palm_lines, palm_mounts
        )
        
        return PalmistryAnalysis(
            palm_lines=palm_lines,
            palm_mounts=palm_mounts,
            hand_shape=hand_shape,
            overall_life_themes=life_themes,
            relationship_insights=relationship_insights,
            career_predictions=career_predictions,
            health_indicators=health_indicators,
            spiritual_gifts=spiritual_gifts,
            cultural_context_score=cultural_score,
            confidence_scores=confidence_scores
        )
    
    def _segment_palm(self, image: np.ndarray) -> np.ndarray:
        """Segment palm region using the segmentation model"""
        # Convert to PIL and apply transforms
        pil_image = Image.fromarray(image)
        input_tensor = self.transform(pil_image).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            segmentation_map = self.segmentation_model(input_tensor)
            segmentation_map = torch.softmax(segmentation_map, dim=1)
            palm_mask = segmentation_map[0, 1].cpu().numpy()  # Get palm class
        
        # Resize mask to original image size
        palm_mask = cv2.resize(palm_mask, (image.shape[1], image.shape[0]))
        
        # Apply mask to original image
        segmented_palm = image.copy()
        segmented_palm[palm_mask < 0.5] = 0  # Background to black
        
        return segmented_palm
    
    def _detect_landmarks(self, image: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Detect palm landmarks using the landmark detection model"""
        # Convert to PIL and apply transforms
        pil_image = Image.fromarray(image)
        input_tensor = self.transform(pil_image).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            landmarks, confidence = self.landmark_detector(input_tensor)
            landmarks = landmarks[0].cpu().numpy()  # Remove batch dimension
            confidence = confidence[0].cpu().numpy()
        
        # Denormalize landmarks to image coordinates
        h, w = image.shape[:2]
        landmarks[:, 0] *= w
        landmarks[:, 1] *= h
        
        return landmarks, confidence
    
    def _analyze_hand_shape(self, image: np.ndarray, landmarks: np.ndarray) -> HandShapeAnalysis:
        """Analyze overall hand shape characteristics"""
        # Calculate basic ratios
        if len(landmarks) < 21:
            return HandShapeAnalysis(
                hand_type="unknown",
                palm_length_ratio=0.5,
                finger_length_ratio=0.5,
                thumb_characteristics={},
                flexibility_index=0.5,
                spiritual_element="unknown"
            )
        
        # Calculate palm dimensions
        wrist_point = landmarks[0]
        middle_finger_tip = landmarks[12]
        palm_length = euclidean(wrist_point, middle_finger_tip)
        
        # Calculate finger lengths
        finger_lengths = []
        finger_tips = [8, 12, 16, 20]  # Index, middle, ring, pinky tips
        finger_bases = [5, 9, 13, 17]   # Corresponding bases
        
        for tip_idx, base_idx in zip(finger_tips, finger_bases):
            finger_length = euclidean(landmarks[tip_idx], landmarks[base_idx])
            finger_lengths.append(finger_length)
        
        avg_finger_length = np.mean(finger_lengths)
        finger_palm_ratio = avg_finger_length / palm_length if palm_length > 0 else 0.5
        
        # Determine hand type based on ratios
        hand_type = self._classify_hand_type(palm_length, avg_finger_length)
        
        # Analyze thumb characteristics
        thumb_characteristics = self._analyze_thumb(landmarks)
        
        # Estimate flexibility (simplified)
        flexibility_index = self._estimate_flexibility(landmarks)
        
        # Determine spiritual element
        spiritual_element = self._determine_spiritual_element(hand_type, finger_palm_ratio)
        
        return HandShapeAnalysis(
            hand_type=hand_type,
            palm_length_ratio=palm_length / (palm_length + avg_finger_length) if (palm_length + avg_finger_length) > 0 else 0.5,
            finger_length_ratio=finger_palm_ratio,
            thumb_characteristics=thumb_characteristics,
            flexibility_index=flexibility_index,
            spiritual_element=spiritual_element
        )
    
    def _classify_hand_type(self, palm_length: float, finger_length: float) -> str:
        """Classify hand type based on palmistry traditions"""
        if palm_length == 0:
            return "unknown"
            
        ratio = finger_length / palm_length
        
        if ratio < 0.75:
            return "Earth"  # Short fingers, long palm
        elif ratio > 1.25:
            return "Air"    # Long fingers, short palm
        elif palm_length > finger_length:
            return "Water"  # Long palm, medium fingers
        else:
            return "Fire"   # Medium palm, medium fingers
    
    def _analyze_thumb(self, landmarks: np.ndarray) -> Dict[str, float]:
        """Analyze thumb characteristics for personality insights"""
        if len(landmarks) < 21:
            return {}
        
        # Thumb landmarks: 1 (CMC), 2 (MCP), 3 (IP), 4 (tip)
        thumb_tip = landmarks[4]
        thumb_ip = landmarks[3]
        thumb_mcp = landmarks[2]
        thumb_cmc = landmarks[1]
        
        # Calculate thumb length
        thumb_length = (
            euclidean(thumb_tip, thumb_ip) +
            euclidean(thumb_ip, thumb_mcp) +
            euclidean(thumb_mcp, thumb_cmc)
        )
        
        # Calculate thumb flexibility (angle)
        thumb_angle = self._calculate_angle(thumb_cmc, thumb_mcp, thumb_tip)
        
        return {
            'length': min(1.0, thumb_length / 100.0),  # Normalize
            'flexibility': min(1.0, thumb_angle / 180.0),
            'willpower': min(1.0, thumb_length / 80.0),
            'logic': min(1.0, (thumb_angle + thumb_length) / 200.0)
        }
    
    def _calculate_angle(self, p1: np.ndarray, p2: np.ndarray, p3: np.ndarray) -> float:
        """Calculate angle between three points"""
        v1 = p1 - p2
        v2 = p3 - p2
        
        cos_angle = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        angle = np.arccos(cos_angle) * 180.0 / np.pi
        
        return angle
    
    def _estimate_flexibility(self, landmarks: np.ndarray) -> float:
        """Estimate hand flexibility from landmark positions"""
        # Simplified flexibility estimation based on finger spread
        if len(landmarks) < 21:
            return 0.5
        
        # Calculate spread between fingers
        finger_tips = [8, 12, 16, 20]
        spreads = []
        
        for i in range(len(finger_tips) - 1):
            spread = euclidean(landmarks[finger_tips[i]], landmarks[finger_tips[i + 1]])
            spreads.append(spread)
        
        avg_spread = np.mean(spreads)
        flexibility = min(1.0, avg_spread / 50.0)  # Normalize
        
        return flexibility
    
    def _determine_spiritual_element(self, hand_type: str, finger_ratio: float) -> str:
        """Determine spiritual element based on hand characteristics"""
        element_map = {
            "Earth": "earth",
            "Air": "air", 
            "Fire": "fire",
            "Water": "water"
        }
        return element_map.get(hand_type, "balanced")
    
    def _generate_life_themes(self, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics]) -> Dict[str, float]:
        """Generate overall life themes from palm analysis"""
        themes = {
            'spirituality': 0.5,
            'material_success': 0.5,
            'relationships': 0.5,
            'creativity': 0.5,
            'health_longevity': 0.5,
            'travel_adventure': 0.5,
            'family_bonds': 0.5,
            'personal_growth': 0.5
        }
        
        # Influence from palm lines
        for line in palm_lines:
            for aspect, score in line.spiritual_significance.items():
                if aspect in themes:
                    themes[aspect] = min(1.0, themes[aspect] + score * 0.3)
        
        # Influence from palm mounts
        for mount in palm_mounts:
            for aspect, score in mount.spiritual_meaning.items():
                if aspect.replace('_', '_') in themes:
                    themes[aspect.replace('_', '_')] = min(1.0, themes[aspect.replace('_', '_')] + score * 0.2)
        
        return themes
    
    def _generate_relationship_insights(self, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics]) -> Dict[str, float]:
        """Generate relationship-specific insights"""
        insights = {
            'love_compatibility': 0.5,
            'emotional_expression': 0.5,
            'commitment_tendency': 0.5,
            'jealousy_potential': 0.5,
            'passion_level': 0.5,
            'marriage_happiness': 0.5,
            'relationship_challenges': 0.5,
            'partnership_success': 0.5
        }
        
        # Heart line influences
        heart_lines = [line for line in palm_lines if line.line_type == PalmLineType.HEART_LINE]
        for heart_line in heart_lines:
            insights['love_compatibility'] = min(1.0, heart_line.clarity * 0.8)
            insights['emotional_expression'] = min(1.0, heart_line.depth * 0.9)
            insights['passion_level'] = min(1.0, heart_line.length / 100.0)
        
        # Venus mount influences
        venus_mounts = [mount for mount in palm_mounts if mount.mount_type == PalmMount.VENUS]
        for venus_mount in venus_mounts:
            insights['love_compatibility'] += venus_mount.prominence * 0.3
            insights['passion_level'] += venus_mount.firmness * 0.4
        
        return insights
    
    def _generate_career_predictions(self, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics]) -> Dict[str, float]:
        """Generate career and success predictions"""
        predictions = {
            'leadership_potential': 0.5,
            'business_success': 0.5,
            'creative_career': 0.5,
            'public_recognition': 0.5,
            'financial_abundance': 0.5,
            'career_stability': 0.5,
            'entrepreneurship': 0.5,
            'professional_growth': 0.5
        }
        
        # Fate line influences
        fate_lines = [line for line in palm_lines if line.line_type == PalmLineType.FATE_LINE]
        for fate_line in fate_lines:
            predictions['career_stability'] = min(1.0, fate_line.clarity * 0.9)
            predictions['professional_growth'] = min(1.0, fate_line.length / 100.0)
        
        # Jupiter mount influences (leadership)
        jupiter_mounts = [mount for mount in palm_mounts if mount.mount_type == PalmMount.JUPITER]
        for jupiter_mount in jupiter_mounts:
            predictions['leadership_potential'] += jupiter_mount.prominence * 0.4
            predictions['public_recognition'] += jupiter_mount.firmness * 0.3
        
        return predictions
    
    def _generate_health_indicators(self, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics]) -> Dict[str, float]:
        """Generate health-related indicators"""
        indicators = {
            'physical_vitality': 0.5,
            'mental_health': 0.5,
            'longevity_potential': 0.5,
            'stress_resilience': 0.5,
            'immune_strength': 0.5,
            'energy_levels': 0.5,
            'health_awareness': 0.5,
            'recovery_ability': 0.5
        }
        
        # Life line influences
        life_lines = [line for line in palm_lines if line.line_type == PalmLineType.LIFE_LINE]
        for life_line in life_lines:
            indicators['physical_vitality'] = min(1.0, life_line.depth * 0.9)
            indicators['longevity_potential'] = min(1.0, life_line.length / 100.0)
            indicators['energy_levels'] = min(1.0, life_line.clarity * 0.8)
        
        return indicators
    
    def _generate_spiritual_gifts(self, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics], hand_shape: HandShapeAnalysis) -> Dict[str, float]:
        """Generate spiritual gifts and abilities"""
        gifts = {
            'intuitive_abilities': 0.5,
            'psychic_sensitivity': 0.5,
            'healing_powers': 0.5,
            'spiritual_wisdom': 0.5,
            'mystical_experiences': 0.5,
            'divine_connection': 0.5,
            'energy_sensitivity': 0.5,
            'spiritual_teaching': 0.5
        }
        
        # Moon mount influences (intuition)
        moon_mounts = [mount for mount in palm_mounts if mount.mount_type == PalmMount.MOON]
        for moon_mount in moon_mounts:
            gifts['intuitive_abilities'] += moon_mount.prominence * 0.4
            gifts['psychic_sensitivity'] += moon_mount.firmness * 0.3
        
        # Neptune mount influences (mysticism)
        neptune_mounts = [mount for mount in palm_mounts if mount.mount_type == PalmMount.NEPTUNE]
        for neptune_mount in neptune_mounts:
            gifts['mystical_experiences'] += neptune_mount.prominence * 0.5
            gifts['divine_connection'] += neptune_mount.firmness * 0.4
        
        return gifts
    
    def _calculate_cultural_sensitivity(self, cultural_context: str) -> float:
        """Calculate cultural sensitivity score"""
        # Implement cultural context validation
        known_contexts = ["universal", "indian", "chinese", "western", "arabic", "jewish"]
        
        if cultural_context.lower() in known_contexts:
            return 1.0
        else:
            return 0.7  # Default for unknown contexts
    
    def _calculate_confidence_scores(self, landmark_confidence: np.ndarray, palm_lines: List[PalmLine], palm_mounts: List[PalmMountCharacteristics]) -> Dict[str, float]:
        """Calculate confidence scores for different aspects of the analysis"""
        scores = {
            'overall_analysis': 0.0,
            'line_detection': 0.0,
            'mount_analysis': 0.0,
            'landmark_detection': 0.0,
            'spiritual_insights': 0.0
        }
        
        # Landmark detection confidence
        scores['landmark_detection'] = np.mean(landmark_confidence)
        
        # Line detection confidence
        if palm_lines:
            line_confidences = [line.clarity * line.depth for line in palm_lines]
            scores['line_detection'] = np.mean(line_confidences)
        else:
            scores['line_detection'] = 0.3
        
        # Mount analysis confidence
        if palm_mounts:
            mount_confidences = [mount.prominence * mount.firmness for mount in palm_mounts]
            scores['mount_analysis'] = np.mean(mount_confidences)
        else:
            scores['mount_analysis'] = 0.3
        
        # Spiritual insights confidence (based on data quality)
        scores['spiritual_insights'] = (scores['line_detection'] + scores['mount_analysis']) / 2.0
        
        # Overall analysis confidence
        scores['overall_analysis'] = (
            scores['landmark_detection'] * 0.3 +
            scores['line_detection'] * 0.3 +
            scores['mount_analysis'] * 0.2 +
            scores['spiritual_insights'] * 0.2
        )
        
        return scores


def create_palmistry_analyzer(**kwargs) -> PalmistryAnalyzer:
    """Factory function to create a palmistry analyzer"""
    return PalmistryAnalyzer(**kwargs)


# Example usage function
def analyze_palm_image(image_path: str, cultural_context: str = "universal") -> Dict[str, Any]:
    """
    Convenience function to analyze a palm image and return results as dictionary
    """
    analyzer = create_palmistry_analyzer()
    analysis = analyzer.analyze_palm(image_path, cultural_context)
    
    # Convert to dictionary for JSON serialization
    return asdict(analysis)
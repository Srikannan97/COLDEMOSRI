"""
Tests for HeartConnect ML API
"""

import pytest
import httpx
import asyncio
from fastapi.testclient import TestClient

# Import the FastAPI app
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from main import app

# Create test client
client = TestClient(app)


class TestHealthEndpoints:
    """Test health and status endpoints"""
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "healthy"
        assert "timestamp" in data
        assert "models_loaded" in data
        assert "device" in data
    
    def test_model_status(self):
        """Test model status endpoint"""
        response = client.get("/models/status")
        assert response.status_code == 200
        
        data = response.json()
        assert "loaded_models" in data
        assert "model_count" in data
        assert "device" in data


class TestAnalysisEndpoints:
    """Test analysis endpoints"""
    
    def test_palmistry_analysis(self):
        """Test palmistry analysis endpoint"""
        request_data = {
            "photo_url": "https://example.com/palm.jpg",
            "context": {"age": 25, "gender": "female"},
            "cultural_context": "universal"
        }
        
        response = client.post("/analyze/palmistry", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "analysis_results" in data
        assert "confidence_scores" in data
        assert "processing_time_ms" in data
        
        # Check analysis results structure
        analysis = data["analysis_results"]
        assert "palm_lines" in analysis
        assert "palm_mounts" in analysis
        assert "spiritual_insights" in analysis
    
    def test_astrology_analysis(self):
        """Test astrology analysis endpoint"""
        request_data = {
            "birth_date": "1990-01-15",
            "birth_time": "14:30",
            "birth_location": {"city": "New York", "country": "USA"},
            "cultural_context": "western"
        }
        
        response = client.post("/analyze/astrology", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "analysis_results" in data
        assert "confidence_scores" in data
        
        # Check analysis results structure
        analysis = data["analysis_results"]
        assert "planetary_influences" in analysis
        assert "house_meanings" in analysis
        assert "spiritual_themes" in analysis
    
    def test_numerology_analysis(self):
        """Test numerology analysis endpoint"""
        request_data = {
            "full_name": "John Smith",
            "birth_date": "1990-01-15",
            "cultural_context": "western"
        }
        
        response = client.post("/analyze/numerology", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "analysis_results" in data
        assert "confidence_scores" in data
        
        # Check analysis results structure
        analysis = data["analysis_results"]
        assert "life_path_number" in analysis
        assert "destiny_number" in analysis
        assert "spiritual_significance" in analysis
    
    def test_handwriting_analysis(self):
        """Test handwriting analysis endpoint"""
        request_data = {
            "sample_url": "https://example.com/handwriting.jpg",
            "context": {"language": "english"},
            "cultural_context": "universal"
        }
        
        response = client.post("/analyze/handwriting", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "analysis_results" in data
        assert "confidence_scores" in data
        
        # Check analysis results structure
        analysis = data["analysis_results"]
        assert "personality_traits" in analysis
        assert "emotional_patterns" in analysis
        assert "spiritual_openness" in analysis


class TestPredictionEndpoints:
    """Test ML prediction endpoints"""
    
    def test_personal_prediction(self):
        """Test personal prediction endpoint"""
        request_data = {
            "palmistry_features": [0.5] * 128,
            "astrology_features": [0.6] * 96,
            "numerology_features": [0.7] * 64,
            "handwriting_features": [0.5] * 80,
            "psychological_features": [0.6] * 76,
            "cultural_context": "universal"
        }
        
        response = client.post("/predict/personal", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "predictions" in data
        assert "confidence" in data
        assert "model_version" in data
        assert "processing_time_ms" in data
        
        # Check prediction structure
        predictions = data["predictions"]
        expected_keys = [
            "career_growth", "health_vitality", "spiritual_development",
            "life_purpose_clarity", "leadership_potential", "emotional_balance"
        ]
        
        for key in expected_keys:
            if key in predictions:
                assert 0 <= predictions[key] <= 1, f"{key} should be between 0 and 1"
    
    def test_relationship_prediction(self):
        """Test relationship prediction endpoint"""
        request_data = {
            "partner1_features": {
                "palmistry_features": [0.5] * 128,
                "astrology_features": [0.6] * 96,
                "numerology_features": [0.7] * 64,
                "psychological_features": [0.6] * 76
            },
            "partner2_features": {
                "palmistry_features": [0.6] * 128,
                "astrology_features": [0.5] * 96,
                "numerology_features": [0.6] * 64,
                "psychological_features": [0.7] * 76
            },
            "relationship_data": {
                "duration_months": 12,
                "relationship_stage": "committed"
            },
            "cultural_context": "universal"
        }
        
        response = client.post("/predict/relationship", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "predictions" in data
        assert "confidence" in data
        assert "model_version" in data
        
        # Check prediction structure
        predictions = data["predictions"]
        expected_keys = [
            "love_compatibility", "communication_harmony", 
            "emotional_intimacy", "long_term_potential"
        ]
        
        for key in expected_keys:
            if key in predictions:
                assert 0 <= predictions[key] <= 1, f"{key} should be between 0 and 1"
    
    def test_spiritual_fusion_prediction(self):
        """Test spiritual fusion prediction endpoint"""
        request_data = {
            "palmistry_features": [0.5] * 128,
            "astrology_features": [0.6] * 96,
            "numerology_features": [0.7] * 64,
            "handwriting_features": [0.5] * 80,
            "psychological_features": [0.6] * 76,
            "cultural_context": "universal"
        }
        
        response = client.post("/predict/spiritual-fusion", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "predictions" in data
        assert "confidence" in data
        assert "model_version" in data
        
        # Check prediction structure
        predictions = data["predictions"]
        expected_keys = [
            "psychic_sensitivity", "spiritual_gifts", "divine_connection",
            "karmic_lessons", "soul_purpose"
        ]
        
        for key in expected_keys:
            if key in predictions:
                assert 0 <= predictions[key] <= 1, f"{key} should be between 0 and 1"


class TestValidation:
    """Test input validation"""
    
    def test_invalid_palmistry_request(self):
        """Test invalid palmistry request"""
        request_data = {
            "photo_url": "",  # Invalid empty URL
            "cultural_context": "invalid_context"
        }
        
        response = client.post("/analyze/palmistry", json=request_data)
        # Should handle gracefully and return some result or appropriate error
        assert response.status_code in [200, 422, 400]
    
    def test_missing_required_fields(self):
        """Test missing required fields"""
        response = client.post("/analyze/palmistry", json={})
        assert response.status_code == 422
    
    def test_invalid_feature_dimensions(self):
        """Test invalid feature dimensions"""
        request_data = {
            "palmistry_features": [0.5] * 64,  # Wrong dimension (should be 128)
            "cultural_context": "universal"
        }
        
        response = client.post("/predict/personal", json=request_data)
        # Should handle gracefully
        assert response.status_code in [200, 422, 400]


class TestPerformance:
    """Test API performance"""
    
    def test_response_time(self):
        """Test that responses are reasonably fast"""
        import time
        
        start_time = time.time()
        response = client.get("/health")
        end_time = time.time()
        
        assert response.status_code == 200
        assert (end_time - start_time) < 1.0  # Should respond within 1 second
    
    def test_concurrent_requests(self):
        """Test handling of concurrent requests"""
        import threading
        import time
        
        results = []
        
        def make_request():
            response = client.get("/health")
            results.append(response.status_code)
        
        # Make 5 concurrent requests
        threads = []
        for _ in range(5):
            thread = threading.Thread(target=make_request)
            threads.append(thread)
            thread.start()
        
        for thread in threads:
            thread.join()
        
        # All requests should succeed
        assert all(status == 200 for status in results)
        assert len(results) == 5


if __name__ == "__main__":
    # Run tests
    pytest.main([__file__, "-v"])
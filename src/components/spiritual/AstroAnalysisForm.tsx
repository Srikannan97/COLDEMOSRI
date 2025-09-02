import React, { useState, useCallback } from 'react';
import { User, Calendar, Clock, MapPin, Stars, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { astroAnalysisService } from '../../services/astroAnalysis';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';

interface FormData {
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  timezone: string;
}

interface FormErrors {
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
}

export const AstroAnalysisForm: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    birthDate: '',
    birthTime: '',
    birthPlace: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'error'>('idle');

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.birthDate) {
      newErrors.birthDate = 'Birth date is required';
    } else {
      const birthDate = new Date(formData.birthDate);
      const today = new Date();
      if (birthDate > today) {
        newErrors.birthDate = 'Birth date cannot be in the future';
      }
      if (birthDate < new Date('1900-01-01')) {
        newErrors.birthDate = 'Birth date must be after 1900';
      }
    }

    if (!formData.birthTime) {
      newErrors.birthTime = 'Birth time is required for accurate analysis';
    }

    if (!formData.birthPlace.trim()) {
      newErrors.birthPlace = 'Birth place is required';
    } else if (formData.birthPlace.trim().length < 2) {
      newErrors.birthPlace = 'Birth place must be at least 2 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleInputChange = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please log in to submit astrology analysis');
      return;
    }

    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    setStatus('submitting');

    try {
      const result = await astroAnalysisService.submitForAnalysis({
        userId: user.id,
        birthDate: formData.birthDate,
        birthTime: formData.birthTime,
        birthPlace: formData.birthPlace,
        timezone: formData.timezone
      });

      setAnalysisId(result.analysisId);
      setStatus('processing');
      
      toast.success('Astrology analysis submitted! Processing in background...');
      
      // Poll for status updates
      const pollInterval = setInterval(async () => {
        try {
          const statusResult = await astroAnalysisService.getAnalysisStatus(result.analysisId);
          
          if (statusResult.status === 'completed') {
            setStatus('completed');
            toast.success('Astrology analysis completed!');
            clearInterval(pollInterval);
          } else if (statusResult.status === 'failed') {
            setStatus('error');
            toast.error('Analysis failed. Please try again.');
            clearInterval(pollInterval);
          }
        } catch (error) {
          console.error('Error polling status:', error);
        }
      }, 5000);

      // Clear polling after 5 minutes max
      setTimeout(() => clearInterval(pollInterval), 300000);

    } catch (error) {
      console.error('Error submitting analysis:', error);
      setStatus('error');
      toast.error('Failed to submit analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      birthDate: '',
      birthTime: '',
      birthPlace: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    });
    setErrors({});
    setStatus('idle');
    setAnalysisId(null);
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'submitting':
      case 'processing':
        return <Loader className="h-5 w-5 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Stars className="h-5 w-5 text-purple-500" />;
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'submitting':
        return 'Submitting your birth details...';
      case 'processing':
        return 'AI is analyzing your astrological chart...';
      case 'completed':
        return 'Analysis complete! Check your dashboard for results.';
      case 'error':
        return 'Analysis failed. Please try again.';
      default:
        return 'Enter your birth details for comprehensive astrological analysis';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-8 text-white">
          <div className="flex items-center space-x-3">
            {getStatusIcon()}
            <div>
              <h1 className="text-2xl font-bold">Astrological Analysis</h1>
              <p className="text-purple-100 mt-1">{getStatusMessage()}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-6">
          {status !== 'completed' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Birth Date */}
              <div>
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="h-4 w-4" />
                  <span>Birth Date</span>
                </label>
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  min="1900-01-01"
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${
                    errors.birthDate 
                      ? 'border-red-300 focus:border-red-500' 
                      : 'border-gray-300 focus:border-purple-500'
                  } focus:outline-none`}
                  disabled={isLoading}
                />
                {errors.birthDate && (
                  <p className="text-red-500 text-sm mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.birthDate}</span>
                  </p>
                )}
              </div>

              {/* Birth Time */}
              <div>
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                  <Clock className="h-4 w-4" />
                  <span>Birth Time</span>
                </label>
                <input
                  type="time"
                  value={formData.birthTime}
                  onChange={(e) => handleInputChange('birthTime', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${
                    errors.birthTime 
                      ? 'border-red-300 focus:border-red-500' 
                      : 'border-gray-300 focus:border-purple-500'
                  } focus:outline-none`}
                  disabled={isLoading}
                />
                {errors.birthTime && (
                  <p className="text-red-500 text-sm mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.birthTime}</span>
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Exact time is crucial for accurate astrological calculations
                </p>
              </div>

              {/* Birth Place */}
              <div>
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="h-4 w-4" />
                  <span>Birth Place</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., New York, NY, USA"
                  value={formData.birthPlace}
                  onChange={(e) => handleInputChange('birthPlace', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors ${
                    errors.birthPlace 
                      ? 'border-red-300 focus:border-red-500' 
                      : 'border-gray-300 focus:border-purple-500'
                  } focus:outline-none`}
                  disabled={isLoading}
                />
                {errors.birthPlace && (
                  <p className="text-red-500 text-sm mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.birthPlace}</span>
                  </p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  City, state/province, and country for accurate coordinates
                </p>
              </div>

              {/* Timezone (auto-detected) */}
              <div>
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                  <Clock className="h-4 w-4" />
                  <span>Current Timezone (auto-detected)</span>
                </label>
                <input
                  type="text"
                  value={formData.timezone}
                  onChange={(e) => handleInputChange('timezone', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 bg-gray-50 text-gray-600"
                  disabled
                />
              </div>

              {/* Submit Button */}
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={isLoading || status === 'processing'}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Stars className="h-4 w-4" />
                      <span>Start Analysis</span>
                    </>
                  )}
                </button>
                
                {status !== 'idle' && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* Success State */
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Analysis Complete!</h2>
              <p className="text-gray-600 mb-6">
                Your astrological analysis has been completed and is available in your dashboard.
              </p>
              <div className="flex space-x-4 justify-center">
                <button
                  onClick={() => window.location.href = '/dashboard'}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200"
                >
                  View Results
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                >
                  New Analysis
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Status Card */}
      {analysisId && status === 'processing' && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Loader className="h-5 w-5 animate-spin text-blue-500" />
            <div>
              <h3 className="text-blue-900 font-medium">Analysis in Progress</h3>
              <p className="text-blue-700 text-sm">
                Analysis ID: {analysisId}
              </p>
              <p className="text-blue-600 text-xs mt-1">
                This process typically takes 2-5 minutes. You can safely close this page.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
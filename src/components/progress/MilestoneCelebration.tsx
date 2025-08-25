// =====================================================
// Milestone Celebration Component
// Phase 4 Implementation
// =====================================================

import React, { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Award,
  Share2,
  Heart,
  Calendar,
  Camera,
  MessageCircle,
  Gift,
  Sparkles,
  CheckCircle,
  Clock,
  Users,
  Star
} from 'lucide-react';
import { ProgressAnalyticsEngine } from '../../lib/progress/analytics-engine';
import {
  RelationshipMilestone,
  MilestoneCreationResponse
} from '../../lib/progress/types';

interface MilestoneCelebrationProps {
  milestone: RelationshipMilestone;
  coupleId: string;
  userId: string;
  onClose?: () => void;
  onShare?: (milestone: RelationshipMilestone) => void;
}

export const MilestoneCelebration: React.FC<MilestoneCelebrationProps> = ({
  milestone,
  coupleId,
  userId,
  onClose,
  onShare
}) => {
  const [acknowledgmentSent, setAcknowledgmentSent] = useState(false);
  const [celebrationSuggestions, setCelebrationSuggestions] = useState<string[]>([]);
  const [personalizedMessage, setPersonalizedMessage] = useState<string>('');
  const [showCelebrationOptions, setShowCelebrationOptions] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);

  const analyticsEngine = new ProgressAnalyticsEngine();

  useEffect(() => {
    loadCelebrationData();
  }, [milestone.id]);

  const loadCelebrationData = async () => {
    try {
      // Generate celebration suggestions if not already available
      if (milestone.celebration_suggestions.length === 0) {
        const response = await analyticsEngine.createMilestone({
          ...milestone,
          celebration_status: 'pending'
        });

        if (response) {
          setCelebrationSuggestions(response.celebration_suggestions);
          setPersonalizedMessage(response.personalized_message);
        }
      } else {
        setCelebrationSuggestions(milestone.celebration_suggestions);
        setPersonalizedMessage(milestone.personalized_message || '');
      }
    } catch (error) {
      console.error('Error loading celebration data:', error);
    }
  };

  const handleAcknowledgment = async () => {
    try {
      // Update milestone acknowledgment
      // This would typically call an API to update the milestone
      setAcknowledgmentSent(true);
      
      // Show celebration animation or feedback
      setTimeout(() => {
        setShowCelebrationOptions(true);
      }, 1000);
    } catch (error) {
      console.error('Error sending acknowledgment:', error);
    }
  };

  const handleSuggestionSelect = (suggestion: string) => {
    if (selectedSuggestions.includes(suggestion)) {
      setSelectedSuggestions(prev => prev.filter(s => s !== suggestion));
    } else {
      setSelectedSuggestions(prev => [...prev, suggestion]);
    }
  };

  const getSignificanceIcon = (level: string) => {
    switch (level) {
      case 'transformational':
        return <Sparkles className="w-8 h-8 text-purple-600" />;
      case 'major':
        return <Award className="w-8 h-8 text-blue-600" />;
      case 'moderate':
        return <Star className="w-8 h-8 text-green-600" />;
      default:
        return <CheckCircle className="w-8 h-8 text-yellow-600" />;
    }
  };

  const getSignificanceColor = (level: string) => {
    switch (level) {
      case 'transformational':
        return 'from-purple-400 to-pink-400';
      case 'major':
        return 'from-blue-400 to-purple-400';
      case 'moderate':
        return 'from-green-400 to-blue-400';
      default:
        return 'from-yellow-400 to-orange-400';
    }
  };

  const getSignificanceText = (level: string) => {
    switch (level) {
      case 'transformational':
        return 'This is a life-changing achievement! 🎊';
      case 'major':
        return 'What an incredible milestone! 🎉';
      case 'moderate':
        return 'Great progress worth celebrating! 🎈';
      default:
        return 'Every step forward matters! ⭐';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br ${getSignificanceColor(milestone.significance_level)}`}>
        {/* Header with celebration animation */}
        <div className="text-center p-8 text-white">
          <div className="mb-4 animate-bounce">
            {getSignificanceIcon(milestone.significance_level)}
          </div>
          <h1 className="text-3xl font-bold mb-2">Congratulations! 🎉</h1>
          <p className="text-lg opacity-90">
            {getSignificanceText(milestone.significance_level)}
          </p>
        </div>

        {/* Milestone Details */}
        <Card className="mx-6 mb-6 p-6 bg-white shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {milestone.milestone_title}
            </h2>
            {milestone.milestone_description && (
              <p className="text-gray-600 text-lg">
                {milestone.milestone_description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center space-x-6 mb-6">
            <div className="text-center">
              <div className="text-sm text-gray-500">Category</div>
              <Badge variant="outline" className="mt-1">
                {milestone.milestone_category.replace(/_/g, ' ')}
              </Badge>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500">Significance</div>
              <Badge className={`mt-1 ${
                milestone.significance_level === 'transformational' ? 'bg-purple-100 text-purple-800' :
                milestone.significance_level === 'major' ? 'bg-blue-100 text-blue-800' :
                milestone.significance_level === 'moderate' ? 'bg-green-100 text-green-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {milestone.significance_level}
              </Badge>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500">Achieved</div>
              <div className="font-medium text-gray-900 mt-1">
                {new Date(milestone.achievement_date).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Personalized Message */}
          {personalizedMessage && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg mb-6">
              <div className="flex items-start space-x-3">
                <Heart className="w-5 h-5 text-pink-600 mt-1 flex-shrink-0" />
                <p className="text-gray-700 italic">{personalizedMessage}</p>
              </div>
            </div>
          )}

          {/* Acknowledgment Section */}
          {!acknowledgmentSent ? (
            <div className="text-center mb-6">
              <Button
                onClick={handleAcknowledgment}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 text-lg"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Acknowledge This Achievement
              </Button>
            </div>
          ) : (
            <div className="text-center mb-6">
              <div className="inline-flex items-center px-6 py-3 bg-green-100 text-green-800 rounded-full">
                <CheckCircle className="w-5 h-5 mr-2" />
                Achievement Acknowledged!
              </div>
            </div>
          )}

          {/* Partner Acknowledgment Status */}
          <div className="flex items-center justify-center space-x-6 mb-6">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                milestone.partner_a_acknowledged ? 'bg-green-500' : 'bg-gray-300'
              }`}></div>
              <span className="text-sm text-gray-600">Partner A</span>
              {milestone.partner_a_acknowledged && (
                <CheckCircle className="w-4 h-4 text-green-600" />
              )}
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                milestone.partner_b_acknowledged ? 'bg-green-500' : 'bg-gray-300'
              }`}></div>
              <span className="text-sm text-gray-600">Partner B</span>
              {milestone.partner_b_acknowledged && (
                <CheckCircle className="w-4 h-4 text-green-600" />
              )}
            </div>
          </div>

          {/* Celebration Suggestions */}
          {showCelebrationOptions && celebrationSuggestions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Gift className="w-5 h-5 mr-2 text-purple-600" />
                Celebration Ideas
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {celebrationSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    onClick={() => handleSuggestionSelect(suggestion)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedSuggestions.includes(suggestion)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 ${
                        selectedSuggestions.includes(suggestion)
                          ? 'border-purple-500 bg-purple-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedSuggestions.includes(suggestion) && (
                          <CheckCircle className="w-full h-full text-white" />
                        )}
                      </div>
                      <p className="text-gray-700">{suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>

              {selectedSuggestions.length > 0 && (
                <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-700 mb-2">
                    You've selected {selectedSuggestions.length} celebration idea{selectedSuggestions.length > 1 ? 's' : ''}!
                  </p>
                  <Button
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={() => {
                      // Handle planning celebration
                      console.log('Planning celebration with:', selectedSuggestions);
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Plan Celebration
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              variant="outline"
              onClick={() => onShare?.(milestone)}
              className="flex items-center"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Achievement
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                // Open camera or photo selector
                console.log('Take celebration photo');
              }}
              className="flex items-center"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                // Open reflection journal
                console.log('Write reflection');
              }}
              className="flex items-center"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Write Reflection
            </Button>

            {onClose && (
              <Button
                onClick={onClose}
                className="bg-gray-600 hover:bg-gray-700 text-white"
              >
                Close
              </Button>
            )}
          </div>
        </Card>
      </Card>
    </div>
  );
};

// Milestone Sharing Component
interface MilestoneShareProps {
  milestone: RelationshipMilestone;
  onClose: () => void;
}

export const MilestoneShare: React.FC<MilestoneShareProps> = ({
  milestone,
  onClose
}) => {
  const [shareLevel, setShareLevel] = useState<'private' | 'coach_only' | 'community' | 'public'>('private');
  const [shareMessage, setShareMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    setIsSharing(true);
    try {
      // Handle sharing logic
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulated API call
      onClose();
    } catch (error) {
      console.error('Error sharing milestone:', error);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Share Your Achievement</h2>
          <Button variant="ghost" onClick={onClose}>×</Button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sharing Level
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'private', label: 'Keep Private', icon: <Users className="w-4 h-4" /> },
                { value: 'coach_only', label: 'Coach Only', icon: <Heart className="w-4 h-4" /> },
                { value: 'community', label: 'Community', icon: <Users className="w-4 h-4" /> },
                { value: 'public', label: 'Public', icon: <Share2 className="w-4 h-4" /> }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setShareLevel(option.value as any)}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    shareLevel === option.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-center mb-1">
                    {option.icon}
                  </div>
                  <div className="text-sm font-medium">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share Message (Optional)
            </label>
            <textarea
              value={shareMessage}
              onChange={(e) => setShareMessage(e.target.value)}
              placeholder="Add a personal message about your achievement..."
              className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={onClose} disabled={isSharing}>
              Cancel
            </Button>
            <Button 
              onClick={handleShare} 
              disabled={isSharing}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isSharing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Achievement
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
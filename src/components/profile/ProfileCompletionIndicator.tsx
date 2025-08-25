import React from 'react';
import {
  CheckCircle,
  Circle,
  AlertCircle,
  Target,
  TrendingUp,
  Star,
  User,
  Heart,
  Shield,
  History,
  Camera,
  FileText,
  Users,
  Settings
} from 'lucide-react';

interface ProfileCompletionIndicatorProps {
  score: number;
  profileData?: any;
  className?: string;
  showDetails?: boolean;
  onSectionClick?: (section: string) => void;
}

interface CompletionSection {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  weight: number;
  completed: boolean;
  description: string;
  requiredFields?: string[];
  recommendations?: string[];
}

const ProfileCompletionIndicator: React.FC<ProfileCompletionIndicatorProps> = ({
  score,
  profileData,
  className = '',
  showDetails = false,
  onSectionClick
}) => {
  // Calculate completion sections based on profile data
  const calculateCompletionSections = (): CompletionSection[] => {
    const sections: CompletionSection[] = [
      {
        id: 'basic_info',
        label: 'Basic Information',
        icon: User,
        weight: 25,
        completed: !!(
          profileData?.first_name &&
          profileData?.last_name &&
          profileData?.age &&
          profileData?.gender &&
          profileData?.location &&
          profileData?.bio?.length >= 50
        ),
        description: 'Essential personal details and bio',
        requiredFields: ['First name', 'Last name', 'Age', 'Gender', 'Location', 'Bio (50+ characters)'],
        recommendations: [
          'Add a compelling bio that showcases your personality',
          'Include your occupation and education if comfortable',
          'Be authentic and specific in your descriptions'
        ]
      },
      {
        id: 'photos',
        label: 'Profile Photos',
        icon: Camera,
        weight: 20,
        completed: !!(profileData?.profile_photo_url),
        description: 'Profile photos that represent you well',
        requiredFields: ['At least 1 profile photo'],
        recommendations: [
          'Upload a clear, recent photo of yourself',
          'Choose photos that show your personality',
          'Ensure good lighting and image quality'
        ]
      },
      {
        id: 'interests',
        label: 'Interests & Lifestyle',
        icon: Heart,
        weight: 15,
        completed: !!(
          profileData?.interests?.length >= 3 &&
          profileData?.occupation &&
          profileData?.education
        ),
        description: 'Hobbies, interests, and lifestyle details',
        requiredFields: ['3+ interests', 'Occupation', 'Education level'],
        recommendations: [
          'Add specific interests that potential matches can relate to',
          'Include both active and passive interests',
          'Be specific rather than general (e.g., "hiking" not "outdoors")'
        ]
      },
      {
        id: 'preferences',
        label: 'Matchmaking Preferences',
        icon: Target,
        weight: 20,
        completed: !!(
          profileData?.matchmaking_preferences?.age_range &&
          profileData?.matchmaking_preferences?.gender_preference?.length > 0 &&
          profileData?.matchmaking_preferences?.relationship_type
        ),
        description: 'What you\'re looking for in a match',
        requiredFields: ['Age preferences', 'Gender preferences', 'Relationship type'],
        recommendations: [
          'Be specific about your relationship goals',
          'Consider your deal breakers carefully',
          'Set realistic but meaningful preferences'
        ]
      },
      {
        id: 'spiritual',
        label: 'Spiritual Insights',
        icon: Star,
        weight: 10,
        completed: !!(
          profileData?.spiritual_preferences?.allow_palmistry ||
          profileData?.spiritual_preferences?.allow_astrology ||
          profileData?.spiritual_preferences?.allow_numerology ||
          profileData?.spiritual_preferences?.allow_handwriting
        ),
        description: 'Spiritual analysis preferences for deeper matching',
        requiredFields: ['At least 1 spiritual insight enabled'],
        recommendations: [
          'Enable spiritual insights for more personalized matching',
          'Start with one or two that interest you most',
          'These provide deeper compatibility analysis'
        ]
      },
      {
        id: 'privacy',
        label: 'Privacy Settings',
        icon: Shield,
        weight: 5,
        completed: !!(profileData?.privacy_settings),
        description: 'Data sharing and privacy preferences',
        requiredFields: ['Privacy preferences configured'],
        recommendations: [
          'Review and set your privacy preferences',
          'Choose appropriate data sharing levels',
          'Enable features you\'re comfortable with'
        ]
      },
      {
        id: 'history',
        label: 'Relationship Insights',
        icon: History,
        weight: 5,
        completed: !!(profileData?.relationship_history?.length > 0),
        description: 'Past relationship patterns for better matching',
        requiredFields: ['At least 1 relationship entry'],
        recommendations: [
          'Add past relationships for pattern analysis',
          'Honest reflection improves future matches',
          'This helps identify what works for you'
        ]
      }
    ];

    return sections;
  };

  const sections = calculateCompletionSections();
  const completedSections = sections.filter(section => section.completed);
  
  // Calculate weighted score
  const totalPossibleWeight = sections.reduce((sum, section) => sum + section.weight, 0);
  const completedWeight = completedSections.reduce((sum, section) => sum + section.weight, 0);
  const calculatedScore = Math.round((completedWeight / totalPossibleWeight) * 100);

  // Use the calculated score if no score is provided
  const displayScore = score !== undefined ? score : calculatedScore;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/20';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/20';
    if (score >= 40) return 'bg-orange-100 dark:bg-orange-900/20';
    return 'bg-red-100 dark:bg-red-900/20';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-yellow-600';
    if (score >= 40) return 'bg-orange-600';
    return 'bg-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Excellent! Your profile is comprehensive and ready for matchmaking.';
    if (score >= 80) return 'Great profile! You\'re ready to start connecting with matches.';
    if (score >= 60) return 'Good progress! A few more details will improve your matches.';
    if (score >= 40) return 'Getting there! Complete more sections for better matchmaking.';
    return 'Just getting started! Complete your profile for the best experience.';
  };

  if (!showDetails) {
    return (
      <div className={`${getScoreBgColor(displayScore)} rounded-xl p-4 ${className}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className={`h-5 w-5 ${getScoreColor(displayScore)}`} />
            <span className="font-semibold text-gray-900 dark:text-white">
              Profile Completion
            </span>
          </div>
          <span className={`text-2xl font-bold ${getScoreColor(displayScore)}`}>
            {displayScore}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-2">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(displayScore)}`}
            style={{ width: `${displayScore}%` }}
          ></div>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {completedSections.length} of {sections.length} sections complete
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className={`${getScoreBgColor(displayScore)} px-6 py-4`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Target className={`h-5 w-5 ${getScoreColor(displayScore)}`} />
            Profile Completion
          </h3>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getScoreColor(displayScore)}`}>
              {displayScore}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {completedSections.length}/{sections.length} sections
            </div>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-3">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(displayScore)}`}
            style={{ width: `${displayScore}%` }}
          ></div>
        </div>
        
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {getScoreMessage(displayScore)}
        </p>
      </div>

      {/* Sections List */}
      <div className="p-6">
        <div className="space-y-4">
          {sections.map((section) => {
            const IconComponent = section.icon;
            const isCompleted = section.completed;
            
            return (
              <div
                key={section.id}
                className={`border rounded-lg p-4 transition-all duration-200 ${
                  isCompleted
                    ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 hover:border-blue-300 dark:hover:border-blue-600'
                } ${onSectionClick ? 'cursor-pointer' : ''}`}
                onClick={() => onSectionClick?.(section.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    isCompleted 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-gray-100 dark:bg-gray-600'
                  }`}>
                    <IconComponent className={`h-5 w-5 ${
                      isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className={`font-medium ${
                        isCompleted 
                          ? 'text-green-900 dark:text-green-300' 
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {section.label}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 font-medium">
                          {section.weight}%
                        </span>
                        {isCompleted ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <Circle className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {section.description}
                    </p>
                    
                    {!isCompleted && (
                      <div className="space-y-2">
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Missing:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {section.requiredFields?.map((field, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                              >
                                {field}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        {section.recommendations && section.recommendations.length > 0 && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                            <div className="flex items-center gap-1 mb-2">
                              <TrendingUp className="h-3 w-3 text-blue-600" />
                              <span className="text-xs font-medium text-blue-900 dark:text-blue-300">
                                Tips:
                              </span>
                            </div>
                            <ul className="space-y-1">
                              {section.recommendations.map((tip, index) => (
                                <li
                                  key={index}
                                  className="text-xs text-blue-800 dark:text-blue-200 flex items-start gap-1"
                                >
                                  <span className="text-blue-600 mt-0.5">•</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Section */}
        {displayScore < 80 && (
          <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-900 dark:text-amber-300 mb-1">
                  Complete Your Profile
                </h4>
                <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                  A complete profile (80%+) unlocks better matches and full access to HeartConnect features.
                </p>
                <div className="text-xs text-amber-700 dark:text-amber-300">
                  <p className="font-medium mb-1">Benefits of completion:</p>
                  <ul className="space-y-0.5 ml-4">
                    <li>• More accurate spiritual compatibility analysis</li>
                    <li>• Access to premium matchmaking features</li>
                    <li>• Higher visibility to potential matches</li>
                    <li>• Personalized coaching recommendations</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {displayScore >= 80 && (
          <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900 dark:text-green-300 mb-1">
                  Profile Complete!
                </h4>
                <p className="text-sm text-green-800 dark:text-green-200">
                  Your profile is comprehensive and ready for matchmaking. You now have access 
                  to all HeartConnect features including spiritual compatibility analysis and 
                  personalized coaching insights.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileCompletionIndicator;
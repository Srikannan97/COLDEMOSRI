import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Settings,
  Heart,
  Shield,
  History,
  Camera,
  Edit,
  Check,
  AlertCircle,
  ArrowRight,
  Star,
  Target,
  Loader
} from 'lucide-react';
import ProfileForm from './ProfileForm';
import MatchmakingPreferences from './MatchmakingPreferences';
import PrivacySettings from './PrivacySettings';
import RelationshipHistory from './RelationshipHistory';
import ProfileCompletionIndicator from './ProfileCompletionIndicator';
import * as database from '../../lib/database';

interface IndividualProfileProps {
  onComplete?: () => void;
}

const IndividualProfile: React.FC<IndividualProfileProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'basic' | 'preferences' | 'privacy' | 'history'>('basic');
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [completionScore, setCompletionScore] = useState(0);

  useEffect(() => {
    if (user) {
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Load user profile data (use individual profile to get birth_date)
      const profile = await database.getIndividualUserProfile(user.id);
      setProfileData(profile || {
        id: user.id,
        user_id: user.id,
        email: user.email,
        first_name: '',
        last_name: '',
        age: '',
        gender: '',
        location: '',
        bio: '',
        interests: [],
        profile_photo_url: '',
        birth_date: '',
        created_at: new Date().toISOString()
      });
      
      // Calculate completion score
      calculateCompletionScore(profile);
    } catch (error: any) {
      console.error('Failed to load profile data:', error);
      setError('Failed to load profile data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletionScore = (profile: any) => {
    if (!profile) {
      setCompletionScore(0);
      return;
    }

    let score = 0;
    const fields = [
      'first_name', 'last_name', 'age', 'gender', 'location', 'bio',
      'profile_photo_url', 'interests', 'spiritual_preferences',
      'privacy_settings', 'relationship_history'
    ];
    
    fields.forEach(field => {
      if (profile[field]) {
        if (Array.isArray(profile[field]) && profile[field].length > 0) {
          score += 1;
        } else if (typeof profile[field] === 'string' && profile[field].trim()) {
          score += 1;
        } else if (typeof profile[field] === 'object' && Object.keys(profile[field]).length > 0) {
          score += 1;
        }
      }
    });

    setCompletionScore(Math.round((score / fields.length) * 100));
  };

  const handleSave = async (section: string, data: any) => {
    if (!user) return;

    try {
      setSaving(true);
      setError(null);

      const updatedProfile = {
        ...profileData,
        ...data,
        updated_at: new Date().toISOString()
      };

      await database.updateUserProfile(user.id, updatedProfile);
      setProfileData(updatedProfile);
      calculateCompletionScore(updatedProfile);
      
      setSuccessMessage(`${section} updated successfully!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error('Failed to save profile:', error);
      setError(`Failed to update ${section.toLowerCase()}. Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: 'basic',
      label: 'Basic Info',
      icon: User,
      description: 'Personal information and photos'
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: Heart,
      description: 'Matchmaking and spiritual insights'
    },
    {
      id: 'privacy',
      label: 'Privacy',
      icon: Shield,
      description: 'Data sharing and consent settings'
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      description: 'Relationship patterns and experiences'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-teal-600 to-purple-600 p-6 text-white">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">Individual Profile</h1>
                <p className="text-teal-100">
                  Create and manage your personal profile for matchmaking
                </p>
              </div>
              <ProfileCompletionIndicator 
                score={completionScore}
                className="lg:w-48"
              />
            </div>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 p-4">
              <div className="flex items-center">
                <Check className="h-5 w-5 text-green-400 mr-2" />
                <p className="text-green-700 dark:text-green-400 text-sm">{successMessage}</p>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                      isActive
                        ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
          {activeTab === 'basic' && (
            <ProfileForm
              profileData={profileData}
              onSave={(data) => handleSave('Basic Information', data)}
              saving={saving}
            />
          )}

          {activeTab === 'preferences' && (
            <MatchmakingPreferences
              preferences={profileData?.matchmaking_preferences || {}}
              spiritualPreferences={profileData?.spiritual_preferences || {}}
              onSave={(data) => handleSave('Preferences', data)}
              saving={saving}
            />
          )}

          {activeTab === 'privacy' && (
            <PrivacySettings
              settings={profileData?.privacy_settings || {}}
              onSave={(data) => handleSave('Privacy Settings', data)}
              saving={saving}
            />
          )}

          {activeTab === 'history' && (
            <RelationshipHistory
              history={profileData?.relationship_history || []}
              onSave={(data) => handleSave('Relationship History', data)}
              saving={saving}
            />
          )}
        </div>

        {/* Action Buttons */}
        {completionScore >= 80 && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={() => onComplete?.() || navigate('/couples')}
              className="bg-gradient-to-r from-teal-600 to-purple-600 hover:from-teal-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              Continue to Matchmaking
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {completionScore < 80 && (
          <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-amber-900 dark:text-amber-300">
                Complete your profile to unlock matchmaking
              </span>
            </div>
            <p className="text-amber-800 dark:text-amber-200 text-sm">
              Fill out at least 80% of your profile information to access the couples portal and matchmaking features.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IndividualProfile;
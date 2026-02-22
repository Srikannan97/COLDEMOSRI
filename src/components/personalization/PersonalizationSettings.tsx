import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { personalizationEngine } from '../../lib/personalization-engine';
import { 
  Settings, 
  Palette, 
  Bell, 
  Layout, 
  BookOpen,
  Clock,
  Shield,
  Sparkles
} from 'lucide-react';

interface PersonalizationSettingsProps {
  onClose?: () => void;
}

const PersonalizationSettings: React.FC<PersonalizationSettingsProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<any>(null);
  const [adaptations, setAdaptations] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPersonalization();
  }, [user]);

  const loadPersonalization = async () => {
    if (!user) return;
    
    try {
      const profile = await personalizationEngine.initializeProfile(user.id);
      setPreferences(profile.preferences);
      setAdaptations(profile.adaptations);
    } catch (error) {
      console.error('Error loading personalization:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePreference = (key: string, value: any) => {
    setPreferences((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  const updateAdaptation = (key: string, value: any) => {
    setAdaptations((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      // Save preferences and adaptations
      // This would be implemented with actual save logic
      console.log('Saving personalization settings:', { preferences, adaptations });
      
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Personalisation Settings
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Customise your HeartConnect experience based on your preferences
        </p>
      </div>

      {/* Communication Preferences */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <BookOpen className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Communication Style
          </h3>
        </div>
        
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="radio"
              name="communicationStyle"
              value="concise"
              checked={preferences?.communicationStyle === 'concise'}
              onChange={(e) => updatePreference('communicationStyle', e.target.value)}
              className="mr-3 text-rose-600 focus:ring-rose-500"
            />
            <div>
              <span className="font-medium text-gray-900 dark:text-white">Concise</span>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Brief, to-the-point information
              </p>
            </div>
          </label>
          
          <label className="flex items-center">
            <input
              type="radio"
              name="communicationStyle"
              value="detailed"
              checked={preferences?.communicationStyle === 'detailed'}
              onChange={(e) => updatePreference('communicationStyle', e.target.value)}
              className="mr-3 text-rose-600 focus:ring-rose-500"
            />
            <div>
              <span className="font-medium text-gray-900 dark:text-white">Detailed</span>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Comprehensive explanations and context
              </p>
            </div>
          </label>
          
          <label className="flex items-center">
            <input
              type="radio"
              name="communicationStyle"
              value="visual"
              checked={preferences?.communicationStyle === 'visual'}
              onChange={(e) => updatePreference('communicationStyle', e.target.value)}
              className="mr-3 text-rose-600 focus:ring-rose-500"
            />
            <div>
              <span className="font-medium text-gray-900 dark:text-white">Visual</span>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Charts, graphs, and visual representations
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Learning Style */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <Sparkles className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Learning Style
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {['reading', 'watching', 'doing', 'discussing'].map((style) => (
            <button
              key={style}
              onClick={() => updatePreference('learningStyle', style)}
              className={`p-3 rounded-lg border-2 transition-colors ${
                preferences?.learningStyle === style
                  ? 'border-rose-600 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className="capitalize font-medium">{style}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Time Preferences */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <Clock className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Preferred Time
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {['morning', 'afternoon', 'evening', 'night'].map((time) => (
            <button
              key={time}
              onClick={() => updatePreference('timePreference', time)}
              className={`p-3 rounded-lg border-2 transition-colors ${
                preferences?.timePreference === time
                  ? 'border-rose-600 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className="capitalize font-medium">{time}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <Bell className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Notification Frequency
          </h3>
        </div>
        
        <select
          value={preferences?.notificationFrequency || 'moderate'}
          onChange={(e) => updatePreference('notificationFrequency', e.target.value)}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100
                   bg-white dark:bg-gray-700 focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
        >
          <option value="minimal">Minimal - Only essential updates</option>
          <option value="moderate">Moderate - Important updates and reminders</option>
          <option value="frequent">Frequent - All updates and suggestions</option>
        </select>
      </div>

      {/* UI Adaptations */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <Layout className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Interface Settings
          </h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme
            </label>
            <select
              value={adaptations?.theme || 'auto'}
              onChange={(e) => updateAdaptation('theme', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100
                       bg-white dark:bg-gray-700 focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto (System)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Interface Complexity
            </label>
            <select
              value={adaptations?.complexity || 'standard'}
              onChange={(e) => updateAdaptation('complexity', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100
                       bg-white dark:bg-gray-700 focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            >
              <option value="simple">Simple - Essential features only</option>
              <option value="standard">Standard - Balanced feature set</option>
              <option value="advanced">Advanced - All features visible</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Font Size
            </label>
            <select
              value={adaptations?.fontSize || 'medium'}
              onChange={(e) => updateAdaptation('fontSize', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100
                       bg-white dark:bg-gray-700 focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
        <div className="flex items-center mb-4">
          <Shield className="h-5 w-5 text-rose-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Privacy Level
          </h3>
        </div>
        
        <select
          value={preferences?.privacyLevel || 'moderate'}
          onChange={(e) => updatePreference('privacyLevel', e.target.value)}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100
                   bg-white dark:bg-gray-700 focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
        >
          <option value="open">Open - Share insights with partner and coach</option>
          <option value="moderate">Moderate - Share selected insights</option>
          <option value="private">Private - Minimal sharing</option>
        </select>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        {onClose && (
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
        )}
        <button
          onClick={saveSettings}
          disabled={saving}
          className="px-6 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700
                   disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

export default PersonalizationSettings;
import React, { useState, useEffect } from 'react';
import { Shield, Eye, EyeOff, Users, Lock, Globe, Settings, Check, X } from 'lucide-react';
import * as database from '../../lib/database';

interface PredictionPrivacySettings {
  share_predictions_with_matches: boolean;
  allow_prediction_insights_sharing: boolean;
  prediction_visibility_level: 'private' | 'anonymous' | 'matched_users' | 'public';
  spiritual_influence_disclosure: boolean;
  future_timeline_sharing: boolean;
  confidence_score_visibility: boolean;
  anonymization_level: number; // 1-5 scale
  geographic_sharing: 'none' | 'region' | 'country' | 'global';
  demographic_sharing: 'none' | 'age_range' | 'full_demo';
  prediction_data_retention_days: number;
  allow_research_use: boolean;
  allow_algorithm_improvement: boolean;
  cultural_data_sharing_consent: boolean;
}

interface PredictionPrivacyControlsProps {
  userId: string;
  onPrivacyChange?: (settings: PredictionPrivacySettings) => void;
}

export const PredictionPrivacyControls: React.FC<PredictionPrivacyControlsProps> = ({
  userId,
  onPrivacyChange
}) => {
  const [settings, setSettings] = useState<PredictionPrivacySettings>({
    share_predictions_with_matches: false,
    allow_prediction_insights_sharing: true,
    prediction_visibility_level: 'private',
    spiritual_influence_disclosure: true,
    future_timeline_sharing: false,
    confidence_score_visibility: true,
    anonymization_level: 3,
    geographic_sharing: 'region',
    demographic_sharing: 'age_range',
    prediction_data_retention_days: 365,
    allow_research_use: false,
    allow_algorithm_improvement: true,
    cultural_data_sharing_consent: false
  });

  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadPrivacySettings();
  }, [userId]);

  const loadPrivacySettings = async () => {
    try {
      const existingSettings = await database.getUserPredictionPrivacySettings(userId);
      if (existingSettings) {
        setSettings(existingSettings);
      }
    } catch (error) {
      console.error('Failed to load privacy settings:', error);
    }
  };

  const handleSettingChange = async (key: keyof PredictionPrivacySettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    try {
      setLoading(true);
      await database.upsertUserPrivacySettings(userId, {
        prediction_privacy_settings: newSettings
      });
      onPrivacyChange?.(newSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to update privacy settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAnonymizationDescription = (level: number): string => {
    switch (level) {
      case 1: return 'Basic privacy (name removed)';
      case 2: return 'Enhanced privacy (demographics generalized)';
      case 3: return 'High privacy (location generalized)';
      case 4: return 'Maximum privacy (heavily anonymized)';
      case 5: return 'Complete anonymity (no identifying data)';
      default: return 'Standard privacy protection';
    }
  };

  const getVisibilityIcon = (level: string) => {
    switch (level) {
      case 'private': return Lock;
      case 'anonymous': return EyeOff;
      case 'matched_users': return Users;
      case 'public': return Globe;
      default: return Eye;
    }
  };

  return (
    <div className="prediction-privacy-controls bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <Shield className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Prediction Privacy Settings
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Control how your future predictions are shared and displayed
            </p>
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <Check className="h-4 w-4" />
            <span>Saved</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Visibility Level */}
        <div>
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
            Prediction Visibility Level
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { 
                value: 'private', 
                icon: Lock, 
                label: 'Private', 
                desc: 'Only visible to you',
                security: 'highest'
              },
              { 
                value: 'anonymous', 
                icon: EyeOff, 
                label: 'Anonymous', 
                desc: 'Anonymous insights for research',
                security: 'high'
              },
              { 
                value: 'matched_users', 
                icon: Users, 
                label: 'Matched Users', 
                desc: 'Visible to your matches only',
                security: 'medium'
              },
              { 
                value: 'public', 
                icon: Globe, 
                label: 'Public Research', 
                desc: 'Anonymous public insights',
                security: 'low'
              }
            ].map(option => {
              const Icon = option.icon;
              const isSelected = settings.prediction_visibility_level === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => handleSettingChange('prediction_visibility_level', option.value)}
                  disabled={loading}
                  className={`p-3 border rounded-lg text-left transition-colors disabled:opacity-50 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`h-4 w-4 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`} />
                    <span className="font-medium text-gray-900 dark:text-white">
                      {option.label}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      option.security === 'highest' ? 'bg-green-100 text-green-700' :
                      option.security === 'high' ? 'bg-blue-100 text-blue-700' :
                      option.security === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {option.security} security
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Anonymization Level */}
        <div>
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
            Anonymization Level: {settings.anonymization_level}/5
          </label>
          <div className="space-y-3">
            <input
              type="range"
              min="1"
              max="5"
              value={settings.anonymization_level}
              onChange={(e) => handleSettingChange('anonymization_level', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              disabled={loading}
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>Basic</span>
              <span>Enhanced</span>
              <span>High</span>
              <span>Maximum</span>
              <span>Complete</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {getAnonymizationDescription(settings.anonymization_level)}
            </p>
          </div>
        </div>

        {/* Sharing Controls */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 dark:text-white">Sharing Preferences</h4>
          
          {[
            {
              key: 'share_predictions_with_matches',
              label: 'Share Predictions with Matches',
              description: 'Allow matched users to see your compatible prediction insights',
              recommended: false
            },
            {
              key: 'allow_prediction_insights_sharing',
              label: 'Allow Anonymous Insights Sharing',
              description: 'Enable sharing of anonymous prediction data for research and improvement',
              recommended: true
            },
            {
              key: 'spiritual_influence_disclosure',
              label: 'Show Spiritual Influences',
              description: 'Display how spiritual insights influence your predictions',
              recommended: true
            },
            {
              key: 'future_timeline_sharing',
              label: 'Timeline Pattern Sharing',
              description: 'Allow sharing of your future timeline patterns (anonymized)',
              recommended: false
            },
            {
              key: 'confidence_score_visibility',
              label: 'Show Confidence Scores',
              description: 'Display prediction confidence percentages',
              recommended: true
            },
            {
              key: 'allow_research_use',
              label: 'Allow Research Use',
              description: 'Permit anonymous use of your data for relationship research',
              recommended: false
            },
            {
              key: 'allow_algorithm_improvement',
              label: 'Algorithm Improvement',
              description: 'Help improve prediction accuracy for everyone',
              recommended: true
            },
            {
              key: 'cultural_data_sharing_consent',
              label: 'Cultural Data Sharing',
              description: 'Share cultural and spiritual data patterns (fully anonymized)',
              recommended: false
            }
          ].map(control => (
            <div key={control.key} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h5 className="font-medium text-gray-900 dark:text-white">
                    {control.label}
                  </h5>
                  {control.recommended && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      Recommended
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {control.description}
                </p>
              </div>
              <button
                onClick={() => handleSettingChange(
                  control.key as keyof PredictionPrivacySettings, 
                  !settings[control.key as keyof PredictionPrivacySettings]
                )}
                disabled={loading}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${
                  settings[control.key as keyof PredictionPrivacySettings] 
                    ? 'bg-blue-600' 
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings[control.key as keyof PredictionPrivacySettings] 
                    ? 'translate-x-6' 
                    : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>

        {/* Geographic & Demographic Sharing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
              Geographic Sharing
            </label>
            <select
              value={settings.geographic_sharing}
              onChange={(e) => handleSettingChange('geographic_sharing', e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50"
            >
              <option value="none">No geographic data</option>
              <option value="region">Regional only</option>
              <option value="country">Country level</option>
              <option value="global">Global patterns</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
              Demographic Sharing
            </label>
            <select
              value={settings.demographic_sharing}
              onChange={(e) => handleSettingChange('demographic_sharing', e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50"
            >
              <option value="none">No demographic data</option>
              <option value="age_range">Age ranges only</option>
              <option value="full_demo">Full demographics</option>
            </select>
          </div>
        </div>

        {/* Data Retention */}
        <div>
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
            Data Retention Period
          </label>
          <select
            value={settings.prediction_data_retention_days}
            onChange={(e) => handleSettingChange('prediction_data_retention_days', parseInt(e.target.value))}
            disabled={loading}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50"
          >
            <option value={90}>3 months</option>
            <option value={180}>6 months</option>
            <option value={365}>1 year</option>
            <option value={730}>2 years</option>
            <option value={-1}>Keep indefinitely</option>
          </select>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            How long your prediction data will be stored
          </p>
        </div>

        {/* Privacy Summary */}
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Privacy Summary
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Visibility:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white capitalize">
                {settings.prediction_visibility_level.replace('_', ' ')}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Anonymization:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                Level {settings.anonymization_level}/5
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Research:</span>
              <span className={`ml-2 font-medium ${
                settings.allow_research_use ? 'text-green-600' : 'text-red-600'
              }`}>
                {settings.allow_research_use ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Retention:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {settings.prediction_data_retention_days === -1 
                  ? 'Indefinite' 
                  : `${Math.floor(settings.prediction_data_retention_days / 30)} months`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionPrivacyControls;
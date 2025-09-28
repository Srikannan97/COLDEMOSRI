import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, Eye, EyeOff, Heart, Star, Hand, Calendar, Loader, BookOpen } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import * as database from '../lib/database';

const ConsentManagement: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const coupleId = searchParams.get('couple') || '';
  const partnerLabel = (searchParams.get('label') as 'A' | 'B') || 'A';

  const [consents, setConsents] = useState({
    share_with_partner: false,
    share_with_coach: false,
    allow_raw_text: false,
    allow_palmistry: false,
    allow_astrology: false,
    allow_numerology: false,
    allow_handwriting: false,
    share_media_with_coach: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && coupleId) {
      loadExistingConsents();
    }
  }, [user, coupleId]);

  const loadExistingConsents = async () => {
    if (!user || !coupleId) return;

    try {
      // Try to load existing consents from database
      const existingConsents = await database.getConsents(coupleId, user.id);

      if (existingConsents) {
        console.log('✅ Loaded existing consents from database');
        setConsents({
          share_with_partner: existingConsents.share_with_partner ?? false,
          share_with_coach: existingConsents.share_with_coach ?? false,
          allow_raw_text: existingConsents.allow_raw_text ?? false,
          allow_palmistry: existingConsents.allow_palmistry ?? false,
          allow_astrology: existingConsents.allow_astrology ?? false,
          allow_numerology: existingConsents.allow_numerology ?? false,
          allow_handwriting: existingConsents.allow_handwriting ?? false,
          share_media_with_coach: existingConsents.share_media_with_coach ?? false
        });
      } else {
        // No existing consents found - check localStorage as fallback
        console.log('ℹ️ No database consents found, checking localStorage fallback');
        const localConsents = localStorage.getItem(`consents_${coupleId}_${user.id}`);

        if (localConsents) {
          const parsedConsents = JSON.parse(localConsents);
          console.log('📱 Loaded consents from localStorage fallback');
          setConsents({
            share_with_partner: parsedConsents.share_with_partner ?? false,
            share_with_coach: parsedConsents.share_with_coach ?? false,
            allow_raw_text: parsedConsents.allow_raw_text ?? false,
            allow_palmistry: parsedConsents.allow_palmistry ?? false,
            allow_astrology: parsedConsents.allow_astrology ?? false,
            allow_numerology: parsedConsents.allow_numerology ?? false,
            allow_handwriting: parsedConsents.allow_handwriting ?? false,
            share_media_with_coach: parsedConsents.share_media_with_coach ?? false
          });
        } else {
          console.log('🆕 New user - using default consent settings');
        }
      }
    } catch (error: any) {
      console.error('❌ Failed to load existing consents:', error);

      // Set user-friendly error message
      if (error.message?.includes('permission') || error.message?.includes('policy')) {
        setError('Unable to access consent preferences. Please contact support if this persists.');
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        setError('Network connection issue. Please check your internet and try again.');
      } else {
        setError('Unable to load your previous consent preferences. You can still proceed with new settings.');
      }

      // Don't block the user - they can still set new consents
    }
  };

  const handleConsentChange = (key: string, value: boolean) => {
    setConsents(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    if (!user || !coupleId) return;

    try {
      setIsLoading(true);
      setError(null);
      
      await database.saveConsents(coupleId, user.id, consents);

      // Navigate to onboarding flow to complete profile and start spiritual analysis
      navigate(`/onboarding?couple=${coupleId}&label=${partnerLabel}`);
    } catch (error: any) {
      console.error('Failed to save consents:', error);
      setError('Failed to save preferences. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const consentItems = [
    {
      key: 'share_with_partner',
      icon: Heart,
      title: 'Share My Responses with Partner',
      description: 'Allow your partner to see your assessment answers and insights',
      category: 'Partner Sharing'
    },
    {
      key: 'share_with_coach',
      icon: Eye,
      title: 'Share Overview with Coach',
      description: 'Allow coaches to see summarized insights (not raw responses)',
      category: 'Coach Access'
    },
    {
      key: 'allow_raw_text',
      icon: EyeOff,
      title: 'Share Raw Text with Coach',
      description: 'Allow coaches to see your actual written responses',
      category: 'Coach Access'
    },
    {
      key: 'allow_palmistry',
      icon: Hand,
      title: 'Enable Palmistry Insights',
      description: 'Upload palm photos for personality and compatibility insights',
      category: 'Spiritual Insights'
    },
    {
      key: 'allow_astrology',
      icon: Star,
      title: 'Enable Vedic Astrology',
      description: 'Use birth details for compatibility and timing insights',
      category: 'Spiritual Insights'
    },
    {
      key: 'allow_numerology',
      icon: Calendar,
      title: 'Enable Numerology',
      description: 'Use birth date for personality number insights',
      category: 'Spiritual Insights'
    },
    {
      key: 'allow_handwriting',
      icon: BookOpen,
      title: 'Enable Handwriting Analysis',
      description: 'Provide handwriting samples for personality, communication patterns, and emotional insights',
      category: 'Spiritual Insights'
    },
    {
      key: 'share_media_with_coach',
      icon: Shield,
      title: 'Share Photos with Coach',
      description: 'Allow coaches to see uploaded images (palm photos, etc.)',
      category: 'Coach Access'
    }
  ];

  const categories = Array.from(new Set(consentItems.map(item => item.category)));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                <Shield className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Privacy & Consent
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              You're Partner {partnerLabel}. Choose what you're comfortable sharing. 
              You can change these preferences anytime in your settings.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-8">
            {categories.map(category => (
              <div key={category} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{category}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {consentItems
                    .filter(item => item.category === category)
                    .map(item => {
                      const IconComponent = item.icon;
                      return (
                        <div
                          key={item.key}
                          className={`p-4 border-2 rounded-xl transition-all duration-200 cursor-pointer ${
                            consents[item.key as keyof typeof consents]
                              ? 'border-teal-500 dark:border-teal-400 bg-teal-600 dark:bg-teal-700'
                              : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
                          }`}
                          onClick={() => handleConsentChange(item.key, !consents[item.key as keyof typeof consents])}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              consents[item.key as keyof typeof consents]
                                ? 'bg-teal-800 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                            }`}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className={`font-semibold ${
                                  consents[item.key as keyof typeof consents]
                                    ? 'text-white'
                                    : 'text-gray-900 dark:text-white'
                                }`}>{item.title}</h4>
                                <div className={`w-5 h-5 rounded border-2 transition-colors ${
                                  consents[item.key as keyof typeof consents]
                                    ? 'bg-white border-white'
                                    : 'border-gray-300 dark:border-gray-600'
                                }`}>
                                  {consents[item.key as keyof typeof consents] && (
                                    <svg className="w-3 h-3 text-teal-600 m-0.5" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                              <p className={`text-sm mt-1 ${
                                consents[item.key as keyof typeof consents]
                                  ? 'text-teal-100'
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}>{item.description}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-blue-100 dark:bg-blue-900/30 rounded-xl p-6 border border-blue-300 dark:border-blue-700">
            <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">Important Notes</h4>
            <ul className="text-sm text-blue-900 dark:text-blue-200 space-y-1">
              <li>• You can change these settings anytime in your dashboard</li>
              <li>• Your partner has their own separate consent preferences</li>
              <li>• Coaches only see what you explicitly allow them to see</li>
              <li>• All data is encrypted and secured according to privacy best practices</li>
            </ul>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Preferences & Continue'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsentManagement;

import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Heart, Star, Hand, Calendar } from 'lucide-react';

interface ConsentManagementProps {
  onComplete: () => void;
  partnerLabel: 'A' | 'B';
}

const ConsentManagement: React.FC<ConsentManagementProps> = ({ onComplete, partnerLabel }) => {
  const [consents, setConsents] = useState({
    share_with_partner: false,
    share_with_coach: false,
    allow_raw_text: false,
    allow_palmistry: false,
    allow_astrology: false,
    allow_numerology: false,
    share_media_with_coach: false
  });

  const handleConsentChange = (key: string, value: boolean) => {
    setConsents(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    try {
      // TODO: Save consent preferences to Supabase
      console.log('Saving consents:', consents);
      onComplete();
    } catch (error) {
      console.error('Failed to save consents:', error);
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
      key: 'share_media_with_coach',
      icon: Shield,
      title: 'Share Photos with Coach',
      description: 'Allow coaches to see uploaded images (palm photos, etc.)',
      category: 'Coach Access'
    }
  ];

  const categories = Array.from(new Set(consentItems.map(item => item.category)));

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                <Shield className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Privacy & Consent
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              You're Partner {partnerLabel}. Choose what you're comfortable sharing. 
              You can change these preferences anytime in your settings.
            </p>
          </div>

          <div className="space-y-8">
            {categories.map(category => (
              <div key={category} className="border-b border-gray-200 pb-6 last:border-b-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{category}</h3>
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
                              ? 'border-teal-300 bg-teal-50'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                          onClick={() => handleConsentChange(item.key, !consents[item.key as keyof typeof consents])}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              consents[item.key as keyof typeof consents] 
                                ? 'bg-teal-600 text-white' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-gray-900">{item.title}</h4>
                                <div className={`w-5 h-5 rounded border-2 transition-colors ${
                                  consents[item.key as keyof typeof consents]
                                    ? 'bg-teal-600 border-teal-600'
                                    : 'border-gray-300'
                                }`}>
                                  {consents[item.key as keyof typeof consents] && (
                                    <svg className="w-3 h-3 text-white m-0.5" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-blue-50 rounded-xl p-6">
            <h4 className="font-semibold text-blue-900 mb-2">Important Notes</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• You can change these settings anytime in your dashboard</li>
              <li>• Your partner has their own separate consent preferences</li>
              <li>• Coaches only see what you explicitly allow them to see</li>
              <li>• All data is encrypted and secured according to privacy best practices</li>
            </ul>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={handleSave}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200"
            >
              Save Preferences & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsentManagement;
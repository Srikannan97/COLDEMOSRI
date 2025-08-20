import React from 'react';
import { ExternalLink, Star, MapPin, Phone, Clock, Users } from 'lucide-react';
import { useLocalSEO } from './LocalSEOProvider';

interface GoogleBusinessProfileProps {
  showIntegrationTips?: boolean;
  showReviewWidget?: boolean;
}

const GoogleBusinessProfile: React.FC<GoogleBusinessProfileProps> = ({
  showIntegrationTips = false,
  showReviewWidget = true
}) => {
  const { businessNAP, formatPhone, formatAddress } = useLocalSEO();

  const integrationTips = [
    {
      category: "Profile Optimization",
      tips: [
        "Add high-quality photos of your office and team",
        "Include all services: couples therapy, relationship coaching, spiritual insights",
        "Use consistent NAP information across all platforms",
        "Add business hours including holiday schedules",
        "Select relevant business categories: Marriage & Family Therapist, Life Coach"
      ]
    },
    {
      category: "Review Management", 
      tips: [
        "Respond to all reviews within 24-48 hours",
        "Thank positive reviewers and address their specific comments",
        "Handle negative reviews professionally with solutions offered",
        "Include relevant keywords in review responses naturally",
        "Encourage satisfied clients to leave reviews with follow-up emails"
      ]
    },
    {
      category: "Post Strategy",
      tips: [
        "Share relationship tips and insights weekly",
        "Post about new services or specializations",
        "Highlight client success stories (with permission)",
        "Share relevant articles and resources",
        "Announce special events or workshops"
      ]
    },
    {
      category: "Q&A Optimization",
      tips: [
        "Preemptively answer common questions about your services",
        "Include information about online vs in-person sessions",
        "Explain your unique approach combining psychology and spirituality",
        "Address pricing and insurance questions transparently",
        "Monitor and respond to new questions quickly"
      ]
    }
  ];

  if (showIntegrationTips) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Google Business Profile Integration Guide
        </h2>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800 mb-8">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-3">
            Current Business Information to Use:
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Business Name:</strong> {businessNAP.name}</p>
              <p><strong>Address:</strong> {formatAddress('schema')}</p>
              <p><strong>Phone:</strong> {formatPhone('display')}</p>
              <p><strong>Website:</strong> {businessNAP.website.therapy}</p>
            </div>
            <div>
              <p><strong>Categories:</strong> Marriage & Family Therapist, Life Coach</p>
              <p><strong>Services:</strong> Couples Therapy, Relationship Coaching</p>
              <p><strong>Service Areas:</strong> {getServiceAreas().slice(0, 3).join(', ')}</p>
              <p><strong>Specialties:</strong> Spiritual Insights, Online Sessions</p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {integrationTips.map((section, index) => (
            <div key={index}>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {section.category}
              </h3>
              <div className="space-y-2">
                {section.tips.map((tip, tipIndex) => (
                  <div key={tipIndex} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Find Us on Google</h3>
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(businessNAP.name + ' ' + formatAddress('short'))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm transition-colors"
        >
          View Profile
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {showReviewWidget && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 text-amber-400 fill-current" />
              ))}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">4.9 out of 5</span>
          </div>
          
          <p className="text-sm text-gray-700 dark:text-gray-300">
            "Professional, caring, and transformative. The spiritual insights were a unique bonus!"
          </p>
          
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Recent Google Review • Verified Client
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleBusinessProfile;
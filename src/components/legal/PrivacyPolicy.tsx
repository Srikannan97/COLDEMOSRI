import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, Eye, Heart, CheckCircle, AlertTriangle, Download, Mail } from 'lucide-react';

const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  
  const privacyPrinciples = [
    {
      principle: "Complete Individual Privacy",
      icon: Lock,
      description: "Your assessment responses are never automatically shared with your partner",
      details: [
        "Each partner completes their assessment privately and independently",
        "Your written responses to questions remain completely confidential",
        "Only you can choose what information to share with your partner",
        "No pressure to reveal anything you're not comfortable sharing"
      ]
    },
    {
      principle: "Professional Coach Confidentiality",
      icon: Shield, 
      description: "Our certified coaches follow strict professional confidentiality standards",
      details: [
        "Coaches only see summarised insights, not raw responses (unless you consent)",
        "All coach communications are bound by professional therapy confidentiality",
        "Coaches are trained to support you without pressuring disclosure to your partner",
        "Individual coaching sessions remain completely private"
      ]
    },
    {
      principle: "Granular Consent Controls",
      icon: Eye,
      description: "You control exactly what information is shared and with whom",
      details: [
        "7 different privacy settings you can adjust at any time",
        "Choose whether to share overview insights vs. detailed responses",
        "Control access to spiritual insights (palmistry, astrology, numerology)",
        "Separate controls for sharing with partner vs. sharing with coaches"
      ]
    },
    {
      principle: "Secure Data Protection",
      icon: Heart,
      description: "Enterprise-level security protects all your personal information",
      details: [
        "End-to-end encryption for all sensitive data",
        "Secure cloud storage with multiple backup systems",
        "Regular security audits and compliance monitoring",
        "Data retention policies that respect your privacy rights"
      ]
    }
  ];

  const dataUsage = [
    {
      category: "Assessment Responses",
      usage: "Generate personalised insights and coaching recommendations",
      storage: "Encrypted in secure database",
      sharing: "Only with explicit consent for each type of sharing",
      retention: "Kept until you request deletion"
    },
    {
      category: "Spiritual Insights Data",
      usage: "Palmistry photos, birth chart data, numerology calculations",
      storage: "Separately encrypted with additional security layers", 
      sharing: "Completely optional - you choose whether to enable these features",
      retention: "Can be deleted independently of assessment data"
    },
    {
      category: "Communication Data",
      usage: "Messages between you and coaches for providing support",
      storage: "Encrypted messaging system with secure access",
      sharing: "Private between you and assigned coaches only",
      retention: "Archived after coaching relationship ends"
    },
    {
      category: "Progress Tracking",
      usage: "Monitor your relationship improvement over time",
      storage: "Anonymised and aggregated for insights",
      sharing: "Never linked to your identity in any reports",
      retention: "Used for improving our assessment accuracy"
    }
  ];

  const consentOptions = [
    {
      setting: "Share Overview with Partner",
      description: "Allow your partner to see summarised insights (not raw responses)",
      default: "Disabled",
      canChange: "Yes, anytime"
    },
    {
      setting: "Share Detailed Responses with Partner", 
      description: "Allow your partner to see your actual written responses",
      default: "Disabled",
      canChange: "Yes, anytime"
    },
    {
      setting: "Share Overview with Coach",
      description: "Allow coaches to see summarised insights for guidance",
      default: "Enabled", 
      canChange: "Yes, anytime"
    },
    {
      setting: "Share Raw Text with Coach",
      description: "Allow coaches to see your actual written responses",
      default: "Disabled",
      canChange: "Yes, anytime"
    },
    {
      setting: "Enable Palmistry Analysis",
      description: "Upload palm photos for personality and compatibility insights",
      default: "Disabled",
      canChange: "Yes, anytime"
    },
    {
      setting: "Enable Vedic Astrology",
      description: "Use birth details for compatibility and timing insights",
      default: "Disabled", 
      canChange: "Yes, anytime"
    },
    {
      setting: "Enable Numerology Insights",
      description: "Use birth date and name for personality number insights",
      default: "Disabled",
      canChange: "Yes, anytime"
    }
  ];

  const securityMeasures = [
    "256-bit AES encryption for all data at rest",
    "TLS 1.3 encryption for all data in transit", 
    "Multi-factor authentication for coach accounts",
    "Regular penetration testing and security audits",
    "GDPR and PIPEDA compliance monitoring",
    "Automated backup systems with encryption",
    "Access logging and suspicious activity monitoring",
    "Data anonymisation for research and improvement"
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">Privacy Policy</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Your Privacy is Our Sacred Trust
          </h1>
          <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 border border-teal-200 dark:border-teal-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              We understand that sharing intimate details about your relationship requires enormous trust. 
              This policy explains exactly how we protect your privacy, what information is shared (and what isn't), 
              and how you maintain complete control over your personal data.
            </p>
          </div>
        </header>

        {/* Why Privacy Matters in Relationships */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Why We Take Relationship Privacy So Seriously
            </h2>
            
            <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-6 mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Heart className="h-5 w-5 text-rose-600" />
                <span className="font-semibold text-rose-900 dark:text-rose-300">We Understand Difficult Relationships</span>
              </div>
              <p className="text-rose-800 dark:text-rose-300 text-sm leading-relaxed">
                If your relationship is struggling, you may not feel safe sharing your honest thoughts and feelings with your partner yet. 
                You might fear judgement, conflict, or making things worse. That's completely normal and exactly why we've designed 
                our privacy system to give you a safe space to be completely honest without any risk of automatic disclosure.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">What You Can Express Privately</h3>
                <div className="space-y-2">
                  {[
                    "Honest feelings about relationship problems",
                    "Concerns you're not ready to share with your partner",
                    "Personal struggles affecting the relationship",
                    "Areas where you feel hurt, neglected, or misunderstood",
                    "Your true desires and needs in the relationship",
                    "Thoughts about the relationship's future"
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-teal-800 dark:text-teal-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">How This Helps You</h3>
                <div className="space-y-2">
                  {[
                    "Get professional guidance without relationship pressure",
                    "Process your feelings in a safe, judgement-free space",
                    "Receive coaching on how to approach difficult topics",
                    "Build confidence before having challenging conversations",
                    "Understand your patterns without fear of criticism",
                    "Develop strategies at your own pace"
                  ].map((benefit, index) => (
                    <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Shield className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-blue-800 dark:text-blue-300">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy Principles */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Our Four Privacy Principles
          </h2>
          
          <div className="space-y-8">
            {privacyPrinciples.map((principle, index) => {
              const IconComponent = principle.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {principle.principle}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{principle.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-3">
                      {principle.details.map((detail, detailIndex) => (
                        <div key={detailIndex} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Data Usage Table */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Your Information is Used and Protected
            </h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Data Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Usage</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Sharing</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Your Control</th>
                  </tr>
                </thead>
                <tbody>
                  {dataUsage.map((data, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900 dark:text-white">{data.category}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">{data.storage}</div>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">{data.usage}</td>
                      <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">{data.sharing}</td>
                      <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">{data.retention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Consent Settings */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Your Privacy Control Settings
            </h2>
            
            <div className="space-y-4">
              {consentOptions.map((option, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{option.setting}</h3>
                      <p className="text-gray-700 dark:text-gray-300 text-sm">{option.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className={`text-sm px-3 py-1 rounded-full ${
                        option.default === 'Enabled' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                      }`}>
                        {option.default}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{option.canChange}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security Measures */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Technical Security Measures
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              {securityMeasures.map((measure, index) => (
                <div key={index} className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-green-800 dark:text-green-300">{measure}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Your Rights */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Privacy Rights
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">You Have the Right To:</h3>
                <div className="space-y-3">
                  {[
                    "Access all data we have about you",
                    "Correct any inaccurate information",
                    "Delete your account and all associated data",
                    "Change your privacy settings at any time",
                    "Export your data in a readable format",
                    "Withdraw consent for any data processing"
                  ].map((right, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Shield className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{right}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">We Will Never:</h3>
                <div className="space-y-3">
                  {[
                    "Share your data with third parties for marketing",
                    "Sell your personal information to anyone",
                    "Share your responses with your partner without consent",
                    "Use your data for purposes other than helping your relationship",
                    "Keep your data after you request deletion",
                    "Pressure you to share more than you're comfortable with"
                  ].map((never, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{never}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="mb-12">
          <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800 text-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Questions About Your Privacy?
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Our privacy team is here to answer any questions about how your information is protected and used.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:privacy@poojabharat.com"
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Contact Privacy Team
              </a>
              <button
                onClick={() => navigate('/register')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                I'm Ready to Start My Assessment
              </button>
            </div>
          </div>
        </section>

        {/* Last Updated */}
        <section>
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="mt-2">
              We will notify you of any changes to this privacy policy via email and through your dashboard.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
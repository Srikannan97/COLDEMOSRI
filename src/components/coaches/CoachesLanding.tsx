import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, BarChart3, Users, Target, MessageCircle, Calendar, ArrowRight } from 'lucide-react';

const CoachesLanding: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="logo logo--on-light">
                <img 
                  src="/PBlogoBlack.png" 
                  alt="PoojaBharat" 
                  className="h-6 sm:h-8 w-auto"
                />
              </div>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center space-x-2">
                <Heart className="h-6 w-6 text-teal-600" />
                <span className="text-lg font-bold text-gray-900">HeartConnect Pro</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.location.href = 'https://connect.poojabharat.com'}
                className="text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
              >
                Therapy Portal
              </button>
              <button
                onClick={() => window.location.href = 'https://support.poojabharat.com'}
                className="text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
              >
                Marketing Portal
              </button>
              <button
                onClick={() => navigate('/coach/login')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg transition-colors duration-200 font-medium"
              >
                Coach Login
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Professional
              <span className="text-teal-600 block">Couples Therapy</span>
              <span className="text-gray-700">Management</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto mb-8">
              Comprehensive platform for relationship coaches to manage clients, track progress, 
              and deliver personalized coaching experiences with automated insights and analytics.
            </p>
            
            {/* Professional Access Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-2xl mx-auto mb-8">
              <h3 className="font-semibold text-blue-900 mb-2">Professional Access Only</h3>
              <p className="text-blue-800 text-sm mb-4">
                This portal is for certified relationship coaches and therapists. If you already have an account, 
                click the login button below. New coach accounts must be created by system administrators.
              </p>
              <div className="text-xs text-blue-700">
                <p><strong>Authorized Coaches:</strong></p>
                <p>• Pooja Sethi (poojaset@gmail.com)</p>
                <p>• Bharat Consultant (bharat.consultant@gmail.com)</p>
                <p>• System Admin (support@poojabharat.com)</p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/coach/login')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2 mx-auto"
            >
              Access Coach Dashboard
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Powerful Tools for Professional Coaches
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: 'Client Management',
                description: 'Manage multiple couples with risk-based prioritization and comprehensive progress tracking.'
              },
              {
                icon: BarChart3,
                title: 'Analytics Dashboard',
                description: 'Deep insights into couple progress, assessment completion, and intervention effectiveness.'
              },
              {
                icon: Target,
                title: 'Automated Coaching Plans',
                description: 'AI-generated personalized coaching plans based on comprehensive relationship assessments.'
              },
              {
                icon: MessageCircle,
                title: 'Individual Partner Communication',
                description: 'Direct messaging with each partner separately for targeted guidance and support.'
              },
              {
                icon: Calendar,
                title: 'Session Management',
                description: 'Schedule, track, and manage therapy sessions with integrated progress monitoring.'
              },
              {
                icon: Heart,
                title: 'Spiritual Insights Integration',
                description: 'Optional palmistry, astrology, and numerology insights when clients consent.'
              }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-4">
                    <IconComponent className="h-6 w-6 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Practice?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join professional coaches using HeartConnect Pro to deliver exceptional results for their clients.
          </p>
          <button
            onClick={() => navigate('/coach/login')}
            className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-lg transition-colors duration-200 font-semibold text-lg"
          >
            Get Started Today
          </button>
        </div>
      </section>
    </div>
  );
};

export default CoachesLanding;
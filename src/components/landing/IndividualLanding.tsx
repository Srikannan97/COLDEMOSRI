import React from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  Brain, 
  Heart, 
  Sparkles, 
  TrendingUp,
  Shield,
  Star,
  ArrowRight,
  CheckCircle,
  Eye,
  Target,
  Lightbulb
} from 'lucide-react';

export const IndividualLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-baltic-50 via-white to-coral-50">
      {/* Floating elements for visual appeal */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-sky-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-coral-200 rounded-full opacity-30 animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-baltic-200 rounded-full opacity-25 animate-pulse delay-500"></div>
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200 mb-6">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
              Free Personality Assessment • No Credit Card Required
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Discover Your
              <span className="text-baltic-600 block">True Self</span>
              <span className="text-coral-500 block">Unlock Your Potential</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Gain deep insights into your personality, emotional patterns, and relationship style 
              through <span className="font-semibold text-baltic-600">research-based analysis and spiritual wisdom</span>.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/assessment?source=individual_landing">
                <button 
                  onClick={() => {
                    sessionStorage.setItem('landingSource', 'individual');
                    sessionStorage.setItem('journeyIntent', 'individual');
                  }}
                  className="group bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                  Start Your Journey
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </Link>
              <Link to="/">
                <button className="border-2 border-gray-300 hover:border-baltic-600 text-gray-700 hover:text-baltic-600 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg">
                  Learn How It Works
                </button>
              </Link>
            </div>
            
            <p className="text-sm text-gray-500 mt-4">
              Free personality assessment • No credit card required
            </p>
          </div>
        </div>
      </section>

      {/* What You'll Discover */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What You'll Discover About Yourself
            </h2>
            <p className="text-xl text-gray-600">
              Our comprehensive analysis reveals insights you've never had before
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-baltic-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-baltic-100 rounded-full flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-baltic-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Personality Profile</h3>
              <p className="text-gray-600 mb-4">
                Understand your core traits, strengths, and growth areas through advanced psychological assessment.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Big 5 personality traits</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Emotional intelligence score</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Communication style</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-coral-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-coral-100 rounded-full flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-coral-500" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Relationship Patterns</h3>
              <p className="text-gray-600 mb-4">
                Learn about your attachment style, love languages, and ideal relationship dynamics.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Attachment style analysis</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Love language preferences</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Conflict resolution style</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-sky-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-sky-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Spiritual Insights</h3>
              <p className="text-gray-600 mb-4">
                Explore deeper dimensions of your personality through ancient wisdom and modern analysis.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Palmistry analysis</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Numerology profile</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Astrological insights</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-baltic-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Your Journey to Self-Discovery
            </h2>
            <p className="text-xl text-gray-600">
              Simple steps to profound insights
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="flex gap-4 bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Take the Assessment</h3>
                  <p className="text-gray-600">
                    Complete our comprehensive 20-minute assessment covering personality, values, and preferences.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Add Spiritual Dimensions</h3>
                  <p className="text-gray-600">
                    Optionally enhance your profile with palmistry photos, birth details, and handwriting samples.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Receive Your Analysis</h3>
                  <p className="text-gray-600">
                    Get your detailed personality report with research-based insights and personalised recommendations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-gray-900">Track Your Growth</h3>
                  <p className="text-gray-600">
                    Monitor your personal development journey with ongoing insights and growth recommendations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Transform Your Life with Self-Knowledge
            </h2>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-baltic-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Eye className="w-5 h-5 text-baltic-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Self-Awareness</h3>
                  <p className="text-gray-600 text-sm">
                    Understand your true motivations, fears, and desires
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-coral-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Target className="w-5 h-5 text-coral-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Better Decisions</h3>
                  <p className="text-gray-600 text-sm">
                    Make choices aligned with your authentic self
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Heart className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Healthier Relationships</h3>
                  <p className="text-gray-600 text-sm">
                    Build stronger connections by understanding yourself
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Personal Growth</h3>
                  <p className="text-gray-600 text-sm">
                    Identify and work on areas for development
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Career Clarity</h3>
                  <p className="text-gray-600 text-sm">
                    Find work that aligns with your strengths
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Emotional Resilience</h3>
                  <p className="text-gray-600 text-sm">
                    Build coping strategies based on your patterns
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-baltic-600 to-baltic-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Ready to Meet the Real You?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Join thousands discovering their authentic selves through our comprehensive analysis
          </p>
          <Link to="/assessment?source=individual_landing">
            <button 
              onClick={() => {
                sessionStorage.setItem('landingSource', 'individual');
                sessionStorage.setItem('journeyIntent', 'individual');
              }}
              className="bg-white text-baltic-600 hover:bg-gray-100 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Start Free Assessment
              <ArrowRight className="h-5 w-5" />
            </button>
          </Link>
          <div className="mt-8 flex items-center justify-center space-x-6 text-white/80">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>No credit card</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>20-min assessment</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>Instant results</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center text-center">
            <div>
              <div className="text-2xl font-bold text-baltic-600">50K+</div>
              <div className="text-sm text-gray-600">Profiles Analyzed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-baltic-600">4.8/5</div>
              <div className="text-sm text-gray-600">User Rating</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-baltic-600">92%</div>
              <div className="text-sm text-gray-600">Accuracy Rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-baltic-600">100%</div>
              <div className="text-sm text-gray-600">Private & Secure</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
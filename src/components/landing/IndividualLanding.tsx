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
  ChevronRight,
  Check,
  Eye,
  Target,
  Lightbulb
} from 'lucide-react';
import { Button } from '../ui/button';

export const IndividualLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-2 bg-purple-100 rounded-full mb-4">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Discover Your True Self
              <span className="block text-purple-600 mt-2">Unlock Your Potential</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Gain deep insights into your personality, emotional patterns, and relationship style 
              through AI-powered analysis and spiritual wisdom.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup?type=individual">
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg">
                  Start Your Journey
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/learn-more">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
                  Learn How It Works
                </Button>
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What You'll Discover About Yourself
            </h2>
            <p className="text-xl text-gray-600">
              Our comprehensive analysis reveals insights you've never had before
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-purple-50 to-white p-8 rounded-xl border border-purple-100">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Personality Profile</h3>
              <p className="text-gray-600 mb-4">
                Understand your core traits, strengths, and growth areas through advanced psychological assessment.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Big 5 personality traits</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Emotional intelligence score</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Communication style</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-white p-8 rounded-xl border border-pink-100">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Relationship Patterns</h3>
              <p className="text-gray-600 mb-4">
                Learn about your attachment style, love languages, and ideal relationship dynamics.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Attachment style analysis</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Love language preferences</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Conflict resolution style</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-white p-8 rounded-xl border border-indigo-100">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Spiritual Insights</h3>
              <p className="text-gray-600 mb-4">
                Explore deeper dimensions of your personality through ancient wisdom and modern analysis.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Palmistry analysis</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Numerology profile</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-1" />
                  <span>Astrological insights</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Journey to Self-Discovery
            </h2>
            <p className="text-xl text-gray-600">
              Simple steps to profound insights
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Take the Assessment</h3>
                  <p className="text-gray-600">
                    Complete our comprehensive 20-minute assessment covering personality, values, and preferences.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Add Spiritual Dimensions</h3>
                  <p className="text-gray-600">
                    Optionally enhance your profile with palmistry photos, birth details, and handwriting samples.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Receive Your Analysis</h3>
                  <p className="text-gray-600">
                    Get your detailed personality report with AI-powered insights and personalized recommendations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Track Your Growth</h3>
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Transform Your Life with Self-Knowledge
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start space-x-4">
              <Eye className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Self-Awareness</h3>
                <p className="text-gray-600 text-sm">
                  Understand your true motivations, fears, and desires
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Target className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Better Decisions</h3>
                <p className="text-gray-600 text-sm">
                  Make choices aligned with your authentic self
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Heart className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Healthier Relationships</h3>
                <p className="text-gray-600 text-sm">
                  Build stronger connections by understanding yourself
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <TrendingUp className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Personal Growth</h3>
                <p className="text-gray-600 text-sm">
                  Identify and work on areas for development
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Lightbulb className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Career Clarity</h3>
                <p className="text-gray-600 text-sm">
                  Find work that aligns with your strengths
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Shield className="w-8 h-8 text-purple-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1">Emotional Resilience</h3>
                <p className="text-gray-600 text-sm">
                  Build coping strategies based on your patterns
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Meet the Real You?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands discovering their authentic selves through our comprehensive analysis
          </p>
          <Link to="/signup?type=individual">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-6 text-lg">
              Start Free Assessment
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <div className="mt-8 flex items-center justify-center space-x-6 text-white/80">
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>No credit card</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>20-min assessment</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>Instant results</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">50K+</div>
              <div className="text-sm text-gray-600">Profiles Analyzed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">4.8/5</div>
              <div className="text-sm text-gray-600">User Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">92%</div>
              <div className="text-sm text-gray-600">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">100%</div>
              <div className="text-sm text-gray-600">Private & Secure</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
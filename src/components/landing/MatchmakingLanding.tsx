import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Users, 
  Sparkles, 
  Shield,
  Star,
  ArrowRight,
  CheckCircle,
  Search,
  UserPlus,
  MessageCircle,
  Zap,
  Target,
  Brain
} from 'lucide-react';

export const MatchmakingLanding: React.FC = () => {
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
              Join Free • Find Meaningful Connections
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Find Your
              <span className="text-baltic-600 block">Perfect Match</span>
              <span className="text-coral-500 block">Through Deep Compatibility</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Go beyond surface-level dating. Our research-based system analyzes <span className="font-semibold text-baltic-600">personality, values, 
              life goals, and spiritual alignment</span> to find your truly compatible partner.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/assessment">
                <button className="group bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                  Start Finding Your Match
                  <Heart className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </Link>
              <Link to="/">
                <button className="border-2 border-gray-300 hover:border-baltic-600 text-gray-700 hover:text-baltic-600 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg">
                  View Success Stories
                </button>
              </Link>
            </div>
            
            <p className="text-sm text-gray-500 mt-4">
              Join free • Find meaningful connections • No superficial swiping
            </p>
          </div>
        </div>
      </section>

      {/* Why It's Different */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Dating Apps Failed You? We're Different.
            </h2>
            <p className="text-xl text-gray-600">
              Real compatibility based on psychology, not just photos
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-baltic-100 rounded-full flex items-center justify-center">
                  <Brain className="w-5 h-5 text-baltic-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-900">Deep Psychological Matching</h3>
                  <p className="text-gray-600">
                    Our research-based system analyzes 76 dimensions of compatibility including personality traits, 
                    communication styles, and emotional patterns.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-coral-100 rounded-full flex items-center justify-center">
                  <Target className="w-5 h-5 text-coral-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-900">Values & Life Goals Alignment</h3>
                  <p className="text-gray-600">
                    Match with people who share your vision for the future, from family planning 
                    to career ambitions and lifestyle preferences.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-900">Spiritual & Cultural Harmony</h3>
                  <p className="text-gray-600">
                    Consider deeper dimensions like spiritual beliefs, cultural values, 
                    and life philosophy for lasting compatibility.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-gray-900">Verified & Serious Members</h3>
                  <p className="text-gray-600">
                    Every member completes comprehensive assessments. No fake profiles, 
                    no games—just people serious about finding love.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-baltic-600 mb-2">87%</div>
                <p className="text-gray-600">Match Success Rate</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-gradient-to-br from-baltic-50 to-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">3.2x</div>
                  <p className="text-sm text-gray-600">More Meaningful Connections</p>
                </div>
                <div className="bg-gradient-to-br from-coral-50 to-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">91%</div>
                  <p className="text-sm text-gray-600">Report Better Matches</p>
                </div>
                <div className="bg-gradient-to-br from-sky-50 to-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">2-3</div>
                  <p className="text-sm text-gray-600">Quality Matches Weekly</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">6mo</div>
                  <p className="text-sm text-gray-600">Avg. Time to Relationship</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-baltic-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Your Journey to True Love
            </h2>
            <p className="text-xl text-gray-600">
              A scientific approach to finding your soulmate
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold shadow-lg">
                1
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Complete Profile</h3>
              <p className="text-gray-600 text-sm">
                Take our comprehensive assessment covering personality, values, and relationship preferences
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold shadow-lg">
                2
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Research-Based Analysis</h3>
              <p className="text-gray-600 text-sm">
                Our research-based system analyzes your profile across 76 compatibility dimensions
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold shadow-lg">
                3
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Receive Matches</h3>
              <p className="text-gray-600 text-sm">
                Get introduced to highly compatible partners with detailed compatibility reports
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold shadow-lg">
                4
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Connect Deeply</h3>
              <p className="text-gray-600 text-sm">
                Start meaningful conversations with guided prompts and relationship insights
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Intelligent Matchmaking Features
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-baltic-100 hover:shadow-xl transition-shadow">
              <Search className="w-10 h-10 text-baltic-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Smart Filtering</h3>
              <p className="text-gray-600 text-sm mb-4">
                Set preferences for age, location, education, lifestyle, and more. Our system ensures matches meet your criteria.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Location & distance preferences</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Education & career filters</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Lifestyle compatibility</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-coral-100 hover:shadow-xl transition-shadow">
              <Zap className="w-10 h-10 text-coral-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Compatibility Scores</h3>
              <p className="text-gray-600 text-sm mb-4">
                See detailed compatibility breakdowns for each match across multiple dimensions.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Overall compatibility percentage</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Domain-specific scores</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Growth potential analysis</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-sky-100 hover:shadow-xl transition-shadow">
              <MessageCircle className="w-10 h-10 text-sky-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-gray-900">Guided Connection</h3>
              <p className="text-gray-600 text-sm mb-4">
                Break the ice with personalized conversation starters based on shared interests.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Personalized ice breakers</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Video date scheduling</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-gray-700">Relationship coaching tips</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-coral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Real Love Stories
            </h2>
            <p className="text-xl text-gray-600">
              Thousands have found their perfect match
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-gray-600 mb-4">
                "After years on dating apps, I finally found someone who truly understands me. 
                The compatibility analysis was spot-on!"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-baltic-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold text-gray-900">Sarah & Michael</div>
                  <div className="text-sm text-gray-500">Engaged after 8 months</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-gray-600 mb-4">
                "The depth of matching here is incredible. We connected on values and life goals, 
                not just surface attraction."
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-coral-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold text-gray-900">David & Emma</div>
                  <div className="text-sm text-gray-500">Together 1.5 years</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-gray-600 mb-4">
                "I was skeptical at first, but the research-based matching really knows what it's doing. 
                Found my soulmate in just 3 months!"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-sky-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold text-gray-900">Alex & Jordan</div>
                  <div className="text-sm text-gray-500">Married last month</div>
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
            Stop Swiping. Start Connecting.
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Join thousands finding meaningful relationships through deep compatibility matching
          </p>
          <Link to="/assessment">
            <button className="bg-white text-baltic-600 hover:bg-gray-100 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Find Your Perfect Match
              <Heart className="h-5 w-5" />
            </button>
          </Link>
          <div className="mt-8 flex items-center justify-center space-x-6 text-white/80">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>Free to join</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>No fake profiles</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span>Research-based matching</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
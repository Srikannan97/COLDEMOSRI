import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Users, 
  Sparkles, 
  Shield,
  Star,
  ChevronRight,
  Check,
  Search,
  UserPlus,
  MessageCircle,
  Zap,
  Target,
  Brain
} from 'lucide-react';
import { Button } from '../ui/button';

export const MatchmakingLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-2 bg-rose-100 rounded-full mb-4">
              <Heart className="w-6 h-6 text-rose-600" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Find Your Perfect Match
              <span className="block text-rose-600 mt-2">Through Deep Compatibility</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Go beyond surface-level dating. Our AI analyzes personality, values, life goals, 
              and spiritual alignment to find your truly compatible partner.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup?type=matchmaking">
                <Button size="lg" className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-6 text-lg">
                  Start Finding Your Match
                  <Heart className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/success-stories">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
                  View Success Stories
                </Button>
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Dating Apps Failed You? We're Different.
            </h2>
            <p className="text-xl text-gray-600">
              Real compatibility based on psychology, not just photos
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Deep Psychological Matching</enderh3>
                  <p className="text-gray-600">
                    Our AI analyzes 76 dimensions of compatibility including personality traits, 
                    communication styles, and emotional patterns.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Values & Life Goals Alignment</h3>
                  <p className="text-gray-600">
                    Match with people who share your vision for the future, from family planning 
                    to career ambitions and lifestyle preferences.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Spiritual & Cultural Harmony</h3>
                  <p className="text-gray-600">
                    Consider deeper dimensions like spiritual beliefs, cultural values, 
                    and life philosophy for lasting compatibility.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Verified & Serious Members</h3>
                  <p className="text-gray-600">
                    Every member completes comprehensive assessments. No fake profiles, 
                    no games—just people serious about finding love.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-8 rounded-2xl">
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-rose-600 mb-2">87%</div>
                <p className="text-gray-600">Match Success Rate</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">3.2x</div>
                  <p className="text-sm text-gray-600">More Meaningful Connections</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">91%</div>
                  <p className="text-sm text-gray-600">Report Better Matches</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">2-3</div>
                  <p className="text-sm text-gray-600">Quality Matches Weekly</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-2xl font-semibold text-gray-900">6mo</div>
                  <p className="text-sm text-gray-600">Avg. Time to Relationship</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Journey to True Love
            </h2>
            <p className="text-xl text-gray-600">
              A scientific approach to finding your soulmate
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Complete Profile</h3>
              <p className="text-gray-600 text-sm">
                Take our comprehensive assessment covering personality, values, and relationship preferences
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">AI Analysis</h3>
              <p className="text-gray-600 text-sm">
                Our AI analyzes your profile across 76 compatibility dimensions
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Receive Matches</h3>
              <p className="text-gray-600 text-sm">
                Get introduced to highly compatible partners with detailed compatibility reports
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="font-semibold mb-2">Connect Deeply</h3>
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Intelligent Matchmaking Features
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-rose-50 to-white p-6 rounded-xl border border-rose-100">
              <Search className="w-10 h-10 text-rose-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Smart Filtering</h3>
              <p className="text-gray-600 text-sm mb-4">
                Set preferences for age, location, education, lifestyle, and more. Our AI ensures matches meet your criteria.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Location & distance preferences</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Education & career filters</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Lifestyle compatibility</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-white p-6 rounded-xl border border-pink-100">
              <Zap className="w-10 h-10 text-pink-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Compatibility Scores</h3>
              <p className="text-gray-600 text-sm mb-4">
                See detailed compatibility breakdowns for each match across multiple dimensions.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Overall compatibility percentage</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Domain-specific scores</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Growth potential analysis</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-white p-6 rounded-xl border border-purple-100">
              <MessageCircle className="w-10 h-10 text-purple-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Guided Connection</h3>
              <p className="text-gray-600 text-sm mb-4">
                Break the ice with AI-suggested conversation starters based on shared interests.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Personalized ice breakers</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Video date scheduling</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Relationship coaching tips</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Real Love Stories
            </h2>
            <p className="text-xl text-gray-600">
              Thousands have found their perfect match
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm">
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
                <div className="w-10 h-10 bg-rose-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold">Sarah & Michael</div>
                  <div className="text-sm text-gray-500">Engaged after 8 months</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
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
                <div className="w-10 h-10 bg-rose-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold">David & Emma</div>
                  <div className="text-sm text-gray-500">Together 1.5 years</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-gray-600 mb-4">
                "I was skeptical at first, but the AI really knows what it's doing. 
                Found my soulmate in just 3 months!"
              </p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-rose-100 rounded-full mr-3"></div>
                <div>
                  <div className="font-semibold">Alex & Jordan</div>
                  <div className="text-sm text-gray-500">Married last month</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-rose-600 to-pink-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Stop Swiping. Start Connecting.
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands finding meaningful relationships through deep compatibility matching
          </p>
          <Link to="/signup?type=matchmaking">
            <Button size="lg" className="bg-white text-rose-600 hover:bg-gray-100 px-8 py-6 text-lg">
              Find Your Perfect Match
              <Heart className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <div className="mt-8 flex items-center justify-center space-x-6 text-white/80">
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>Free to join</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>No fake profiles</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>AI-powered matching</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Users, 
  MessageCircle, 
  TrendingUp,
  Shield,
  Star,
  ChevronRight,
  Check,
  Activity,
  Target,
  Sparkles,
  Calendar,
  Video,
  Brain
} from 'lucide-react';
import { Button } from '../ui/button';

export const CouplesLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-baltic-50 via-white to-coral-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-2 bg-baltic-100 rounded-full mb-4">
              <Heart className="w-6 h-6 text-baltic-600" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Strengthen Your Relationship
              <span className="block text-baltic-600 mt-2">With Research-Based Insights</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Get professional relationship coaching at a fraction of the cost. 
              Understand each other better, resolve conflicts, and build a stronger bond.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/assessment">
                <button className="group bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                  Start Your Journey Together
                  <Users className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </Link>
              <Link to="/">
                <button className="border-2 border-gray-300 hover:border-baltic-600 text-gray-700 hover:text-baltic-600 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg">
                  See How It Works
                </button>
              </Link>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              Free relationship assessment • Both partners participate • Results in 30 minutes
            </p>
          </div>
        </div>
      </section>

      {/* Problems We Solve */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Every Relationship Faces Challenges
            </h2>
            <p className="text-xl text-gray-600">
              We help you overcome them together
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-coral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-coral-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Communication Breakdown</h3>
              <p className="text-gray-600 text-sm">
                Learn each other's communication styles and bridge the gap in understanding
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-sky-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Recurring Conflicts</h3>
              <p className="text-gray-600 text-sm">
                Identify root causes and develop healthy conflict resolution strategies
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-baltic-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Lost Connection</h3>
              <p className="text-gray-600 text-sm">
                Rekindle intimacy and rediscover what brought you together
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-coral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-coral-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Different Life Goals</h3>
              <p className="text-gray-600 text-sm">
                Align your visions and create a shared path forward
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-baltic-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-baltic-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Trust Issues</h3>
              <p className="text-gray-600 text-sm">
                Rebuild trust and create a secure foundation for your relationship
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-sky-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Work-Life Balance</h3>
              <p className="text-gray-600 text-sm">
                Find harmony between career demands and relationship needs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Path to a Stronger Relationship
            </h2>
            <p className="text-xl text-gray-600">
              Professional guidance made simple and accessible
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Both Partners Join</h3>
                  <p className="text-gray-600">
                    Create your couple profile using a unique pair code. Both partners complete individual assessments privately.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Complete Assessment Together</h3>
                  <p className="text-gray-600">
                    Answer questions about your relationship across 22 key areas including communication, intimacy, finances, and future goals.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Get Your Relationship Report</h3>
                  <p className="text-gray-600">
                    Receive detailed insights about your strengths, growth areas, and personalized recommendations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Work with Research-Based Coach</h3>
                  <p className="text-gray-600">
                    Get daily exercises, weekly check-ins, and continuous support from your research-based relationship coach.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-baltic-600 text-white rounded-full flex items-center justify-center font-bold">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">Optional: Connect with Human Coach</h3>
                  <p className="text-gray-600">
                    When you need extra support, schedule affordable sessions with certified relationship coaches.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need to Thrive Together
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-baltic-50 to-white p-8 rounded-2xl shadow-lg border border-baltic-100">
              <Brain className="w-10 h-10 text-baltic-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Research-Based Relationship Coach</h3>
              <p className="text-gray-600 mb-4">
                24/7 support with personalized guidance based on your unique dynamics.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Daily relationship tips</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Conflict resolution help</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Growth tracking</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-sky-50 to-white p-8 rounded-2xl shadow-lg border border-sky-100">
              <TrendingUp className="w-10 h-10 text-sky-600 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Progress Dashboard</h3>
              <p className="text-gray-600 mb-4">
                Track your relationship health and see improvements over time.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Relationship health score</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Goal achievement tracking</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Milestone celebrations</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-coral-50 to-white p-8 rounded-2xl shadow-lg border border-coral-100">
              <Video className="w-10 h-10 text-coral-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Coaching Sessions</h3>
              <p className="text-gray-600 mb-4">
                Optional video sessions with certified relationship coaches.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Affordable pricing</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Flexible scheduling</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Session recordings</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Real Results for Real Couples
            </h2>
            <p className="text-xl text-gray-600">
              Based on data from thousands of couples using HeartConnect
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-baltic-600 mb-2">89%</div>
              <p className="text-gray-600">Report improved communication</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-baltic-600 mb-2">76%</div>
              <p className="text-gray-600">Reduced conflict frequency</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-baltic-600 mb-2">92%</div>
              <p className="text-gray-600">Feel more connected</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-baltic-600 mb-2">4.7/5</div>
              <p className="text-gray-600">Average satisfaction</p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl mx-auto">
            <div className="flex items-center mb-4">
              <Star className="w-5 h-5 text-yellow-500" />
              <Star className="w-5 h-5 text-yellow-500" />
              <Star className="w-5 h-5 text-yellow-500" />
              <Star className="w-5 h-5 text-yellow-500" />
              <Star className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-lg text-gray-700 mb-4">
              "HeartConnect saved our marriage. The insights helped us understand each other's perspectives 
              and the research-based coach guided us through our toughest conversations. We're stronger than ever."
            </p>
            <div className="flex items-center">
              <div className="w-12 h-12 bg-baltic-100 rounded-full mr-3"></div>
              <div>
                <div className="font-semibold">Mark & Jessica</div>
                <div className="text-sm text-gray-500">Together 12 years, using HeartConnect for 6 months</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free for Everyone */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Completely Free for Every Couple
            </h2>
            <p className="text-xl text-gray-600">
              Professional relationship support at no cost - our gift to help couples thrive
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-gradient-to-br from-baltic-50 to-white p-8 rounded-2xl shadow-lg border border-baltic-100">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  100% FREE • No Hidden Costs • No Credit Card Required
                </div>
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-center">Everything Included</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Complete relationship assessment</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Research-based coaching</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Personalized insights</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Progress tracking</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Daily exercises</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Spiritual insights</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Unlimited access</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span>Privacy protected</span>
                </div>
              </div>
              <div className="text-center mt-6">
                <p className="text-gray-600">
                  We believe every couple deserves access to quality relationship support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-baltic-600 to-coral-500 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Invest in Your Relationship Today
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of couples building stronger, happier relationships with HeartConnect
          </p>
          <Link to="/assessment">
            <button className="bg-white text-baltic-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2">
              Start Free Assessment
              <Heart className="w-5 h-5" />
            </button>
          </Link>
          <div className="mt-8 flex items-center justify-center space-x-6 text-white/80">
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>Both partners participate</span>
            </div>
            <div className="flex items-center">
              <Check className="w-5 h-5 mr-2" />
              <span>Results in 30 min</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
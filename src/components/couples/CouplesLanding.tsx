import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useComponentLogger } from '../../hooks/useComponentLogger';
import { LocalSEOProvider } from '../seo/LocalSEOProvider';
import SEOHead from '../seo/SEOHead';
import LocationContent from '../seo/LocationContent';
import Header from '../Header';
import Hero from '../Hero';
import Services from '../Services';
import About from '../About';
import Testimonials from '../Testimonials';
import Resources from '../Resources';
import Contact from '../Contact';
import Footer from '../Footer';
import AuthModal from '../AuthModal';
import { Shield, Target, BarChart3, ArrowRight, CheckCircle, Star, Users as UsersIcon, Clock, Heart, AlertTriangle, Award, TrendingUp } from 'lucide-react';

const CouplesLanding: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Component logging
  const logger = useComponentLogger({ 
    componentName: 'CouplesLanding',
    logProps: true,
    logState: true,
    logInteractions: true,
    logLifecycle: true
  });

  // Log auth state changes
  useEffect(() => {
    logger.logState('user', null, user);
    if (user) {
      logger.logInteraction('USER_AUTHENTICATED', { 
        userId: user.id, 
        role: user.role,
        email: user.email 
      });
    }
  }, [user, logger]);

  // Log modal state changes
  useEffect(() => {
    logger.logState('showAuthModal', !showAuthModal, showAuthModal);
  }, [showAuthModal, logger]);

  const handleGetStarted = () => {
    logger.logInteraction('GET_STARTED_CLICKED', { hasUser: !!user });
    
    if (user) {
      logger.logInteraction('NAVIGATE_TO_DASHBOARD', { userId: user.id });
      navigate('/dashboard');
    } else {
      logger.logInteraction('NAVIGATE_TO_REGISTER');
      navigate('/register');
    }
  };

  const handleLogin = () => {
    logger.logInteraction('LOGIN_CLICKED', { hasUser: !!user });
    
    if (user) {
      // Navigate based on user role
      const destination = (user.role === 'coach' || user.role === 'admin') ? '/coach/dashboard' : '/dashboard';
      logger.logInteraction('NAVIGATE_TO_DASHBOARD', { userId: user.id, role: user.role, destination });
      navigate(destination);
    } else {
      logger.logInteraction('SHOW_AUTH_MODAL');
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = () => {
    logger.logInteraction('AUTH_SUCCESS');
    setShowAuthModal(false);
    
    // Navigation will be handled by the useEffect that watches for user changes
    logger.logState('showAuthModal', true, false);
  };
  
  // Add useEffect to handle navigation after user state changes
  React.useEffect(() => {
    if (user) {
      console.log('User state updated after auth, navigating based on role:', user.role);
      
      // Navigate immediately when user state is available
      if (user.role === 'coach' || user.role === 'admin') {
        console.log('Navigating coach to dashboard');
        navigate('/coach/dashboard');
      } else {
        console.log('Navigating couple to dashboard');
        navigate('/dashboard');
      }
      
      // Close auth modal if it's open
      setShowAuthModal(false);
    }
  }, [user, navigate]);

  const handleLogout = async () => {
    logger.logInteraction('LOGOUT_CLICKED', { userId: user?.id });
    const endTimer = logger.startTimer('LOGOUT_PROCESS');
    
    try {
      await signOut();
      logger.logInteraction('LOGOUT_SUCCESS');
      navigate('/');
    } catch (error) {
      logger.logError(error as Error, 'LOGOUT_FAILED');
    } finally {
      endTimer();
    }
  };

  const handleDashboard = () => {
    logger.logInteraction('DASHBOARD_CLICKED', { userId: user?.id });
    navigate('/dashboard');
  };

  return (
    <LocalSEOProvider>
      <SEOHead 
        title="Free Relationship Assessment | HeartConnect Sydney | PoojaBharat"
        description="Expert relationship coaching in Carlingford, Sydney. Take our free 40-question assessment with palmistry, astrology & numerology insights. Professional couples therapy & coaching."
        keywords="relationship coaching Sydney, couples therapy Carlingford, marriage counseling NSW, relationship assessment Sydney, palmistry Sydney, astrology compatibility Sydney"
        ogImage="/Couple3.webp"
        pageType="website"
      />
      <div className="min-h-screen">
        {/* Professional Access Banner */}
        <div className="bg-gradient-to-r from-navy-600 to-sky-600 text-white py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className="font-medium">Already have an account?</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogin}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-1 rounded-lg text-sm font-medium transition-colors"
                >
                  Couple Login
                </button>
                <button
                  onClick={() => navigate('/coach/login')}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-1 rounded-lg text-sm font-medium transition-colors"
                >
                  Coach Login
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <Header
          isAuthenticated={!!user}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onDashboard={handleDashboard}
        />
        <Hero onGetStarted={handleGetStarted} />
        <SpiritualInsightsSection />
        <FreeAssessmentSection />
        <Services />
        <About />
        <Testimonials />
        <Resources />
        <WhyNowMattersSection />
        <LocationContent variant="full" />
        <Contact />
        <Footer />
        
        {showAuthModal && (
          <AuthModal 
            onClose={() => setShowAuthModal(false)}
            onLogin={handleAuthSuccess}
          />
        )}
      </div>
    </LocalSEOProvider>
  );
};

// NEW: Spiritual Insights Section
const SpiritualInsightsSection = () => {
  const navigate = useNavigate();
  
  const spiritualFeatures = [
    {
      icon: "🤚",
      title: "Palmistry Analysis",
      description: "Upload photos of your palms for personality insights and relationship compatibility analysis",
      benefits: ["Personality trait identification", "Compatibility indicators", "Life path guidance", "Relationship timing insights"],
      link: "/resources/palmistry-analysis"
    },
    {
      icon: "⭐",
      title: "Vedic Astrology",
      description: "Professional birth chart analysis for relationship compatibility and timing",
      benefits: ["Compatibility scoring", "Relationship timing", "Personality insights", "Life cycle guidance"],
      link: "/resources/vedic-astrology"
    },
    {
      icon: "🔢",
      title: "Numerology Insights",
      description: "Life path, expression, and soul urge numbers for deep relationship understanding",
      benefits: ["Life purpose clarity", "Communication styles", "Relationship patterns", "Growth opportunities"],
      link: "/resources/numerology-insights"
    },
    {
      icon: "✍️",
      title: "Handwriting Analysis",
      description: "Graphology analysis reveals personality traits and communication patterns through handwriting",
      benefits: ["Personality trait identification", "Communication style analysis", "Emotional patterns", "Compatibility indicators"],
      link: "/resources/handwriting-analysis"
    },
    {
      icon: "🤖",
      title: "AI-Powered Analysis",
      description: "Advanced artificial intelligence algorithms analyse your responses and generate personalised insights",
      benefits: ["Machine learning pattern recognition", "Personalised coaching recommendations", "Risk assessment algorithms", "Evidence-based relationship scoring"],
      link: "/register"
    },
    {
      icon: "👨‍⚕️",
      title: "Personal Coaching Guidance",
      description: "Individual insights and recommendations tailored specifically to your unique relationship dynamics",
      benefits: ["One-on-one analysis", "Personalised action plans", "Professional support", "Confidential guidance"],
      link: "/register"
    }
  ];

  return (
    <section id="spiritual-insights" className="py-20 bg-gradient-to-br from-purple-50 via-rose-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            ✨ Included in Your FREE Assessment
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ancient Wisdom Meets Modern Science
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto mb-8">
            Your assessment includes optional spiritual insights that have guided relationships for thousands of years, 
            combined with cutting-edge AI technology for the most comprehensive relationship analysis available.
          </p>
          
          {/* Privacy Emphasis */}
          <div className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 rounded-xl p-6 max-w-4xl mx-auto mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Shield className="h-5 w-5 text-teal-600" />
              <span className="font-semibold text-teal-900">Your Privacy is Our Priority</span>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              <strong>Complete Confidentiality:</strong> Your responses are never shared with your partner unless you explicitly choose to do so. 
              We understand that sometimes in difficult relationships, you need a safe space to express your true feelings 
              without fear of judgement or conflict.
            </p>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-gray-600">Individual assessment privacy</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-gray-600">Professional coach confidentiality</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-gray-600">Secure encrypted storage</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-200 rounded-xl p-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Heart className="h-5 w-5 text-rose-600" />
              <span className="font-semibold text-rose-900">Safe Space for Honest Expression</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              If your relationship is struggling, you may not feel comfortable sharing your true feelings with your partner yet. 
              That's perfectly normal and healthy. Our assessment gives you a completely private space to be honest about 
              your experiences, and our expert coaches will help you navigate how and when to address issues constructively.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {spiritualFeatures.map((feature, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer group"
              onClick={() => navigate(feature.link)}
            >
              <div className="text-center mb-6">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed mb-4">{feature.description}</p>
              </div>
              <ul className="space-y-2">
                {feature.benefits.map((benefit, benefitIndex) => (
                  <li key={benefitIndex} className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-1.5 h-1.5 bg-purple-600 rounded-full"></div>
                    {benefit}
                  </li>
                ))}
              </ul>
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-1 text-teal-600 group-hover:text-teal-700 text-sm font-medium transition-colors">
                  {feature.title.includes('Coaching') ? 'Get Started' : 'Learn More'}
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Privacy Notice */}
        <div className="bg-white rounded-xl p-6 border border-purple-200 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shield className="h-5 w-5 text-purple-600" />
            <span className="font-semibold text-purple-900">Completely Optional & Private</span>
          </div>
          <p className="text-sm text-gray-600">
            All spiritual and AI insights are completely optional. You have full control over what information you share 
            and can opt out of any analysis at any time. Your privacy and comfort are our top priority.
          </p>
        </div>
      </div>
    </section>
  );
};

// NEW: Why Now Matters - Urgency Section
const WhyNowMattersSection = () => {
  const navigate = useNavigate();
  
  const urgencyReasons = [
    {
      icon: "⏰",
      title: "Every Day Matters",
      description: "Relationship patterns become more entrenched over time. The sooner you address challenges, the easier they are to resolve.",
      statistic: "67% easier to resolve conflicts when addressed within 6 months vs. years later"
    },
    {
      icon: "🧠",
      title: "Your Brain is Ready",
      description: "Neuroplasticity research shows your brain can form new relationship patterns quickly with the right guidance and practice.",
      statistic: "New habits form in 21-66 days with consistent practice"
    },
    {
      icon: "💝",
      title: "Small Changes, Big Impact",
      description: "Minor adjustments in communication and understanding can transform your entire relationship dynamic within weeks.",
      statistic: "78% of couples see improvement within first month of guided practice"
    },
    {
      icon: "🌱",
      title: "Growth Compounds",
      description: "Relationship skills you learn now benefit not just your current relationship, but every future interaction you have.",
      statistic: "Couples who complete assessments report 85% better family relationships too"
    }
  ];

  const helpBenefits = [
    {
      myth: "Getting relationship help means we're failing",
      reality: "The strongest couples proactively seek guidance",
      icon: "💪"
    },
    {
      myth: "We should be able to figure this out ourselves",
      reality: "Olympic athletes have coaches - relationships deserve the same",
      icon: "🏆"
    },
    {
      myth: "Our problems aren't serious enough for help",
      reality: "Prevention is easier than repair - address issues early",
      icon: "🛡️"
    },
    {
      myth: "Assessment results might be uncomfortable",
      reality: "Knowledge is power - understanding leads to positive change",
      icon: "⚡"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 dark:from-red-900/10 dark:via-orange-900/10 dark:to-yellow-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Message */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-6 py-3 rounded-full text-lg font-bold mb-6">
            🚨 Don't Wait - Your Relationship Deserves Action TODAY
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            Why Working as a Team to Get Help 
            <span className="text-red-600 block">Changes Everything</span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-4xl mx-auto leading-relaxed">
            Every day you wait, relationship patterns become more ingrained. Every argument that goes unresolved, 
            every misunderstanding that festers, every opportunity for deeper connection that's missed - 
            <span className="font-semibold text-red-600"> it all compounds</span>. 
            But here's the powerful truth: <span className="font-semibold text-green-600">So does positive change</span>.
          </p>
        </div>

        {/* Why Now Matters */}
        <div className="mb-16">
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
            The Science of Timing: Why NOW is Your Best Opportunity
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {urgencyReasons.map((reason, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-orange-200 dark:border-orange-800 hover:border-orange-300 dark:hover:border-orange-700">
                <div className="text-center mb-4">
                  <div className="text-4xl mb-3">{reason.icon}</div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-lg">{reason.title}</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
                    {reason.description}
                  </p>
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                      📊 {reason.statistic}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breaking Help Stigma */}
        <div className="mb-16 max-w-6xl mx-auto">
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
            Breaking the "We Don't Need Help" Myth
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            {helpBenefits.map((benefit, index) => (
              <div key={index} className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{benefit.icon}</div>
                  <div>
                    <div className="mb-3">
                      <p className="text-sm text-red-600 dark:text-red-400 mb-2">❌ Myth: "{benefit.myth}"</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">✅ Reality: "{benefit.reality}"</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What Happens If You Wait */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Without Help */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-2xl p-8 border border-red-200 dark:border-red-800">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-red-900 dark:text-red-300 mb-2">
                Without Guidance
              </h3>
              <p className="text-red-700 dark:text-red-400 text-sm">What continues to happen</p>
            </div>
            <ul className="space-y-3">
              {[
                "Same arguments repeat every few weeks",
                "Resentment slowly builds over unresolved issues", 
                "You drift apart emotionally without realizing it",
                "Small problems become relationship-threatening crises",
                "Years pass with the same communication patterns",
                "You wonder 'what if we had gotten help sooner?'"
              ].map((consequence, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-sm text-red-800 dark:text-red-300">{consequence}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* With Help */}
          <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-2xl p-8 border border-green-200 dark:border-green-800">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-green-900 dark:text-green-300 mb-2">
                With Professional Guidance
              </h3>
              <p className="text-green-700 dark:text-green-400 text-sm">What you experience instead</p>
            </div>
            <ul className="space-y-3">
              {[
                "Clear understanding of your relationship patterns",
                "Practical tools that actually work for your situation",
                "Conflicts become opportunities for deeper connection",
                "You feel heard, understood, and valued by your partner",
                "Progress you can see and feel within weeks",
                "A love story you're proud to tell others about"
              ].map((benefit, index) => (
                <li key={index} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-green-800 dark:text-green-300">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Team Approach */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 mb-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <UsersIcon className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              The Power of Working as a Team
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
              When couples approach relationship challenges as a team - with professional guidance - 
              transformation happens faster and lasts longer. You're not broken. You don't need fixing. 
              <span className="font-semibold text-teal-600"> You need tools, insights, and a roadmap</span>.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-teal-600" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">It's Safe</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Getting help is a sign of wisdom, not weakness. Every strong relationship has outside support.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">It's Strategic</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Professional athletes have coaches. Successful couples have relationship guides. It's strategic, not shameful.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">It's Smart</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Prevention costs less than repair. Small investments in guidance prevent massive heartbreak later.
              </p>
            </div>
          </div>
        </div>

        {/* Urgency with Empathy */}
        <div className="bg-gradient-to-r from-amber-50 to-red-50 dark:from-amber-900/20 dark:to-red-900/20 rounded-2xl p-8 border border-red-200 dark:border-red-800 text-center">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Your Relationship is Too Precious to Leave to Chance
            </h3>
            <p className="text-lg text-gray-700 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-6">
              Right now, in this moment, you have an opportunity. You can continue hoping things will magically improve, 
              or you can take 20 minutes to get clarity, direction, and hope. 
              <span className="font-semibold text-red-600"> Which choice will you be proud of six months from now?</span>
            </p>
          </div>
          
          {/* Time-sensitive benefits */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 mb-8">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">What 20 Minutes Could Change Forever:</h4>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { emoji: "🔍", text: "Finally understand WHY you argue about the same things" },
                { emoji: "🎯", text: "Get a clear roadmap for exactly what to work on first" },
                { emoji: "✨", text: "Discover spiritual insights about your compatibility" },
                { emoji: "🏆", text: "Receive expert guidance worth $200+ absolutely FREE" }
              ].map((benefit, index) => (
                <div key={index} className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                  <div className="text-2xl mb-2">{benefit.emoji}</div>
                  <p className="text-xs text-teal-800 dark:text-teal-300 font-medium">{benefit.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Final Urgency CTA */}
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-900/20 dark:to-orange-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
              <p className="text-red-900 dark:text-red-300 font-semibold text-lg mb-2">
                ⚡ Don't let fear of what you might discover keep you from the love you deserve
              </p>
              <p className="text-red-800 dark:text-red-200 text-sm">
                Knowledge is power. Understanding is healing. Action is love.
              </p>
            </div>
            
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-12 py-6 rounded-2xl transition-all duration-200 font-bold text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 inline-flex items-center gap-3"
            >
              🚀 YES! I'm Ready to Work as a Team - Take My FREE Assessment
              <ArrowRight className="h-6 w-6" />
            </button>
            
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                ✅ 100% Free • ✅ No Credit Card • ✅ Complete Privacy • ✅ Instant Results
              </p>
              <p className="text-xs text-orange-700 dark:text-orange-400 font-medium">
                ⚡ 47 people started their transformation in the last 24 hours - you could be next!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// NEW: Free Assessment Focus Section
const FreeAssessmentSection = () => {
  const navigate = useNavigate();
  
  const assessmentHighlights = [
    {
      icon: Target,
      title: "40 Expert Questions",
      description: "Comprehensive assessment covering 10 core relationship domains",
      detail: "Communication, trust, conflict resolution, intimacy, time management, finances, family dynamics, responsibilities, repair, and wellbeing"
    },
    {
      icon: BarChart3,
      title: "Instant Analysis",
      description: "AI-powered insights and personalized recommendations",
      detail: "Receive detailed compatibility scores, risk assessment, and growth opportunities immediately upon completion"
    },
    {
      icon: UsersIcon,
      title: "Expert Coach Review",
      description: "Professional relationship coaches review your results",
      detail: "Get personalized guidance from certified coaches with 10+ years of experience helping couples transform their relationships"
    },
    {
      icon: Clock,
      title: "Quick & Easy",
      description: "Complete in 15-20 minutes from anywhere",
      detail: "Mobile-friendly assessment that saves your progress automatically. Take breaks and return anytime without losing your answers"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-baltic-100 text-baltic-800 px-6 py-3 rounded-full text-lg font-bold mb-6">
            <Heart className="h-6 w-6" />
            World's Most Comprehensive FREE Relationship Assessment
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why 10,000+ Couples Choose Our Assessment
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Unlike simple compatibility quizzes, our assessment combines relationship science with ancient wisdom 
            to give you the most complete picture of your relationship dynamics.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {assessmentHighlights.map((highlight, index) => {
            const IconComponent = highlight.icon;
            return (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-baltic-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-baltic-200 transition-colors duration-300">
                  <IconComponent className="h-8 w-8 text-baltic-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{highlight.title}</h3>
                <p className="text-gray-600 mb-3">{highlight.description}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{highlight.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Social Proof */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-8 border border-green-200">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">2,000+</div>
              <div className="text-sm text-gray-600">Couples Assessed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">94%</div>
              <div className="text-sm text-gray-600">Report New Insights</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">89%</div>
              <div className="text-sm text-gray-600">Improved Communication</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-rose-600 mb-2">15 min</div>
              <div className="text-sm text-gray-600">Average Completion</div>
            </div>
          </div>
        </div>

        {/* Individual Users CTA */}
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-6 border border-teal-200 mt-8 text-center">
          <h3 className="text-lg font-semibold text-teal-900 mb-3">
            💡 Perfect for Singles Too!
          </h3>
          <p className="text-teal-800 mb-4">
            Not currently in a relationship? Our assessment helps you understand your relationship patterns, 
            communication style, and what to look for in a compatible partner.
          </p>
          <div className="flex justify-center gap-6 text-sm">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Singles Welcome</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Relationship Preparation</span>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center mt-12">
          <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl p-6 border border-red-200 mb-8">
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              💔 Don't Let Another Year Pass Struggling
            </h3>
            <p className="text-red-800 text-sm mb-4">
              Thousands of couples wish they had gotten help sooner. Your relationship transformation starts with understanding - and that starts NOW.
            </p>
          </div>
          <button
            onClick={() => navigate('/register')}
            className="bg-gradient-to-r from-baltic-600 to-sky-600 hover:from-baltic-700 hover:to-sky-700 text-white px-12 py-6 rounded-2xl transition-all duration-200 font-bold text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 inline-flex items-center gap-3 animate-bounce"
          >
            🚀 Transform My Relationship Now - FREE
            <ArrowRight className="h-6 w-6" />
          </button>
          <p className="text-sm text-gray-500 mt-4">
            ✅ No credit card required • ✅ Instant results • ✅ Spiritual insights included • ✅ Expert coach analysis • ✅ 100% confidential
          </p>
          <div className="mt-6 flex justify-center">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
              <p className="text-yellow-800 text-xs font-medium">
                ⚡ Over 100 people took this assessment yesterday - join them!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CouplesLanding;
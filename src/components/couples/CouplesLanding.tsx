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
import { supabase } from '../../lib/supabase';
import { initializeIndividualUserProfile } from '../../lib/database';
import { Shield, Target, BarChart3, ArrowRight, CheckCircle, Star, Users as UsersIcon, Clock, Heart, AlertTriangle, Award, TrendingUp } from 'lucide-react';

const CouplesLanding: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
      navigate('/dashboard-selector');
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
    if (user && !isLoggingOut) {
      console.log('User state updated after auth, navigating based on role:', user.role);

      // Navigate immediately when user state is available
      if (user.role === 'coach' || user.role === 'admin') {
        console.log('Navigating coach to dashboard');
        navigate('/coach/dashboard');
      } else {
        // Check if user has an individual profile → route to individual dashboard
        // If no profile exists, create one (every user is treated as individual)
        supabase
          .from('individual_user_profiles')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle()
          .then(async ({ data }) => {
            if (data) {
              console.log('Navigating individual user to individual dashboard');
              navigate('/individual/dashboard');
            } else {
              // Create individual profile for new users
              try {
                await initializeIndividualUserProfile(user.id);
                console.log('Created individual profile, navigating to onboarding');
                navigate('/onboarding');
              } catch (err) {
                console.warn('Failed to create individual profile:', err);
                navigate('/individual/dashboard');
              }
            }
          })
          .catch(() => {
            navigate('/dashboard-selector');
          });
      }

      // Close auth modal if it's open
      setShowAuthModal(false);
    }
  }, [user, navigate, isLoggingOut]);

  const handleLogout = async () => {
    logger.logInteraction('LOGOUT_CLICKED', { userId: user?.id });
    const endTimer = logger.startTimer('LOGOUT_PROCESS');

    try {
      setIsLoggingOut(true); // Prevent auto-redirect during logout
      await signOut();
      logger.logInteraction('LOGOUT_SUCCESS');
      // Navigation handled by AuthContext
    } catch (error) {
      logger.logError(error as Error, 'LOGOUT_FAILED');
      setIsLoggingOut(false); // Reset on error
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
                <span className="font-semibold text-white drop-shadow-sm">Already have an account?</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogin}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-1 rounded-lg text-sm font-medium transition-colors"
                >
                  Login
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
      title: "Research-Based Analysis",
      description: "Advanced research-based algorithms analyse your responses and generate personalised insights",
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

// NEW: Why Now Matters - Simplified Section
const WhyNowMattersSection = () => {
  const navigate = useNavigate();
  
  const keyBenefits = [
    {
      icon: "⏰",
      title: "Act Now, Save Years",
      description: "Early intervention makes problems 67% easier to resolve"
    },
    {
      icon: "🧠",
      title: "Quick Transformation",
      description: "New relationship patterns form in just 21-66 days"
    },
    {
      icon: "💝",
      title: "Immediate Impact",
      description: "78% of couples see improvement within first month"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-coral-50 via-white to-baltic-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Timing Matters for Your Relationship
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            The sooner you understand your relationship dynamics, the easier it is to create positive change.
          </p>
        </div>

        {/* Key Benefits Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
          {keyBenefits.map((benefit, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-baltic-100 text-center">
              <div className="text-4xl mb-3">{benefit.icon}</div>
              <h4 className="font-semibold text-gray-900 mb-2">{benefit.title}</h4>
              <p className="text-gray-600 text-sm">{benefit.description}</p>
            </div>
          ))}
        </div>
        
        {/* Simple CTA */}
        <div className="text-center">
          <button
            onClick={() => navigate('/register')}
            className="bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Start Your Free Assessment Now
            <ArrowRight className="h-5 w-5" />
          </button>
          <p className="text-sm text-gray-500 mt-4">
            ✅ 100% Free • ✅ No Credit Card • ✅ Complete Privacy
          </p>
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
      description: "Research-based insights and personalised recommendations",
      detail: "Receive detailed compatibility scores, risk assessment, and growth opportunities immediately upon completion"
    },
    {
      icon: UsersIcon,
      title: "Expert Coach Review",
      description: "Professional relationship coaches review your results",
      detail: "Get personalised guidance from certified coaches with 10+ years of experience helping couples transform their relationships"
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
              <span className="text-gray-800 font-medium">Singles Welcome</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-gray-800 font-medium">Relationship Preparation</span>
            </div>
          </div>
        </div>

        {/* Simple CTA Button */}
        <div className="text-center mt-12">
          <button
            onClick={() => navigate('/register')}
            className="bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Start Your Free Assessment
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CouplesLanding;
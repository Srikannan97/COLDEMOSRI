import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../Header';
import Hero from '../Hero';
import Services from '../Services';
import About from '../About';
import Testimonials from '../Testimonials';
import Resources from '../Resources';
import Contact from '../Contact';
import Footer from '../Footer';
import AuthModal from '../AuthModal';
import { Shield, Target, BarChart3, ArrowRight, CheckCircle, Star, Users as UsersIcon, Clock, Heart } from 'lucide-react';

const CouplesLanding: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  const handleLogin = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    navigate('/dashboard');
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen">
      {/* Portal Selection Banner */}
      <div className="bg-gradient-to-r from-navy-600 to-sky-600 text-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="font-medium">Are you a professional coach or therapist?</span>
            </div>
            <button
              onClick={() => navigate('/coaches')}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-1 rounded-lg text-sm font-medium transition-colors"
            >
              Access Coach Portal →
            </button>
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
      <Contact />
      <Footer />
      
      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)}
          onLogin={handleAuthSuccess}
        />
      )}
    </div>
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
      benefits: ["Personality trait identification", "Compatibility indicators", "Life path guidance", "Relationship timing insights"]
    },
    {
      icon: "⭐",
      title: "Vedic Astrology",
      description: "Professional birth chart analysis for relationship compatibility and timing",
      benefits: ["Compatibility scoring", "Relationship timing", "Personality insights", "Life cycle guidance"]
    },
    {
      icon: "🔢",
      title: "Numerology Insights",
      description: "Life path, expression, and soul urge numbers for deep relationship understanding",
      benefits: ["Life purpose clarity", "Communication styles", "Relationship patterns", "Growth opportunities"]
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
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Your assessment includes optional spiritual insights that have guided relationships for thousands of years. 
            Discover hidden patterns and compatibility factors through palmistry, Vedic astrology, and numerology.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {spiritualFeatures.map((feature, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
              <div className="text-center mb-6">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
              <ul className="space-y-2">
                {feature.benefits.map((benefit, benefitIndex) => (
                  <li key={benefitIndex} className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-1.5 h-1.5 bg-purple-600 rounded-full"></div>
                    {benefit}
                  </li>
                ))}
              </ul>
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
            All spiritual insights are completely optional. You have full control over what information you share 
            and can opt out of any spiritual analysis at any time. Your privacy and comfort are our top priority.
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
              <div className="text-sm text-gray-600">Report Helpful Insights</div>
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
        <div className="bg-gradient-to-br from-rose-50 to-purple-50 rounded-2xl p-8 border border-rose-200 text-center">
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">
            Perfect for Singles Too!
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Not in a relationship? No problem! Our assessment helps you understand your relationship patterns, 
            communication style, and what to look for in a compatible partner. Prepare for love with wisdom.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
            >
              Start My Assessment
            </button>
            <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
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
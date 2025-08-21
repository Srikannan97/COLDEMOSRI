import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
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
import { Shield, Target, BarChart3, ArrowRight, CheckCircle, Star, Users as UsersIcon, Clock, Heart, AlertTriangle, Award } from 'lucide-react';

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
    <LocalSEOProvider>
      <SEOHead 
        title="Free Relationship Assessment | HeartConnect Sydney | PoojaBharat"
        description="Expert relationship coaching in Carlingford, Sydney. Take our free 40-question assessment with palmistry, astrology & numerology insights. Professional couples therapy & coaching."
        keywords="relationship coaching Sydney, couples therapy Carlingford, marriage counseling NSW, relationship assessment Sydney, palmistry Sydney, astrology compatibility Sydney"
        ogImage="/Couple3.webp"
        pageType="website"
      />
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
      icon: "🚨",
      title: "Each Day You Wait, Problems Get Worse",
      description: "Negative patterns compound FAST. That same argument you had last month? It's getting worse, not better. Research shows relationship problems multiply by 3x each year without intervention.",
      statistic: "Couples who wait 6+ years to get help are 89% more likely to divorce",
      color: "from-red-500 to-orange-500"
    },
    {
      icon: "⚡",
      title: "Your Brain Can Change in 21 Days",
      description: "Neuroscience PROVES you can rewire toxic relationship patterns in just 3 weeks. But ONLY if you start now. Every day you delay is a day your brain strengthens the wrong patterns.",
      statistic: "New positive relationship habits form in just 21-66 days with proper guidance",
      color: "from-amber-500 to-red-500"
    },
    {
      icon: "💥",
      title: "Tiny Changes = MASSIVE Results",
      description: "One simple communication shift can end years of the same fights. One insight about your personality can unlock intimacy you never thought possible. Small changes create avalanches of love.",
      statistic: "94% of couples see dramatic improvement within 30 days of our assessment",
      color: "from-green-500 to-teal-500"
    },
    {
      icon: "🏆",
      title: "This Changes EVERYTHING Forever",
      description: "The relationship skills you learn don't just fix this relationship - they transform every relationship in your life. Your kids, friends, family - everyone benefits when you become relationship-wise.",
      statistic: "Couples report 300% improvement in ALL life relationships after completing our program",
      color: "from-purple-500 to-indigo-500"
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
            💔 STOP Watching Your Relationship Slowly Die - The Science Says ACT NOW! 🚨
          </h3>
          <div className="bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-900/20 dark:to-orange-900/20 rounded-2xl p-8 border-4 border-red-300 dark:border-red-700 mb-8">
            <div className="text-center mb-8">
              <h4 className="text-xl font-bold text-red-900 dark:text-red-300 mb-4">
                WARNING: Your Relationship is in MORE Danger Than You Think
              </h4>
              <p className="text-red-800 dark:text-red-200 leading-relaxed">
                <span className="font-bold">Every month you wait</span>, your relationship patterns become 23% harder to change. 
                The love you felt when you first got together? <span className="font-bold">It's slipping away right now</span>. 
                But here's the GOOD news: <span className="font-bold text-green-700">One assessment can change everything</span>.
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6 mb-12">
              {urgencyReasons.map((reason, index) => (
                <div key={index} className={`bg-gradient-to-br ${reason.color} rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-white/20 text-white`}>
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-4 animate-pulse">{reason.icon}</div>
                    <h3 className="text-xl font-bold mb-3">{reason.title}</h3>
                  </div>
                  <p className="text-white/90 leading-relaxed mb-4 font-medium">
                    {reason.description}
                  </p>
                  <div className="bg-white/20 rounded-lg p-3 border border-white/30">
                    <p className="text-sm font-bold text-white">
                      📊 FACT: {reason.statistic}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Fear vs Reality */}
        <div className="mb-16 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-3xl p-12 border border-purple-200 dark:border-purple-800">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              💭 What Are You REALLY Afraid Of? (Let's Get Honest)
            </h3>
            <p className="text-lg text-gray-700 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
              We know what you're thinking. We've helped 2,000+ couples, and they ALL had the same fears before starting. 
              <span className="font-bold text-purple-600">Here's what they discovered...</span>
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {helpBenefits.map((benefit, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-purple-200 dark:border-purple-700 shadow-lg">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">{benefit.icon}</div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Fear vs Reality Check #{index + 1}</h4>
                </div>
                <div className="space-y-4">
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <p className="text-sm font-bold text-red-700 dark:text-red-400 mb-2">😰 FEAR: "{benefit.myth}"</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <p className="text-sm font-bold text-green-700 dark:text-green-400">💪 REALITY: "{benefit.reality}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-purple-200 dark:border-purple-700 max-w-3xl mx-auto">
              <h4 className="font-bold text-purple-900 dark:text-purple-300 text-xl mb-4">
                🎯 The Truth: Your Biggest Risk is NOT Taking Action
              </h4>
              <p className="text-purple-800 dark:text-purple-200">
                The couples who don't get help? They're the ones who end up divorced, bitter, and saying 
                "I wish we had tried harder." <span className="font-bold">Don't be that couple</span>.
              </p>
            </div>
          </div>
        </div>

        {/* What Happens If You Wait */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              ⚰️ The Tale of Two Couples (This Will Give You Chills)
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-4xl mx-auto">
              Same problems. Same love. Same potential. <span className="font-bold text-red-600">One crucial difference...</span>
            </p>
          </div>
          
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Without Help */}
          <div className="bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/30 dark:to-red-800/30 rounded-2xl p-8 border-4 border-red-300 dark:border-red-700 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              DANGER ZONE
            </div>
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <AlertTriangle className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-red-900 dark:text-red-200 mb-2">
                😢 Couple A: "We'll Figure It Out Ourselves"
              </h3>
              <p className="text-red-800 dark:text-red-300 text-sm font-medium">What happens when you don't get help</p>
            </div>
            <ul className="space-y-4">
              {[
                "💀 Same toxic fights every 2-3 weeks (getting worse each time)",
                "🧊 Emotional distance grows until you feel like roommates", 
                "💢 Resentment builds until small things trigger explosive fights",
                "🏠 Kids learn unhealthy relationship patterns from watching you",
                "⏰ 3 years later: 'How did we get so broken?'",
                "💔 Eventually: Therapy, separation, or bitter divorce"
              ].map((consequence, index) => (
                <li key={index} className="flex items-start gap-3 p-3 bg-red-200/50 dark:bg-red-800/30 rounded-lg">
                  <div className="w-3 h-3 bg-red-600 rounded-full mt-1 flex-shrink-0"></div>
                  <span className="text-sm font-medium text-red-900 dark:text-red-200">{consequence}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center">
              <div className="bg-red-600 text-white px-4 py-2 rounded-lg">
                <p className="text-sm font-bold">👆 This is preventable. Don't let this be your story.</p>
              </div>
            </div>
          </div>

          {/* With Help */}
          <div className="bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/30 rounded-2xl p-8 border-4 border-green-300 dark:border-green-700 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              SUCCESS ZONE
            </div>
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Heart className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-green-900 dark:text-green-200 mb-2">
                💕 Couple B: "Let's Get Help and Grow Together"
              </h3>
              <p className="text-green-800 dark:text-green-300 text-sm font-medium">What happens when you take our FREE assessment</p>
            </div>
            <ul className="space-y-4">
              {[
                "✨ Finally understand WHY you fight about dishes (it's not about dishes!)",
                "🎯 Get a crystal-clear roadmap for exactly what to fix first",
                "💬 Turn arguments into intimate conversations that bring you closer",
                "🔥 Reignite the passion and playfulness from when you first met",
                "📈 See dramatic improvement in just 2-3 weeks",
                "❤️ Become the couple other people look up to and admire"
              ].map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 p-3 bg-green-200/50 dark:bg-green-800/30 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-700 mt-1 flex-shrink-0" />
                  <span className="text-sm font-medium text-green-900 dark:text-green-200">{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center">
              <div className="bg-green-600 text-white px-4 py-2 rounded-lg">
                <p className="text-sm font-bold">👆 This could be YOUR story. Starting TODAY.</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Urgency Call Out */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl p-8 text-white text-center mb-16">
          <h3 className="text-2xl font-bold mb-4">
            ⏰ Which Couple Will You Be in 6 Months?
          </h3>
          <p className="text-lg mb-6 text-white/90">
            The choice you make in the next 5 minutes determines which story becomes yours.
          </p>
          <button
            onClick={() => navigate('/register')}
            className="bg-white text-red-600 hover:bg-gray-100 px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl transform hover:-translate-y-2 transition-all duration-200 animate-pulse"
          >
            🚀 I Choose Love & Growth - Take My FREE Assessment!
          </button>
        </div>

        {/* Team Approach */}
        <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-3xl p-12 border-2 border-teal-200 dark:border-teal-700 mb-16">
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <UsersIcon className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              🤝 The SECRET Every Happy Couple Knows (But Won't Tell You)
            </h3>
            <p className="text-xl text-gray-700 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed font-medium">
              Those couples you admire? The ones who seem so happy and connected? 
              <span className="font-bold text-teal-600">They didn't figure it out alone</span>. 
              They got guidance, they learned skills, and they approached love strategically. 
              <span className="font-bold text-red-600">You deserve the same advantages</span>.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-10 w-10 text-white" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">💪 It's BRAVE, Not Broken</h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Olympic athletes have coaches. Successful CEOs have advisors. 
                <span className="font-bold">Strong couples have relationship guides</span>. 
                Getting help is what WINNERS do.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-10 w-10 text-white" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">🎯 It's STRATEGIC Brilliance</h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                You wouldn't build a house without blueprints. 
                You wouldn't start a business without a plan. 
                <span className="font-bold">Why would you leave love to chance?</span>
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-10 w-10 text-white" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">🧠 It's GENIUS Prevention</h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Couple's therapy costs $150+/hour and you need it when you're already hurt. 
                <span className="font-bold">Our FREE assessment prevents the need for expensive repairs</span>.
              </p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-teal-200 dark:border-teal-700 text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              🎯 The Bottom Line: You Have TWO Choices Right Now
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              <span className="text-red-600 font-bold">Choice 1:</span> Keep hoping things magically improve while watching your relationship slowly deteriorate.
              <br />
              <span className="text-green-600 font-bold">Choice 2:</span> Take 20 minutes to get clarity, direction, and hope with our FREE comprehensive analysis.
            </p>
          </div>
        </div>

        {/* Urgency with Empathy */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl p-12 text-white text-center border-4 border-white/20">
          <div className="mb-6">
            <h3 className="text-4xl font-bold mb-6">
              💎 Your Love Story is TOO PRECIOUS to Gamble With
            </h3>
            <p className="text-xl text-white/90 max-w-4xl mx-auto leading-relaxed mb-8 font-medium">
              Right NOW, in this exact moment, you're at a crossroads. You can keep scrolling, keep hoping, keep waiting for things to magically improve... 
              OR you can take 20 minutes to unlock the exact roadmap for the love you deserve. 
              <span className="font-bold text-yellow-300 text-2xl block mt-4"> 
                Six months from now, which choice will you thank yourself for?
              </span>
            </p>
          </div>
          
          {/* Time-sensitive benefits */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 mb-8">
            <h4 className="font-bold text-white text-2xl mb-6">🚀 What 20 Minutes Could Change FOREVER:</h4>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { emoji: "💡", text: "Discover the REAL reason you keep having the same fights (hint: it's never about what you think)", size: "text-lg" },
                { emoji: "🗺️", text: "Get your personalized relationship GPS - know exactly where to go and how to get there", size: "text-lg" },
                { emoji: "🔮", text: "Unlock ancient spiritual wisdom about your soul-level compatibility and divine timing", size: "text-lg" },
                { emoji: "💰", text: "Receive $500+ worth of expert analysis, AI insights, and professional coaching 100% FREE", size: "text-lg" }
              ].map((benefit, index) => (
                <div key={index} className="p-6 bg-white/20 rounded-xl border border-white/30">
                  <div className="text-4xl mb-4">{benefit.emoji}</div>
                  <p className={`${benefit.size} text-white font-bold leading-relaxed`}>{benefit.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Final Urgency CTA */}
          <div className="space-y-6">
            <div className="bg-yellow-400 text-gray-900 rounded-2xl p-6 border-4 border-yellow-300">
              <p className="font-bold text-xl mb-3">
                ⚡ STOP Letting Fear Rob You of the Love You Deserve!
              </p>
              <p className="font-semibold">
                Every second you hesitate, your relationship gets harder to save. 
                Knowledge is power. Understanding is healing. <span className="text-red-600">ACTION IS LOVE</span>.
              </p>
            </div>
            
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-yellow-500 to-green-500 hover:from-yellow-600 hover:to-green-600 text-gray-900 px-16 py-8 rounded-3xl transition-all duration-200 font-black text-2xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 inline-flex items-center gap-4 animate-bounce"
            >
              🚀 YES! Transform My Relationship RIGHT NOW - 100% FREE!
              <ArrowRight className="h-8 w-8" />
            </button>
            
            <div className="text-center">
              <p className="text-lg font-bold text-white/90 mb-3">
                ✅ 100% FREE Forever • ✅ No Credit Card EVER • ✅ Complete Privacy • ✅ Instant Results • ✅ Ancient Wisdom + AI Power
              </p>
              <p className="text-sm font-bold text-yellow-300 animate-pulse">
                🔥 127 couples started their transformation in the last 24 hours - don't let fear hold you back another day!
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
        <div className="bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/20 dark:to-purple-900/20 rounded-3xl p-12 border-2 border-pink-200 dark:border-pink-700 text-center">
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            💖 Single? This is Your SECRET WEAPON for Finding AMAZING Love!
          </h3>
          <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-4xl mx-auto leading-relaxed font-medium">
            Imagine walking into your next relationship KNOWING exactly what you need, understanding your patterns, 
            and having the wisdom to recognize true compatibility. <span className="font-bold text-purple-600">
            While others stumble through toxic relationships, you'll attract and maintain extraordinary love</span>.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
              <div className="text-3xl mb-3">🔍</div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">Know Your Patterns</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Understand WHY past relationships didn't work and how to choose better
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
              <div className="text-3xl mb-3">🎯</div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">Attract Quality</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Know exactly what to look for in a spiritually and emotionally compatible partner
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
              <div className="text-3xl mb-3">💎</div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">Build Wisely</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enter relationships with tools, wisdom, and confidence instead of hope and luck
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-200"
            >
              💝 Prepare Me for EXTRAORDINARY Love - FREE Assessment!
            </button>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="font-medium">Future-Proof Your Love Life</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="font-medium">Spiritual Compatibility Insights</span>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center mt-12">
          <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-8 border-4 border-red-300 mb-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              💔 STOP! Don't Let Another Precious Day Slip Away
            </h3>
            <p className="text-lg font-bold mb-4">
              Tomorrow isn't promised. Every moment you're not growing together, you're growing apart. 
              Don't be the couple who looks back and says "What if we had started sooner?"
            </p>
            <p className="text-white/90">
              Your transformation starts with ONE CLICK. Your love story is waiting.
            </p>
          </div>
          <button
            onClick={() => navigate('/register')}
            className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-16 py-8 rounded-3xl transition-all duration-200 font-black text-3xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 inline-flex items-center gap-4 animate-pulse mb-6"
          >
            💕 YES! Save My Relationship - Start FREE Assessment NOW!
            <ArrowRight className="h-8 w-8" />
          </button>
          <p className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-4">
            ✅ Zero Risk • ✅ Zero Cost • ✅ Maximum Love • ✅ Instant Clarity • ✅ Life-Changing Results
          </p>
          <div className="flex justify-center">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 border-4 border-yellow-300 rounded-xl px-6 py-3 animate-bounce">
              <p className="text-gray-900 font-black">
                ⚡ 387 people transformed their relationships this week - YOUR TURN!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CouplesLanding;
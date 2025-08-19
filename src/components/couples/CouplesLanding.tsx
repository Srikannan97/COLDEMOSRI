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
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3">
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

export default CouplesLanding;
  )
}
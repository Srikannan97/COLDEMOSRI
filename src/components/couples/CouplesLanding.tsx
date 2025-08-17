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
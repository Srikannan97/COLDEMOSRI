import React, { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import About from './components/About';
import Testimonials from './components/Testimonials';
import Resources from './components/Resources';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CoupleRegistration from './components/CoupleRegistration';
import ConsentManagement from './components/ConsentManagement';
import CouplesDashboard from './components/CouplesDashboard';

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'registration' | 'consents' | 'dashboard'>('landing');
  const [coupleData, setCoupleData] = useState<{
    coupleId: string;
    partnerLabel: 'A' | 'B';
  } | null>(null);

  const handleRegistrationComplete = (coupleId: string, partnerLabel: 'A' | 'B') => {
    setCoupleData({ coupleId, partnerLabel });
    setCurrentView('consents');
  };

  const handleConsentsComplete = () => {
    setCurrentView('dashboard');
  };

  const handleGetStarted = () => {
    setCurrentView('registration');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
    setCoupleData(null);
  };

  if (currentView === 'registration') {
    return <CoupleRegistration onComplete={handleRegistrationComplete} />;
  }

  if (currentView === 'consents' && coupleData) {
    return (
      <ConsentManagement 
        onComplete={handleConsentsComplete} 
        partnerLabel={coupleData.partnerLabel}
      />
    );
  }

  if (currentView === 'dashboard' && coupleData) {
    return (
      <CouplesDashboard 
        coupleId={coupleData.coupleId} 
        partnerLabel={coupleData.partnerLabel}
        onLogout={handleBackToLanding}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header 
        isAuthenticated={false}
        onLogin={handleGetStarted}
        onLogout={handleBackToLanding}
        onDashboard={() => {}}
      />
      <Hero onGetStarted={handleGetStarted} />
      <Services />
      <About />
      <Testimonials />
      <Resources />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;
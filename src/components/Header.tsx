import React, { useState } from 'react';
import { Heart, Menu, X } from 'lucide-react';

interface HeaderProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onDashboard: () => void;
}

const Header: React.FC<HeaderProps> = ({ isAuthenticated, onLogin, onLogout, onDashboard }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Resources', href: '#resources' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-gray-100 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="logo logo--on-light">
              <img 
                src="/PBlogoBlack.png" 
                alt="PoojaBharat" 
                className="h-10 w-auto"
              />
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-baltic-600" />
              <span className="text-lg font-bold text-gray-900">HeartConnect</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-gray-600 hover:text-baltic-600 transition-colors duration-200 font-medium"
              >
                {item.label}
              </a>
            ))}
            <button
              onClick={() => window.location.href = '/coaches'}
              className="text-gray-600 hover:text-baltic-600 transition-colors duration-200 font-medium"
            >
              For Coaches
            </button>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <button
                  onClick={onDashboard}
                  className="text-baltic-600 hover:text-baltic-700 transition-colors duration-200 font-medium"
                >
                  Dashboard
                </button>
                <button
                  onClick={onLogout}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-200 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onLogin}
                  className="text-baltic-600 hover:text-baltic-700 transition-colors duration-200 font-medium"
                >
                  Login
                </button>
                <button
                  onClick={() => window.location.href = 'https://support.poojabharat.com'}
                  className="bg-baltic-600 hover:bg-baltic-700 text-navy-900 px-6 py-2 rounded-lg transition-colors duration-200 font-medium"
                >
                  Marketing Portal
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-600" />
            ) : (
              <Menu className="h-6 w-6 text-gray-600" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <nav className="flex flex-col space-y-4">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-gray-600 hover:text-teal-600 transition-colors duration-200 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => {
                      onDashboard();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-baltic-600 hover:text-baltic-700 transition-colors duration-200 font-medium"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-200 font-medium w-fit"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      onLogin();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-baltic-600 hover:text-baltic-700 transition-colors duration-200 font-medium"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = '/register';
                      setIsMenuOpen(false);
                    }}
                    className="bg-baltic-600 hover:bg-baltic-700 text-white px-6 py-2 rounded-lg transition-colors duration-200 font-medium w-fit"
                  >
                    Get Started
                  </button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
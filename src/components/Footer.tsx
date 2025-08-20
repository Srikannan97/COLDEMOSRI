import React from 'react';
import { Heart, Mail, Phone, MapPin } from 'lucide-react';
import { useLocalSEO } from './seo/LocalSEOProvider';

const Footer = () => {
  const { businessNAP, formatPhone, formatAddress } = useLocalSEO();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="logo logo--on-dark">
                <img 
                  src="/PBlogoWhite.png" 
                  alt="PoojaBharat" 
                  className="h-8 w-auto"
                />
              </div>
              <div className="h-6 w-px bg-gray-600"></div>
              <div className="flex items-center space-x-2">
                <Heart className="h-6 w-6 text-teal-400" />
                <span className="text-lg font-bold">HeartConnect</span>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed mb-6 max-w-md">
              Professional relationship coaching to help you build deeper connections, 
              improve communication, and create lasting love in your life.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-300">
                <Mail className="h-4 w-4" />
                <a 
                  href={`mailto:${businessNAP.email.primary}`}
                  className="text-sm hover:text-teal-400 transition-colors"
                >
                  {businessNAP.email.primary}
                </a>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Phone className="h-4 w-4" />
                <a 
                  href={`tel:${formatPhone('tel')}`}
                  className="text-sm hover:text-teal-400 transition-colors"
                >
                  {formatPhone('display')}
                </a>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{formatAddress('short')} & Online</span>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Services</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Individual Coaching</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Couples Coaching</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Group Workshops</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Online Sessions</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Articles</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Worksheets</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Videos</a></li>
              <li><a href="#" className="text-gray-300 hover:text-teal-400 transition-colors duration-200">Blog</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {currentYear} HeartConnect. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-200">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-200">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-teal-400 text-sm transition-colors duration-200">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
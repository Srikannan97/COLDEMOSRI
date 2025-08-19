import React from 'react';
import { ArrowRight, Heart, Users } from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
}

const Hero: React.FC<HeroProps> = ({ onGetStarted }) => {
  return (
    <section className="pt-20 pb-12 bg-gradient-to-br from-baltic-50 via-white to-coral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="logo logo--on-light">
                  <img 
                    src="/PBlogoBlack.png" 
                    alt="PoojaaBharat" 
                    className="h-16 w-auto"
                  />
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <Heart className="h-12 w-12 text-coral-500" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Transform Your
                <span className="text-baltic-600 block">Relationships</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Professional relationship coaching to help you build deeper connections, 
                improve communication, and create lasting love in your life.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onGetStarted}
                className="group bg-baltic-600 hover:bg-baltic-700 text-navy-900 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2"
              >
                Start Your Journey
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
              <button className="border-2 border-gray-300 hover:border-baltic-600 text-gray-700 hover:text-baltic-600 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg">
                Learn More
              </button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-coral-500" />
                <span className="text-sm text-gray-600">500+ Success Stories</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-baltic-600" />
                <span className="text-sm text-gray-600">Certified Coaches</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-baltic-100 to-coral-100 rounded-3xl p-8 flex items-center justify-center">
              <img
                src="https://images.pexels.com/photos/1024976/pexels-photo-1024976.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Happy couple"
                className="w-full h-full object-cover rounded-2xl shadow-2xl"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 bg-baltic-600 rounded-full border-2 border-white flex items-center justify-center"
                    >
                      <Heart className="h-4 w-4 text-white" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">98% Success Rate</p>
                  <p className="text-xs text-gray-500">Client Satisfaction</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
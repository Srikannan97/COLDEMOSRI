import React from 'react';
import { ArrowRight, Heart, Users, CheckCircle } from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
}

const Hero: React.FC<HeroProps> = ({ onGetStarted }) => {
  return (
    <section className="pt-20 pb-12 bg-gradient-to-br from-baltic-50 via-white to-coral-50 relative overflow-hidden">
      {/* Floating elements for visual appeal */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-sky-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-coral-200 rounded-full opacity-30 animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-baltic-200 rounded-full opacity-25 animate-pulse delay-500"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            {/* Free Assessment Badge */}
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
              100% FREE Assessment • No Credit Card Required
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="logo logo--on-light">
                  <img 
                    src="/PBlogoBlack.png" 
                    alt="PoojaBharat" 
                    className="h-16 w-auto"
                  />
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <Heart className="h-12 w-12 text-coral-500" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Get Your FREE
                <span className="text-baltic-600 block">Relationship</span>
                <span className="text-coral-500 block">Assessment</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Discover your relationship strengths and growth areas with our comprehensive 
                40-question assessment. Includes <span className="font-semibold text-baltic-600">palmistry, numerology, 
                and astrology insights</span> from industry-leading relationship coaches.
              </p>
            </div>

            {/* Value Propositions */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm text-gray-700">Completely Free Forever</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-sm text-gray-700">Results in 20 Minutes</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-sm text-gray-700">Spiritual Insights Included</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-rose-600" />
                  </div>
                  <span className="text-sm text-gray-700">Expert Coach Guidance</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onGetStarted}
                className="group bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Take Free Assessment Now
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
              <button 
                onClick={() => document.getElementById('spiritual-insights')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-gray-300 hover:border-baltic-600 text-gray-700 hover:text-baltic-600 px-8 py-4 rounded-lg transition-all duration-200 font-semibold text-lg"
              >
                See What's Included
              </button>
            </div>

            <div className="flex items-center gap-8 pt-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-coral-500" />
                <span className="text-sm text-gray-600">2,000+ Couples Helped</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-baltic-600" />
                <span className="text-sm text-gray-600">Industry Expert Coaches</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 text-purple-600">✨</div>
                <span className="text-sm text-gray-600">Spiritual Insights</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-baltic-100 to-coral-100 rounded-3xl p-8 flex items-center justify-center relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-4 right-4 w-8 h-8 border-2 border-white/50 rounded-full"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-2 border-white/30 rounded-full"></div>
              <img
                src="/hero-couple1.jpg"
                alt="Happy couple"
                className="w-full h-full object-cover rounded-2xl shadow-2xl"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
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
                  <p className="text-sm font-semibold text-gray-900">FREE Assessment</p>
                  <p className="text-xs text-gray-500">Instant Results</p>
                </div>
              </div>
            </div>
            
            {/* Floating testimonial */}
            <div className="absolute -top-4 -right-4 bg-white p-4 rounded-xl shadow-lg border border-gray-100 max-w-xs">
              <div className="flex items-center gap-2 mb-2">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="w-3 h-3 bg-amber-400 rounded-full"></div>
                ))}
              </div>
              <p className="text-xs text-gray-700">"The palmistry insights were incredibly accurate!"</p>
              <p className="text-xs text-gray-500 mt-1">- Sarah M.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
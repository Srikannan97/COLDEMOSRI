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
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                <span className="text-red-600">STOP!</span> Before Your Relationship
                <span className="text-baltic-600 block">Gets Worse</span>
                <span className="text-coral-500 block">Get FREE Help NOW!</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-700 leading-relaxed font-medium">
                Every day you wait, your relationship problems get <span className="font-bold text-red-600">23% HARDER to fix</span>. 
                But in just 20 minutes, you can get the <span className="font-bold text-green-600">exact roadmap to save and strengthen your love</span>. 
                Includes <span className="font-semibold text-purple-600">ancient spiritual wisdom + cutting-edge AI analysis</span> worth $500+.
              </p>
            </div>

            {/* Value Propositions */}
            <div className="bg-gradient-to-r from-green-100 to-teal-100 rounded-2xl p-8 shadow-xl border-4 border-green-300">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">⚡ What You Get RIGHT NOW (Worth $500+)</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-900">$0 Cost - FREE Forever (Others charge $200+)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-900">Instant Results (No waiting weeks for appointments)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-900">Ancient Wisdom + AI Power (Unique in the world)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-900">Expert Coach Analysis (10+ years experience)</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onGetStarted}
                className="group bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-12 py-6 rounded-2xl transition-all duration-200 font-black text-xl flex items-center justify-center gap-3 shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 animate-pulse"
              >
                🚨 SAVE MY RELATIONSHIP - FREE ASSESSMENT NOW!
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform duration-200" />
              </button>
              <button 
                onClick={() => document.getElementById('spiritual-insights')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-4 border-purple-400 hover:border-purple-600 text-purple-700 hover:text-purple-900 px-8 py-6 rounded-2xl transition-all duration-200 font-bold text-lg hover:bg-purple-50"
              >
                🔮 See ALL My FREE Bonuses
              </button>
            </div>

            <div className="flex items-center gap-8 pt-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-coral-500" />
                <span className="text-sm text-gray-600 font-medium">2,000+ Couples TRANSFORMED</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-baltic-600" />
                <span className="text-sm text-gray-600 font-medium">10+ Years Expert Coaching</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 text-purple-600">✨</div>
                <span className="text-sm text-gray-600 font-medium">Ancient Wisdom + Modern AI</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-baltic-100 to-coral-100 rounded-3xl p-8 flex items-center justify-center relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-4 right-4 w-8 h-8 border-2 border-white/50 rounded-full"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-2 border-white/30 rounded-full"></div>
              <img
                src="/Couple3.webp"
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
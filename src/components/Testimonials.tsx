import React from 'react';
import { Star, Quote } from 'lucide-react';

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Sarah & Michael K.',
      role: 'Married 3 years, Almost Divorced',
      content: 'We were 2 weeks from separation. The FREE assessment revealed we weren\'t incompatible - we just had different communication styles! The palmistry showed our personalities actually complement perfectly. 8 months later, we\'re more in love than our honeymoon phase. This saved our marriage.',
      rating: 5,
      image: 'https://images.pexels.com/photos/1024976/pexels-photo-1024976.jpeg?auto=compress&cs=tinysrgb&w=150',
      result: 'Saved Marriage',
      timeframe: '8 months later'
    },
    {
      name: 'Jessica T.',
      role: 'Single → Engaged in 18 months',
      content: 'I was DONE with toxic relationships. This assessment revealed my patterns and what I actually needed in a partner. The spiritual insights helped me recognize my soulmate when I met him. We\'re engaged now - and our relationship is everything I dreamed of but never thought possible.',
      rating: 5,
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
      result: 'Found Soulmate',
      timeframe: '18 months'
    },
    {
      name: 'David & Emma R.',
      role: 'Long-distance → Married',
      content: 'Long-distance was killing us. Constant fights, jealousy, doubt. The astrology timing analysis showed us we were in a challenging period that would pass. The communication insights from handwriting analysis changed how we text and call. We survived 2 years apart and got married last month!',
      rating: 5,
      image: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
      result: 'Overcame Distance',
      timeframe: '2 years → Married'
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-400 to-teal-400 text-white px-6 py-3 rounded-full text-lg font-bold mb-6 animate-pulse">
            <Star className="h-4 w-4" />
            SHOCKING Transformations from Our FREE Assessment
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            💔➡️💕 Impossible Transformations Made Real
          </h2>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto font-medium">
            These couples were on the brink of disaster. Divorce papers ready. Love dead. 
            <span className="font-bold text-green-600">Then they took our FREE assessment...</span>
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 hover:shadow-2xl transition-all duration-300 border-4 border-green-200 hover:border-green-400 hover:-translate-y-2 transform"
            >
              <div className="text-center mb-4">
                <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-3">
                  {testimonial.result}
                </div>
                <div className="text-xs text-gray-500 font-medium">{testimonial.timeframe}</div>
              </div>
              
              <Quote className="h-10 w-10 text-green-600 mb-6 mx-auto" />
              
              <div className="flex justify-center mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-6 w-6 text-amber-500 fill-current" />
                ))}
              </div>

              <p className="text-gray-800 leading-relaxed mb-6 font-medium text-center">
                "{testimonial.content}"
              </p>

              <div className="flex items-center gap-4 justify-center">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-green-300"
                />
                <div>
                  <p className="font-bold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-600 font-medium">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Additional Social Proof */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-3xl p-12 shadow-2xl border-4 border-green-200 dark:border-green-700">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              🏆 Join 2,000+ Couples Who Chose Love Over Fear
            </h3>
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <div className="text-5xl font-black text-green-600 mb-3">98%</div>
                <div className="font-bold text-gray-900 dark:text-white">Say "This Saved My Relationship"</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-black text-blue-600 mb-3">94%</div>
                <div className="font-bold text-gray-900 dark:text-white">See Results Within 30 Days</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-black text-purple-600 mb-3">$0</div>
                <div className="font-bold text-gray-900 dark:text-white">Cost (Worth $500+ FREE)</div>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white px-16 py-8 rounded-3xl font-black text-2xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 transition-all duration-200 animate-bounce"
            >
              💕 I'm Ready to Join Them - START FREE NOW!
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
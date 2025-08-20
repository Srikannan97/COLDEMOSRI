import React from 'react';
import { Star, Quote } from 'lucide-react';

const Testimonials = () => {
  const testimonials = [
    {
      name: 'Sarah & Michael',
      role: 'Married 3 years',
      content: 'The free assessment opened our eyes to patterns we never noticed. The palmistry insights were surprisingly accurate, and the coaching plan transformed how we communicate. Six months later, we\'re stronger than ever.',
      rating: 5,
      image: 'https://images.pexels.com/photos/1024976/pexels-photo-1024976.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'Jessica Thompson',
      role: 'Single Professional',
      content: 'I took the assessment while single to understand my relationship patterns. The numerology insights helped me understand my communication style. When I met my now-fiancé, I was prepared with self-awareness and tools.',
      rating: 5,
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'David & Emma',
      role: 'Long-distance couple',
      content: 'The astrology compatibility analysis gave us confidence during our long-distance period. Understanding our relationship timing helped us navigate the challenges and we\'re now happily married.',
      rating: 5,
      image: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150'
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <Star className="h-4 w-4" />
            Real Results from Our FREE Assessment
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Transformation Stories
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Real people, real results from our comprehensive free assessment and expert guidance.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-baltic-200"
            >
              <Quote className="h-8 w-8 text-baltic-600 mb-4" />
              
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-amber-400 fill-current" />
                ))}
              </div>

              <p className="text-gray-700 leading-relaxed mb-6">
                "{testimonial.content}"
              </p>

              <div className="flex items-center gap-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Additional Social Proof */}
        <div className="text-center mt-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Join Thousands Who Have Transformed Their Relationships</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-baltic-600 mb-2">98%</div>
                <div className="text-sm text-gray-600">Find Assessment Valuable</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-sky-600 mb-2">85%</div>
                <div className="text-sm text-gray-600">Improve Communication</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-coral-600 mb-2">FREE</div>
                <div className="text-sm text-gray-600">Always & Forever</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
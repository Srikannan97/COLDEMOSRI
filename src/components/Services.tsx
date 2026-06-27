import React from 'react';
import { Heart, Users, MessageCircle, Target, Calendar, BookOpen, BarChart3, ArrowRight } from 'lucide-react';

const Services = () => {
  const services = [
    {
      icon: Target,
      title: 'Free Comprehensive Assessment',
      description: 'Complete 40-question evaluation covering all aspects of relationship health.',
      features: ['10 relationship domains', 'Instant results', 'Expert analysis', 'Personalized recommendations']
    },
    {
      icon: Heart,
      title: 'Spiritual Insights (Optional)',
      description: 'Ancient wisdom including palmistry, Vedic astrology, and numerology analysis.',
      features: ['Palmistry personality reading', 'Vedic astrology compatibility', 'Numerology life path', 'Relationship timing']
    },
    {
      icon: Users,
      title: 'Expert Coach Guidance',
      description: 'Professional relationship coaches with 10+ years experience review your results.',
      features: ['Certified professionals', 'Personalized recommendations', 'Ongoing support', 'Proven success methods']
    },
    {
      icon: BarChart3,
      title: 'Detailed Analysis Report',
      description: 'Comprehensive insights into your relationship strengths and growth opportunities.',
      features: ['Domain-by-domain breakdown', 'Compatibility scoring', 'Risk assessment', 'Action plan creation']
    },
    {
      icon: MessageCircle,
      title: 'Personalized Coaching Plans',
      description: 'AI-generated coaching recommendations tailored to your specific relationship needs.',
      features: ['Custom task assignments', 'Progress tracking', 'Partner communication', 'Milestone celebrations']
    },
    {
      icon: BookOpen,
      title: 'Complete Privacy Control',
      description: 'Full control over what information you share and with whom.',
      features: ['Granular privacy settings', 'Optional spiritual insights', 'Partner sharing controls', 'Coach access management']
    }
  ];

  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            What's Included in Your FREE Assessment
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Everything you need to understand your relationship dynamics and get expert guidance 
            for building stronger, more fulfilling connections.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <div
                key={index}
                className="group bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl hover:border-baltic-200 transition-all duration-300"
              >
                <div className="mb-6">
                  <div className="w-14 h-14 bg-baltic-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-baltic-200 transition-colors duration-300">
                    <IconComponent className="h-7 w-7 text-baltic-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {service.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <ul className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-baltic-600 rounded-full"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        
        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-baltic-50 to-sky-50 rounded-2xl p-8 border border-baltic-200">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              Ready to Discover Your Relationship Potential?
            </h3>
            <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
              Take our comprehensive assessment now and get instant insights plus spiritual guidance 
              from the best relationship coaches in the industry.
            </p>
            <button 
              onClick={() => window.location.href = '/register'}
              className="bg-baltic-600 hover:bg-baltic-700 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 inline-flex items-center gap-2"
            >
              Start My FREE Assessment
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
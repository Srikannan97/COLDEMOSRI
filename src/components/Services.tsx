import React from 'react';
import { Heart, Users, MessageCircle, Target, Calendar, BookOpen } from 'lucide-react';

const Services = () => {
  const services = [
    {
      icon: Heart,
      title: 'Individual Coaching',
      description: 'One-on-one sessions focused on personal growth and relationship readiness.',
      features: ['Personal assessment', 'Goal setting', 'Weekly sessions', 'Progress tracking']
    },
    {
      icon: Users,
      title: 'Couples Coaching',
      description: 'Collaborative sessions to strengthen communication and deepen connections.',
      features: ['Communication skills', 'Conflict resolution', 'Intimacy building', 'Joint goals']
    },
    {
      icon: MessageCircle,
      title: 'Group Workshops',
      description: 'Interactive workshops with other individuals on similar relationship journeys.',
      features: ['Peer support', 'Group exercises', 'Shared learning', 'Community building']
    },
    {
      icon: Target,
      title: 'Goal Achievement',
      description: 'Structured programs to help you achieve specific relationship milestones.',
      features: ['Custom roadmaps', 'Milestone tracking', 'Accountability', 'Success metrics']
    },
    {
      icon: Calendar,
      title: 'Flexible Scheduling',
      description: 'Book sessions that work with your schedule, including evening and weekend options.',
      features: ['Online sessions', 'Flexible timing', 'Session reminders', 'Easy rescheduling']
    },
    {
      icon: BookOpen,
      title: 'Resource Library',
      description: 'Access to exercises, articles, and tools to support your relationship growth.',
      features: ['Guided exercises', 'Educational content', 'Progress worksheets', 'Video resources']
    }
  ];

  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our Coaching Services
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Comprehensive relationship coaching services designed to meet you wherever you are 
            in your journey toward deeper, more meaningful connections.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <div
                key={index}
                className="group bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl hover:border-teal-200 transition-all duration-300"
              >
                <div className="mb-6">
                  <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-teal-200 transition-colors duration-300">
                    <IconComponent className="h-7 w-7 text-teal-600" />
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
                      <div className="w-1.5 h-1.5 bg-teal-600 rounded-full"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
import React from 'react';
import { Award, Clock, Users, Heart } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Users, number: '500+', label: 'Happy Clients' },
    { icon: Clock, number: '5+', label: 'Years Experience' },
    { icon: Award, number: '98%', label: 'Success Rate' },
    { icon: Heart, number: '1000+', label: 'Relationships Improved' }
  ];

  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                About Our Approach
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                At HeartConnect, we believe that healthy relationships are the foundation of a fulfilling life. 
                Our evidence-based coaching methods combine psychology, communication science, and practical 
                relationship skills to help you create the connections you deserve.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Whether you're single and preparing for love, in a relationship seeking improvement, 
                or navigating relationship challenges, our certified coaches provide personalized 
                guidance every step of the way.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="flex justify-center mb-3">
                      <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{stat.number}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.pexels.com/photos/7176026/pexels-photo-7176026.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Professional coach"
              className="w-full h-96 object-cover rounded-2xl shadow-2xl"
            />
            <div className="absolute top-6 right-6 bg-white p-4 rounded-xl shadow-lg">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-teal-600" />
                <span className="text-sm font-semibold text-gray-900">Certified Coach</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
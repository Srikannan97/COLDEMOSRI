import React from 'react';
import { Award, Clock, Users, Heart } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Users, number: '2,000+', label: 'Couples Assessed' },
    { icon: Clock, number: '5+', label: 'Years Experience' },
    { icon: Award, number: '94%', label: 'Report Valuable Insights' },
    { icon: Heart, number: 'FREE', label: 'Always & Forever' }
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Our Free Assessment Works
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                Our assessment combines decades of relationship research with ancient wisdom traditions. 
                Unlike generic compatibility tests, we analyze 10 core relationship domains plus optional 
                spiritual insights to give you the most complete understanding of your relationship dynamics.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Whether you're in a relationship or single, our expert coaches provide personalised insights 
                that help you build deeper connections, improve communication, and create the love you deserve. 
                Best of all, it's completely free with no hidden costs or commitments.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="flex justify-center mb-3">
                      <div className="w-12 h-12 bg-baltic-600 rounded-xl flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-baltic-600 mb-1">{stat.number}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.pexels.com/photos/5699456/pexels-photo-5699456.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Happy couple after assessment"
              className="w-full h-96 object-cover rounded-2xl shadow-2xl"
            />
            <div className="absolute top-6 right-6 bg-white p-4 rounded-xl shadow-lg border border-gray-100">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-baltic-600" />
                <span className="text-sm font-semibold text-gray-900">Expert Analysis</span>
              </div>
            </div>
            <div className="absolute bottom-6 left-6 bg-white p-4 rounded-xl shadow-lg border border-gray-100">
              <div className="flex items-center gap-2">
                <div className="text-lg">✨</div>
                <span className="text-sm font-semibold text-gray-900">Spiritual Insights</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
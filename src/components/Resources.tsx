import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Play, Download, ArrowRight } from 'lucide-react';

const Resources = () => {
  const navigate = useNavigate();

  const resources = [
    {
      type: 'Article',
      title: '5 Communication Patterns That Strengthen Relationships',
      description: 'Learn the essential communication techniques that research shows improve relationship satisfaction.',
      icon: BookOpen,
      readTime: '8 min read',
      category: 'Communication',
      path: '/resources/communication-patterns'
    },
    {
      type: 'Video',
      title: 'Building Emotional Intimacy: A Step-by-Step Guide',
      description: 'Watch our comprehensive guide to creating deeper emotional connections with your partner.',
      icon: Play,
      readTime: '15 min watch',
      category: 'Intimacy'
    },
    {
      type: 'Worksheet',
      title: 'Relationship Values Assessment',
      description: 'Discover your core relationship values and how to align them with your partner\'s.',
      icon: Download,
      readTime: '20 min exercise',
      category: 'Self-Discovery',
      path: '/resources/values-assessment'
    },
    {
      type: 'Article',
      title: 'Navigating Conflict: From Argument to Understanding',
      description: 'Transform conflicts into opportunities for growth and deeper understanding.',
      icon: BookOpen,
      readTime: '12 min read',
      category: 'Conflict Resolution',
      path: '/resources/conflict-navigation'
    },
    {
      type: 'Video',
      title: 'Love Languages in Action: Real Examples',
      description: 'See how understanding love languages can transform your relationship dynamics.',
      icon: Play,
      readTime: '10 min watch',
      category: 'Love Languages'
    },
    {
      type: 'Worksheet',
      title: 'Weekly Relationship Check-in Template',
      description: 'A structured template for regular relationship maintenance and growth.',
      icon: Download,
      readTime: '5 min setup',
      category: 'Maintenance'
    }
  ];

  const categories = ['All', 'Communication', 'Intimacy', 'Self-Discovery', 'Conflict Resolution', 'Love Languages', 'Maintenance'];
  const [selectedCategory, setSelectedCategory] = React.useState('All');

  const filteredResources = selectedCategory === 'All' 
    ? resources 
    : resources.filter(resource => resource.category === selectedCategory);

  return (
    <section id="resources" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Free Resources
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Start your relationship journey with our curated collection of articles, 
            videos, and worksheets designed by relationship experts.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-teal-50 hover:text-teal-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredResources.map((resource, index) => {
            const IconComponent = resource.icon;
            return (
              <div
                key={index}
                className="group bg-white rounded-2xl p-6 hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100 hover:border-teal-200"
                onClick={() => resource.path ? navigate(resource.path) : undefined}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center group-hover:bg-teal-200 transition-colors duration-300">
                    <IconComponent className="h-6 w-6 text-teal-600" />
                  </div>
                  <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-full">
                    {resource.type}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors duration-300">
                  {resource.title}
                </h3>
                
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  {resource.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{resource.readTime}</span>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <button className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg transition-colors duration-200 font-semibold">
            View All Resources
          </button>
        </div>
      </div>
    </section>
  );
};

export default Resources;
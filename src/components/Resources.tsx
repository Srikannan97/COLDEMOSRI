import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Play, 
  Download, 
  ArrowRight, 
  Users, 
  Heart, 
  MessageCircle, 
  Target, 
  Calendar, 
  Lightbulb,
  TrendingUp,
  Clock,
  Star,
  Award,
  CheckCircle
} from 'lucide-react';

const Resources = () => {
  const navigate = useNavigate();

  const featuredResources = [
    {
      type: 'Article',
      title: '5 Communication Patterns That Strengthen Relationships',
      description: 'Learn the essential communication techniques that research shows improve relationship satisfaction by 73%.',
      icon: MessageCircle,
      readTime: '8 min read',
      category: 'Communication',
      path: '/resources/communication-patterns',
      featured: true,
      difficulty: 'Beginner',
      rating: 4.9
    },
    {
      type: 'Article',
      title: 'Navigating Conflict: From Argument to Understanding',
      description: 'Transform conflicts into opportunities for growth with a proven 5-stage framework.',
      icon: Users,
      readTime: '12 min read',
      category: 'Conflict Resolution',
      path: '/resources/conflict-navigation',
      featured: true,
      difficulty: 'Intermediate',
      rating: 4.8
    },
    {
      type: 'Worksheet',
      title: 'Relationship Values Assessment',
      description: 'Discover your core relationship values and create alignment with your partner through this comprehensive 48-value assessment.',
      icon: Target,
      readTime: '25 min exercise',
      category: 'Self-Discovery',
      path: '/resources/values-assessment',
      featured: true,
      difficulty: 'Beginner',
      rating: 4.9
    },
    {
      type: 'Worksheet',
      title: 'Weekly Relationship Check-in Template',
      description: 'A comprehensive 9-section weekly review covering intimacy, communication, goals, and growth planning.',
      icon: Calendar,
      readTime: '20 min exercise',
      category: 'Maintenance',
      path: '/resources/weekly-checkin',
      featured: true,
      difficulty: 'Beginner',
      rating: 4.7
    }
  ];

  const additionalResources = [
    {
      type: 'Video',
      title: 'Building Emotional Intimacy: A Step-by-Step Guide',
      description: 'Watch our comprehensive guide to creating deeper emotional connections with practical exercises.',
      icon: Play,
      readTime: '15 min watch',
      category: 'Intimacy',
     path: '/resources/emotional-intimacy-guide',
      difficulty: 'Beginner',
      rating: 4.6
    },
    {
      type: 'Video',
      title: 'Date Night Ideas That Actually Connect You',
      description: 'Move beyond dinner and movies with creative date ideas designed to deepen your bond with 20+ research-backed activities.',
      icon: Calendar,
      readTime: '8 min watch',
      category: 'Connection',
      path: '/resources/date-night-ideas',
      difficulty: 'Beginner',
      rating: 4.4
    },
    {
      type: 'Video',
      title: 'Mindful Communication Techniques',
      description: 'Learn mindfulness practices that improve listening, empathy, and emotional regulation with 6 interactive techniques.',
      icon: Lightbulb,
      readTime: '20 min watch',
      category: 'Mindfulness',
      path: '/resources/mindful-communication',
      difficulty: 'Intermediate',
      rating: 4.7
    },
    {
      type: 'Video',
      title: 'Love Languages in Action: Real Relationship Examples',
      description: 'See how understanding love languages can transform your relationship dynamics with real couple stories.',
      icon: Play,
      readTime: '12 min watch',
      category: 'Love Languages',
      difficulty: 'Beginner',
      rating: 4.8
    },
    {
      type: 'Article',
      title: 'The Science of Lasting Love: What Research Reveals',
      description: 'Explore the latest relationship research and evidence-based practices from leading experts.',
      icon: BookOpen,
      readTime: '10 min read',
      category: 'Research',
     path: '/resources/science-of-love',
      difficulty: 'Intermediate',
      rating: 4.5
    },
    {
      type: 'Worksheet',
      title: 'Daily Appreciation Practice Guide',
      description: 'Build a sustainable gratitude practice with 30 different appreciation techniques.',
      icon: Heart,
      readTime: '15 min setup',
      category: 'Gratitude',
     path: '/resources/daily-appreciation',
      difficulty: 'Beginner',
      rating: 4.7
    },
    {
      type: 'Article',
      title: 'Creating Emotional Safety in Relationships',
      description: 'Learn how to build trust and emotional safety that allows vulnerability and deep connection.',
      icon: Heart,
      readTime: '9 min read',
      category: 'Trust',
     path: '/resources/emotional-safety',
      difficulty: 'Intermediate',
      rating: 4.9
    },
    {
      type: 'Worksheet',
      title: 'Conflict Resolution Toolkit',
      description: 'Step-by-step templates for navigating difficult conversations and resolving disagreements.',
      icon: Users,
      readTime: '30 min exercise',
      category: 'Conflict Resolution',
     path: '/resources/conflict-toolkit',
      difficulty: 'Advanced',
      rating: 4.6
    },
    {
      type: 'Article',
      title: 'Rebuilding Trust After Betrayal',
      description: 'A comprehensive guide to healing and rebuilding trust when it has been broken.',
      icon: TrendingUp,
      readTime: '15 min read',
      category: 'Trust',
     path: '/resources/trust-after-betrayal',
      difficulty: 'Advanced',
      rating: 4.8
    },
    {
      type: 'Worksheet',
      title: 'Financial Values and Goals Alignment',
      description: 'Navigate money conversations and create shared financial goals with structured exercises.',
      icon: Target,
      readTime: '45 min exercise',
      category: 'Financial',
     path: '/resources/financial-alignment',
      difficulty: 'Intermediate',
      rating: 4.5
    },
    {
      type: 'Article',
      title: 'Long-Distance Relationship Success Strategies',
      description: 'Specific techniques for maintaining intimacy and connection across distance.',
      icon: Heart,
      readTime: '11 min read',
      category: 'Long-Distance',
     path: '/resources/long-distance-relationships',
      difficulty: 'Intermediate',
      rating: 4.6
    },
    {
      type: 'Worksheet',
      title: 'Relationship Boundaries Assessment',
      description: 'Identify healthy boundaries and learn to communicate them effectively with your partner.',
      icon: BookOpen,
      readTime: '35 min exercise',
      category: 'Boundaries',
     path: '/resources/boundaries-assessment',
     difficulty: 'Advanced',
     rating: 4.8
   },
   {
     type: 'Video',
     title: 'Love Languages in Action: Real Relationship Examples',
     description: 'See how understanding love languages transforms relationship dynamics with real couple stories and examples.',
     icon: Star,
     readTime: '12 min watch',
     category: 'Love Languages',
     path: '/resources/love-languages-guide',
     difficulty: 'Beginner',
     rating: 4.8
   },
   {
     type: 'Video',
     title: 'Mindful Communication Techniques',
     description: 'Learn mindfulness practices that improve listening, empathy, and emotional regulation with 6 interactive techniques.',
     icon: Lightbulb,
     readTime: '20 min watch',
     category: 'Mindfulness',
     path: '/resources/mindful-communication',
      difficulty: 'Advanced',
      rating: 4.8
    }
  ];

  const allResources = [...featuredResources, ...additionalResources];

  const categories = [
    'All', 
    'Communication', 
    'Conflict Resolution', 
    'Intimacy', 
    'Self-Discovery', 
    'Love Languages', 
    'Trust',
    'Maintenance', 
    'Research',
    'Gratitude',
    'Connection',
    'Financial',
    'Mindfulness',
    'Long-Distance',
    'Boundaries'
  ];
  
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = React.useState('All');

  const filteredResources = allResources.filter(resource => {
    const categoryMatch = selectedCategory === 'All' || resource.category === selectedCategory;
    const difficultyMatch = selectedDifficulty === 'All' || resource.difficulty === selectedDifficulty;
    return categoryMatch && difficultyMatch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'Intermediate': return 'text-amber-600 bg-amber-100 dark:bg-amber-900/20';
      case 'Advanced': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Article': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20';
      case 'Video': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/20';
      case 'Worksheet': return 'text-teal-600 bg-teal-100 dark:bg-teal-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700';
    }
  };

  return (
    <section id="resources" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Relationship Resource Library
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
            Evidence-based tools, exercises, and insights to strengthen your relationship. 
            Our curated collection includes articles, videos, and interactive worksheets designed by relationship experts.
          </p>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">{allResources.length}+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Resources</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-rose-600">{categories.length - 1}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Categories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">4.7★</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">Free</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">All Content</div>
            </div>
          </div>
        </div>

        {/* Featured Resources */}
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-8">
            <Star className="h-6 w-6 text-amber-500" />
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">Featured Resources</h3>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredResources.map((resource, index) => {
              const IconComponent = resource.icon;
              return (
                <div
                  key={index}
                  className="group bg-white dark:bg-gray-800 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-200 dark:border-gray-700 hover:border-teal-300 dark:hover:border-teal-600"
                  onClick={() => resource.path ? navigate(resource.path) : undefined}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center group-hover:bg-teal-200 dark:group-hover:bg-teal-800/30 transition-colors duration-300">
                      <IconComponent className="h-6 w-6 text-teal-600" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-500" />
                      <span className="text-xs text-gray-600 dark:text-gray-400">{resource.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getTypeColor(resource.type)}`}>
                      {resource.type}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getDifficultyColor(resource.difficulty)}`}>
                      {resource.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 group-hover:text-teal-600 transition-colors duration-300 line-clamp-2">
                    {resource.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4 line-clamp-3">
                    {resource.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {resource.readTime}
                    </span>
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">All Resources</h3>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 self-center">Category:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div className="flex flex-wrap gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 self-center">Level:</span>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                >
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((difficulty) => (
                    <option key={difficulty} value={difficulty}>{difficulty}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* All Resources Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {filteredResources.map((resource, index) => {
            const IconComponent = resource.icon;
            return (
              <div
                key={index}
                className="group bg-white dark:bg-gray-800 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100 dark:border-gray-700 hover:border-teal-200 dark:hover:border-teal-700"
                onClick={() => resource.path ? navigate(resource.path) : undefined}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center group-hover:bg-teal-100 dark:group-hover:bg-teal-900/30 transition-colors duration-300">
                    <IconComponent className="h-6 w-6 text-gray-600 dark:text-gray-400 group-hover:text-teal-600" />
                  </div>
                  {resource.featured && (
                    <div className="flex items-center gap-1 bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-full text-xs font-medium">
                      <Star className="h-3 w-3" />
                      Featured
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${getTypeColor(resource.type)}`}>
                    {resource.type}
                  </span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${getDifficultyColor(resource.difficulty)}`}>
                    {resource.difficulty}
                  </span>
                  {resource.rating && (
                    <div className="flex items-center gap-1 ml-auto">
                      <Star className="h-3 w-3 text-amber-500" />
                      <span className="text-xs text-gray-600 dark:text-gray-400">{resource.rating}</span>
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 group-hover:text-teal-600 transition-colors duration-300">
                  {resource.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
                  {resource.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {resource.readTime}
                  </span>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Resource Categories Overview */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 mb-12">
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
            Resource Categories
          </h3>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[
              { name: 'Communication', icon: MessageCircle, count: allResources.filter(r => r.category === 'Communication').length },
              { name: 'Conflict Resolution', icon: Users, count: allResources.filter(r => r.category === 'Conflict Resolution').length },
              { name: 'Intimacy', icon: Heart, count: allResources.filter(r => r.category === 'Intimacy').length },
              { name: 'Trust', icon: TrendingUp, count: allResources.filter(r => r.category === 'Trust').length },
              { name: 'Self-Discovery', icon: Target, count: allResources.filter(r => r.category === 'Self-Discovery').length },
              { name: 'Love Languages', icon: Star, count: allResources.filter(r => r.category === 'Love Languages').length },
              { name: 'Maintenance', icon: Calendar, count: allResources.filter(r => r.category === 'Maintenance').length },
              { name: 'Mindfulness', icon: Lightbulb, count: allResources.filter(r => r.category === 'Mindfulness').length }
            ].map((category, index) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={index}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                    selectedCategory === category.name
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <IconComponent className="h-6 w-6 text-teal-600 mb-2" />
                  <div className="font-medium text-gray-900 dark:text-white text-sm">{category.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{category.count} resources</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
          <Award className="h-12 w-12 text-teal-600 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            Ready for Personalized Guidance?
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
            While these resources provide valuable insights, our comprehensive relationship assessment 
            offers personalized recommendations based on your unique relationship dynamics.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg transition-colors duration-200 font-semibold text-lg flex items-center gap-2"
            >
              Take Our Assessment
              <Target className="h-5 w-5" />
            </button>
            <button className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg transition-colors duration-200 font-semibold text-lg">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Resources;
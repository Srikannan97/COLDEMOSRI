import React, { useState, useEffect } from 'react';
import {
  Users,
  MessageCircle,
  Heart,
  TrendingUp,
  Clock,
  Star,
  Award,
  BookOpen,
  Zap,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Activity,
  Globe,
  Shield,
  UserPlus,
  Bookmark,
  Eye
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import * as database from '../../lib/database';

interface CommunityOverview {
  total_members: number;
  active_discussions: number;
  recent_posts: number;
  success_stories: number;
  mentor_connections: number;
  weekly_growth: number;
}

interface FeaturedContent {
  id: string;
  type: 'discussion' | 'success_story' | 'resource' | 'event';
  title: string;
  summary: string;
  author: string;
  engagement_score: number;
  created_at: string;
  tags: string[];
}

interface TrendingTopic {
  id: string;
  topic: string;
  post_count: number;
  growth_rate: number;
  category: string;
}

const CommunityDashboard: React.FC = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState<CommunityOverview | null>(null);
  const [featuredContent, setFeaturedContent] = useState<FeaturedContent[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    if (user?.id) {
      loadCommunityData();
    }
  }, [user?.id]);

  const loadCommunityData = async () => {
    try {
      setIsLoading(true);
      
      // Load all community data in parallel
      const [overviewData, contentData, topicsData] = await Promise.all([
        database.getCommunityOverview(),
        database.getFeaturedContent(),
        database.getTrendingTopics()
      ]);
      
      setOverview(overviewData);
      setFeaturedContent(contentData);
      setTrendingTopics(topicsData);
    } catch (error) {
      console.error('Failed to load community data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'discussion': return MessageCircle;
      case 'success_story': return Heart;
      case 'resource': return BookOpen;
      case 'event': return Activity;
      default: return MessageCircle;
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case 'discussion': return 'text-blue-600 bg-blue-100';
      case 'success_story': return 'text-green-600 bg-green-100';
      case 'resource': return 'text-purple-600 bg-purple-100';
      case 'event': return 'text-orange-600 bg-orange-100';
      default: return 'text-blue-600 bg-blue-100';
    }
  };

  const filteredContent = featuredContent.filter(content => 
    activeFilter === 'all' || content.type === activeFilter
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Users className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading community dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">HeartConnect Community</h1>
            <p className="text-xl text-teal-100 mb-6">
              Join a supportive community of individuals on their relationship journey
            </p>
            <div className="flex items-center justify-center gap-8 text-teal-100">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                <span>{overview?.total_members?.toLocaleString() || 0} Members</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                <span>{overview?.active_discussions || 0} Active Discussions</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                <span>+{overview?.weekly_growth || 0}% This Week</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Recent Posts
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {overview?.recent_posts || 0}
                      </p>
                    </div>
                    <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <MessageCircle className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Last 24 hours
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Success Stories
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {overview?.success_stories || 0}
                      </p>
                    </div>
                    <div className="h-12 w-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Heart className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Shared this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Mentor Connections
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {overview?.mentor_connections || 0}
                      </p>
                    </div>
                    <div className="h-12 w-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <UserPlus className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Active connections
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Community Growth
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        +{overview?.weekly_growth || 0}%
                      </p>
                    </div>
                    <div className="h-12 w-12 bg-teal-100 dark:bg-teal-900/20 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-teal-600" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    This week
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Content Filters and Search */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Community Feed</CardTitle>
                  <button className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors">
                    <Plus className="h-4 w-4" />
                    Create Post
                  </button>
                </div>
                <CardDescription>
                  Discover discussions, success stories, and resources from the community
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filter Tabs */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                    {[
                      { id: 'all', label: 'All', icon: Globe },
                      { id: 'discussion', label: 'Discussions', icon: MessageCircle },
                      { id: 'success_story', label: 'Success Stories', icon: Heart },
                      { id: 'resource', label: 'Resources', icon: BookOpen }
                    ].map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => setActiveFilter(id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          activeFilter === id
                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex-1 relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search community content..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                {/* Featured Content */}
                <div className="space-y-4">
                  {filteredContent.length > 0 ? (
                    filteredContent.map((content) => {
                      const IconComponent = getContentTypeIcon(content.type);
                      const colorClasses = getContentTypeColor(content.type);
                      
                      return (
                        <div
                          key={content.id}
                          className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 cursor-pointer group"
                        >
                          <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-lg ${colorClasses}`}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-teal-600 transition-colors">
                                    {content.title}
                                  </h3>
                                  {content.type === 'success_story' && (
                                    <span className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">
                                      Success Story
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                  <Eye className="h-4 w-4" />
                                  <span>{content.engagement_score}</span>
                                </div>
                              </div>
                              
                              <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                                {content.summary}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="text-sm text-gray-500 dark:text-gray-400">
                                    by {content.author}
                                  </span>
                                  <span className="text-sm text-gray-400 dark:text-gray-500">
                                    {new Date(content.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {content.tags.slice(0, 3).map((tag, index) => (
                                    <span
                                      key={index}
                                      className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded text-xs"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-teal-600 transition-colors" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12">
                      <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400 mb-2">
                        No content found for this filter
                      </p>
                      <p className="text-sm text-gray-400">
                        Try adjusting your filters or search terms
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Trending Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Trending Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trendingTopics.length > 0 ? (
                    trendingTopics.map((topic, index) => (
                      <div
                        key={topic.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                      >
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {topic.topic}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {topic.post_count} posts
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            +{topic.growth_rate}%
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                      <Zap className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        No trending topics yet
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <button className="w-full flex items-center gap-3 p-3 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-colors">
                    <MessageCircle className="h-5 w-5" />
                    <span className="font-medium">Start Discussion</span>
                  </button>
                  
                  <button className="w-full flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                    <Heart className="h-5 w-5" />
                    <span className="font-medium">Share Success Story</span>
                  </button>
                  
                  <button className="w-full flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
                    <UserPlus className="h-5 w-5" />
                    <span className="font-medium">Find Mentor</span>
                  </button>
                  
                  <button className="w-full flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                    <BookOpen className="h-5 w-5" />
                    <span className="font-medium">Browse Resources</span>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Community Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Community Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-300">
                      Maintain anonymity and respect privacy
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-300">
                      Share experiences constructively
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-300">
                      Support others with empathy
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-teal-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-300">
                      Report inappropriate content
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityDashboard;
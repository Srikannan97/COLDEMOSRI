import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  Filter,
  Users,
  MessageCircle,
  Heart,
  BookOpen,
  Star,
  Calendar,
  TrendingUp,
  Tag,
  MapPin,
  Clock,
  Eye,
  Bookmark,
  Share2,
  ThumbsUp,
  MessageSquare,
  ChevronDown,
  X,
  Grid,
  List,
  SlidersHorizontal,
  Globe
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import * as database from '../../lib/database';

interface SearchResult {
  id: string;
  type: 'user' | 'post' | 'discussion' | 'success_story' | 'resource' | 'group';
  title: string;
  content?: string;
  summary: string;
  author: string;
  author_handle: string;
  tags: string[];
  created_at: string;
  engagement_score: number;
  relevance_score: number;
  metadata: {
    likes?: number;
    comments?: number;
    views?: number;
    bookmarks?: number;
    location?: string;
    category?: string;
    difficulty_level?: string;
  };
}

interface SearchFilters {
  content_types: string[];
  date_range: 'all' | '24h' | '7d' | '30d' | '90d';
  engagement_level: 'all' | 'low' | 'medium' | 'high';
  tags: string[];
  location: string;
  sort_by: 'relevance' | 'recent' | 'popular' | 'engagement';
}

interface TrendingTag {
  tag: string;
  count: number;
  growth_rate: number;
  category: string;
}

interface PopularSearch {
  query: string;
  count: number;
  category: string;
}

const CommunitySearchDiscovery: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    content_types: [],
    date_range: 'all',
    engagement_level: 'all',
    tags: [],
    location: '',
    sort_by: 'relevance'
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [trendingTags, setTrendingTags] = useState<TrendingTag[]>([]);
  const [popularSearches, setPopularSearches] = useState<PopularSearch[]>([]);
  const [savedSearches, setSavedSearches] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      if (query.trim()) {
        performSearch(query);
      } else {
        setSearchResults([]);
      }
    }, 300),
    [filters]
  );

  useEffect(() => {
    loadTrendingData();
    loadUserPreferences();
  }, []);

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  const loadTrendingData = async () => {
    try {
      const [trendsData, popularData] = await Promise.all([
        database.getTrendingTags(),
        database.getPopularSearches()
      ]);
      
      setTrendingTags(trendsData);
      setPopularSearches(popularData);
    } catch (error) {
      console.error('Failed to load trending data:', error);
    }
  };

  const loadUserPreferences = async () => {
    try {
      const [saved, recent] = await Promise.all([
        database.getUserSavedSearches(user?.id),
        database.getUserRecentSearches(user?.id)
      ]);
      
      setSavedSearches(saved);
      setRecentSearches(recent);
    } catch (error) {
      console.error('Failed to load user preferences:', error);
    }
  };

  const performSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const results = await database.searchCommunityContent({
        query,
        filters,
        user_id: user?.id
      });
      
      setSearchResults(results);
      
      // Save to recent searches
      if (user?.id && query.trim()) {
        await database.saveRecentSearch(user.id, query);
        setRecentSearches(prev => [query, ...prev.filter(s => s !== query)].slice(0, 10));
      }
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const addTagFilter = (tag: string) => {
    if (!filters.tags.includes(tag)) {
      setFilters(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
  };

  const removeTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const saveSearch = async (query: string) => {
    try {
      await database.saveUserSearch(user!.id, query, filters);
      setSavedSearches(prev => [...prev, query]);
    } catch (error) {
      console.error('Failed to save search:', error);
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'user': return Users;
      case 'discussion': return MessageCircle;
      case 'success_story': return Heart;
      case 'resource': return BookOpen;
      case 'group': return Users;
      default: return MessageCircle;
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case 'user': return 'text-blue-600 bg-blue-100';
      case 'discussion': return 'text-purple-600 bg-purple-100';
      case 'success_story': return 'text-green-600 bg-green-100';
      case 'resource': return 'text-orange-600 bg-orange-100';
      case 'group': return 'text-teal-600 bg-teal-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderSearchFilters = () => (
    <Card className={`transition-all duration-300 ${showFilters ? 'block' : 'hidden'}`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Search Filters</span>
          <button
            onClick={() => setShowFilters(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Content Types */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Content Types
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'discussion', label: 'Discussions', icon: MessageCircle },
              { value: 'success_story', label: 'Success Stories', icon: Heart },
              { value: 'resource', label: 'Resources', icon: BookOpen },
              { value: 'user', label: 'Users', icon: Users }
            ].map(({ value, label, icon: Icon }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.content_types.includes(value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({ ...prev, content_types: [...prev.content_types, value] }));
                    } else {
                      setFilters(prev => ({ ...prev, content_types: prev.content_types.filter(t => t !== value) }));
                    }
                  }}
                  className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                />
                <Icon className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Date Range
          </label>
          <select
            value={filters.date_range}
            onChange={(e) => handleFilterChange('date_range', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Time</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>

        {/* Engagement Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Engagement Level
          </label>
          <select
            value={filters.engagement_level}
            onChange={(e) => handleFilterChange('engagement_level', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Levels</option>
            <option value="high">High Engagement</option>
            <option value="medium">Medium Engagement</option>
            <option value="low">Low Engagement</option>
          </select>
        </div>

        {/* Tags Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tags
          </label>
          {filters.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {filters.tags.map(tag => (
                <span
                  key={tag}
                  className="flex items-center gap-1 bg-teal-100 dark:bg-teal-900/20 text-teal-800 dark:text-teal-300 px-2 py-1 rounded-full text-sm"
                >
                  {tag}
                  <button
                    onClick={() => removeTagFilter(tag)}
                    className="hover:text-teal-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Click on trending tags below to add them to your search
          </div>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Sort Results By
          </label>
          <select
            value={filters.sort_by}
            onChange={(e) => handleFilterChange('sort_by', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="relevance">Relevance</option>
            <option value="recent">Most Recent</option>
            <option value="popular">Most Popular</option>
            <option value="engagement">Highest Engagement</option>
          </select>
        </div>
      </CardContent>
    </Card>
  );

  const renderSearchResult = (result: SearchResult, index: number) => {
    const ContentIcon = getContentTypeIcon(result.type);
    const contentColor = getContentTypeColor(result.type);

    return (
      <Card
        key={result.id}
        className="hover:shadow-lg transition-all duration-200 cursor-pointer group"
      >
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-lg ${contentColor}`}>
              <ContentIcon className="h-5 w-5" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-teal-600 transition-colors">
                  {result.title}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Relevance: {Math.round(result.relevance_score)}%
                  </span>
                  <Bookmark className="h-4 w-4 text-gray-400 hover:text-teal-600 cursor-pointer transition-colors" />
                </div>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                {result.summary}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  <span>by {result.author_handle}</span>
                  <span>{new Date(result.created_at).toLocaleDateString()}</span>
                  {result.metadata.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {result.metadata.location}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  {result.metadata.likes && (
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      {result.metadata.likes}
                    </span>
                  )}
                  {result.metadata.comments && (
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {result.metadata.comments}
                    </span>
                  )}
                  {result.metadata.views && (
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {result.metadata.views}
                    </span>
                  )}
                </div>
              </div>
              
              {result.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {result.tags.slice(0, 5).map((tag, tagIndex) => (
                    <button
                      key={tagIndex}
                      onClick={() => addTagFilter(tag)}
                      className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded text-xs hover:bg-teal-100 hover:text-teal-700 transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Community Discovery
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Explore discussions, stories, and resources from the HeartConnect community
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Search Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search Bar */}
            <Card>
              <CardContent className="p-6">
                <div className="flex gap-4 mb-4">
                  <div className="flex-1 relative">
                    <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search for discussions, stories, resources, or users..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-lg"
                    />
                  </div>
                  
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-3 border rounded-lg transition-colors ${
                      showFilters
                        ? 'border-teal-500 bg-teal-50 text-teal-700'
                        : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <SlidersHorizontal className="h-5 w-5" />
                    Filters
                  </button>
                  
                  <div className="flex border border-gray-300 rounded-lg">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-3 ${
                        viewMode === 'grid'
                          ? 'bg-teal-50 text-teal-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Grid className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-3 border-l border-gray-300 ${
                        viewMode === 'list'
                          ? 'bg-teal-50 text-teal-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <List className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Active Filters Display */}
                {(filters.content_types.length > 0 || filters.tags.length > 0 || filters.date_range !== 'all') && (
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                    {filters.content_types.map(type => (
                      <span
                        key={type}
                        className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-sm"
                      >
                        {type.replace('_', ' ')}
                        <button
                          onClick={() => setFilters(prev => ({
                            ...prev,
                            content_types: prev.content_types.filter(t => t !== type)
                          }))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    
                    {filters.tags.map(tag => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 bg-teal-100 dark:bg-teal-900/20 text-teal-800 dark:text-teal-300 px-3 py-1 rounded-full text-sm"
                      >
                        {tag}
                        <button onClick={() => removeTagFilter(tag)}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    
                    {filters.date_range !== 'all' && (
                      <span className="flex items-center gap-1 bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-sm">
                        {filters.date_range}
                        <button onClick={() => handleFilterChange('date_range', 'all')}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Filters Panel */}
            {renderSearchFilters()}

            {/* Search Results */}
            {searchQuery && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Search Results
                    </h2>
                    {!isSearching && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        ({searchResults.length} results)
                      </span>
                    )}
                  </div>
                  
                  {searchQuery && user?.id && (
                    <button
                      onClick={() => saveSearch(searchQuery)}
                      className="flex items-center gap-2 px-3 py-1 text-sm text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                    >
                      <Bookmark className="h-4 w-4" />
                      Save Search
                    </button>
                  )}
                </div>

                {isSearching ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Searching...</p>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="space-y-4">
                    {searchResults.map((result, index) => renderSearchResult(result, index))}
                  </div>
                ) : searchQuery && (
                  <div className="text-center py-12">
                    <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No results found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Try adjusting your search terms or filters
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Trending Tags */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Trending Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {trendingTags.slice(0, 8).map((tag, index) => (
                    <button
                      key={index}
                      onClick={() => addTagFilter(tag.tag)}
                      className="w-full flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors text-left"
                    >
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          #{tag.tag}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {tag.count} posts
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-green-600">
                        <TrendingUp className="h-3 w-3" />
                        <span className="text-sm">+{tag.growth_rate}%</span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Popular Searches */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Popular Searches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {popularSearches.slice(0, 6).map((search, index) => (
                    <button
                      key={index}
                      onClick={() => setSearchQuery(search.query)}
                      className="w-full text-left p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {search.query}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {search.count} searches • {search.category}
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Recent Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recentSearches.slice(0, 5).map((search, index) => (
                      <button
                        key={index}
                        onClick={() => setSearchQuery(search)}
                        className="w-full text-left p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Saved Searches */}
            {savedSearches.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bookmark className="h-5 w-5" />
                    Saved Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {savedSearches.slice(0, 5).map((search, index) => (
                      <button
                        key={index}
                        onClick={() => setSearchQuery(search)}
                        className="w-full text-left p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export default CommunitySearchDiscovery;
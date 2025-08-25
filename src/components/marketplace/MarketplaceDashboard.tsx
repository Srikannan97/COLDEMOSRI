import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Star, 
  Download, 
  DollarSign,
  TrendingUp,
  Users,
  BookOpen,
  Award,
  Globe,
  Lightbulb
} from 'lucide-react';
import { getMarketplaceResources, getResourceCategories } from '../../lib/marketplace/marketplace-database';
import type { MarketplaceResource, ResourceCategory } from '../../types/database';

export const MarketplaceDashboard: React.FC = () => {
  const [resources, setResources] = useState<MarketplaceResource[]>([]);
  const [categories, setCategories] = useState<ResourceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [priceRange, setPriceRange] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');

  useEffect(() => {
    loadMarketplaceData();
  }, []);

  const loadMarketplaceData = async () => {
    try {
      setLoading(true);
      const [resourcesData, categoriesData] = await Promise.all([
        getMarketplaceResources({
          limit: 20,
          offset: 0
        }),
        getResourceCategories()
      ]);
      
      setResources(resourcesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (searchQuery) filters.searchQuery = searchQuery;
      if (selectedCategory) filters.category = selectedCategory;
      if (selectedType) filters.resourceType = selectedType;
      
      if (priceRange) {
        switch (priceRange) {
          case 'free':
            filters.maxPrice = 0;
            break;
          case 'under-50':
            filters.maxPrice = 50;
            break;
          case 'under-100':
            filters.maxPrice = 100;
            break;
        }
      }

      const filteredResources = await getMarketplaceResources(filters);
      setResources(filteredResources);
    } catch (error) {
      console.error('Error applying filters:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(price);
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Resource Marketplace</h1>
          <p className="text-gray-600">
            Discover, purchase, and share professional coaching resources and methodologies
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Resources</p>
                  <p className="text-2xl font-bold text-gray-900">{resources.length}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Creators</p>
                  <p className="text-2xl font-bold text-gray-900">128</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Downloads</p>
                  <p className="text-2xl font-bold text-gray-900">12.5K</p>
                </div>
                <Download className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Revenue Generated</p>
                  <p className="text-2xl font-bold text-gray-900">$48.2K</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="resources" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="knowledge-base">Knowledge Base</TabsTrigger>
            <TabsTrigger value="case-studies">Case Studies</TabsTrigger>
            <TabsTrigger value="innovations">Innovations</TabsTrigger>
            <TabsTrigger value="collaborate">Collaborate</TabsTrigger>
          </TabsList>

          <TabsContent value="resources" className="mt-6">
            {/* Search and Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4 items-end">
                  <div className="flex-1 min-w-[300px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search Resources
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        placeholder="Search by title, description, or tags..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="min-w-[150px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Categories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[150px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type
                    </label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Types</SelectItem>
                        <SelectItem value="methodology">Methodology</SelectItem>
                        <SelectItem value="tool">Tool</SelectItem>
                        <SelectItem value="template">Template</SelectItem>
                        <SelectItem value="course">Course</SelectItem>
                        <SelectItem value="assessment">Assessment</SelectItem>
                        <SelectItem value="guide">Guide</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[150px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price Range
                    </label>
                    <Select value={priceRange} onValueChange={setPriceRange}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Prices" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Prices</SelectItem>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="under-50">Under $50</SelectItem>
                        <SelectItem value="under-100">Under $100</SelectItem>
                        <SelectItem value="over-100">$100+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={applyFilters} className="bg-blue-600 hover:bg-blue-700">
                    <Filter className="h-4 w-4 mr-2" />
                    Apply Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {resources.map((resource) => (
                <Card key={resource.id} className="group hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-0">
                    {/* Resource Image */}
                    <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-100 rounded-t-lg flex items-center justify-center">
                      {resource.thumbnail_url ? (
                        <img 
                          src={resource.thumbnail_url} 
                          alt={resource.title}
                          className="w-full h-full object-cover rounded-t-lg"
                        />
                      ) : (
                        <div className="text-center">
                          <BookOpen className="h-12 w-12 text-blue-400 mx-auto mb-2" />
                          <span className="text-sm text-blue-600 capitalize">
                            {resource.resource_type}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      {/* Resource Header */}
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {resource.title}
                        </h3>
                        {resource.featured && (
                          <Award className="h-4 w-4 text-yellow-500 flex-shrink-0 ml-2" />
                        )}
                      </div>

                      {/* Resource Description */}
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {resource.description}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {resource.tags.slice(0, 3).map((tag, index) => (
                          <span 
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                        {resource.tags.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{resource.tags.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Resource Metadata */}
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-2 py-1 text-xs rounded-md ${getDifficultyColor(resource.difficulty_level)}`}>
                          {resource.difficulty_level}
                        </span>
                        
                        <div className="flex items-center text-sm text-gray-500">
                          <Star className="h-3 w-3 text-yellow-400 mr-1" />
                          {resource.effectiveness_rating.toFixed(1)}
                          <span className="mx-1">·</span>
                          <Download className="h-3 w-3 mr-1" />
                          {resource.download_count}
                        </div>
                      </div>

                      {/* Cultural Adaptations */}
                      {resource.cultural_adaptations.length > 0 && (
                        <div className="flex items-center mb-3">
                          <Globe className="h-3 w-3 text-green-600 mr-1" />
                          <span className="text-xs text-green-600">
                            {resource.cultural_adaptations.length} cultural adaptations
                          </span>
                        </div>
                      )}

                      {/* Price and Action */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="text-lg font-bold text-gray-900">
                          {resource.pricing_model === 'free' ? (
                            <span className="text-green-600">Free</span>
                          ) : (
                            <span>{formatPrice(resource.price, resource.currency)}</span>
                          )}
                          {resource.pricing_model === 'subscription' && (
                            <span className="text-sm text-gray-500 ml-1">/mo</span>
                          )}
                        </div>

                        <Button 
                          size="sm" 
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => {/* Handle view/purchase */}}
                        >
                          {resource.pricing_model === 'free' ? 'Download' : 'View Details'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {resources.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
                  <p className="text-gray-600">
                    Try adjusting your filters or search terms to find relevant resources.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="knowledge-base">
            <Card>
              <CardContent className="p-8 text-center">
                <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Knowledge Base</h3>
                <p className="text-gray-600 mb-4">
                  Access our comprehensive library of articles, best practices, and research papers.
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Browse Knowledge Base
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="case-studies">
            <Card>
              <CardContent className="p-8 text-center">
                <Award className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Case Studies</h3>
                <p className="text-gray-600 mb-4">
                  Learn from real-world coaching success stories and methodologies.
                </p>
                <Button className="bg-green-600 hover:bg-green-700">
                  View Case Studies
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="innovations">
            <Card>
              <CardContent className="p-8 text-center">
                <Lightbulb className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Innovation Showcase</h3>
                <p className="text-gray-600 mb-4">
                  Discover cutting-edge methodologies and groundbreaking approaches.
                </p>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  Explore Innovations
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="collaborate">
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Collaboration Hub</h3>
                <p className="text-gray-600 mb-4">
                  Connect with peers, create resources together, and share expertise.
                </p>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  Start Collaborating
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
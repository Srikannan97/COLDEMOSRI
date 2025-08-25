import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Heart, 
  Clock, 
  User, 
  Award,
  TrendingUp,
  Eye,
  Share,
  FileText,
  Lightbulb,
  Target,
  Globe,
  Users,
  BarChart3,
  CheckCircle
} from 'lucide-react';
import { 
  getKnowledgeArticles, 
  getCaseStudies, 
  createKnowledgeArticle,
  createCaseStudy 
} from '../../lib/marketplace/marketplace-database';
import type { KnowledgeArticle, CaseStudy } from '../../types/database';

export const KnowledgeBase: React.FC = () => {
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeTab, setActiveTab] = useState('articles');

  // Article creation form
  const [articleForm, setArticleForm] = useState({
    title: '',
    content: '',
    summary: '',
    article_type: 'best_practice' as const,
    category: '',
    tags: [] as string[],
    difficulty_level: 'beginner' as const,
    references: [] as any[]
  });

  // Case study creation form
  const [caseStudyForm, setCaseStudyForm] = useState({
    title: '',
    background: '',
    challenges: [] as string[],
    interventions: [] as any[],
    outcomes: [] as any[],
    lessons_learned: [] as string[],
    methodology_used: [] as string[],
    cultural_context: '',
    duration_weeks: 0,
    demographic_info: {}
  });

  const categories = [
    'Communication Patterns',
    'Conflict Resolution',
    'Emotional Intelligence',
    'Relationship Dynamics',
    'Cultural Sensitivity',
    'Assessment Techniques',
    'Intervention Strategies',
    'Personal Development',
    'Group Coaching',
    'Digital Integration'
  ];

  useEffect(() => {
    loadKnowledgeBaseData();
  }, []);

  const loadKnowledgeBaseData = async () => {
    try {
      setLoading(true);
      const [articlesData, caseStudiesData] = await Promise.all([
        getKnowledgeArticles({ limit: 50 }),
        getCaseStudies({ limit: 20 })
      ]);
      
      setArticles(articlesData);
      setCaseStudies(caseStudiesData);
    } catch (error) {
      console.error('Error loading knowledge base data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'articles') {
        const filters: any = {};
        if (searchQuery) filters.searchQuery = searchQuery;
        if (selectedCategory) filters.category = selectedCategory;
        if (selectedType) filters.articleType = selectedType;
        
        const filteredArticles = await getKnowledgeArticles(filters);
        setArticles(filteredArticles);
      } else {
        const filters: any = {};
        if (selectedCategory) filters.culturalContext = selectedCategory;
        
        const filteredCaseStudies = await getCaseStudies(filters);
        setCaseStudies(filteredCaseStudies);
      }
    } catch (error) {
      console.error('Error applying filters:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateArticle = async () => {
    try {
      await createKnowledgeArticle({
        ...articleForm,
        author_id: 'current-user-id', // Would get from auth context
        reading_time_minutes: Math.ceil(articleForm.content.length / 1000) // Rough estimate
      });
      
      setShowCreateForm(false);
      setArticleForm({
        title: '',
        content: '',
        summary: '',
        article_type: 'best_practice',
        category: '',
        tags: [],
        difficulty_level: 'beginner',
        references: []
      });
      
      await loadKnowledgeBaseData();
      alert('Article created successfully!');
    } catch (error) {
      console.error('Error creating article:', error);
      alert('Error creating article. Please try again.');
    }
  };

  const getArticleTypeIcon = (type: string) => {
    switch (type) {
      case 'best_practice': return <Award className="h-4 w-4 text-yellow-500" />;
      case 'case_study': return <FileText className="h-4 w-4 text-blue-500" />;
      case 'research': return <BarChart3 className="h-4 w-4 text-purple-500" />;
      case 'methodology': return <Target className="h-4 w-4 text-green-500" />;
      case 'tutorial': return <BookOpen className="h-4 w-4 text-orange-500" />;
      default: return <FileText className="h-4 w-4 text-gray-500" />;
    }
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Knowledge Base</h1>
          <p className="text-gray-600">
            Comprehensive library of coaching knowledge, best practices, and case studies
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Articles</p>
                  <p className="text-2xl font-bold text-gray-900">{articles.length}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Case Studies</p>
                  <p className="text-2xl font-bold text-gray-900">{caseStudies.length}</p>
                </div>
                <FileText className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Peer Reviewed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {articles.filter(a => a.peer_reviewed).length}
                  </p>
                </div>
                <Award className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {articles.reduce((sum, a) => sum + a.view_count, 0).toLocaleString()}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="articles">Articles</TabsTrigger>
            <TabsTrigger value="case-studies">Case Studies</TabsTrigger>
            <TabsTrigger value="research">Research</TabsTrigger>
            <TabsTrigger value="contribute">Contribute</TabsTrigger>
          </TabsList>

          {/* Articles Tab */}
          <TabsContent value="articles" className="mt-6">
            {/* Search and Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4 items-end">
                  <div className="flex-1 min-w-[300px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search Articles
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        placeholder="Search by title, content, or tags..."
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
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[150px]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Article Type
                    </label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Types</SelectItem>
                        <SelectItem value="best_practice">Best Practice</SelectItem>
                        <SelectItem value="case_study">Case Study</SelectItem>
                        <SelectItem value="research">Research</SelectItem>
                        <SelectItem value="methodology">Methodology</SelectItem>
                        <SelectItem value="tutorial">Tutorial</SelectItem>
                        <SelectItem value="opinion">Opinion</SelectItem>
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

            {/* Articles Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Card key={article.id} className="group hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    {/* Article Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getArticleTypeIcon(article.article_type)}
                        <span className="text-sm text-gray-600 capitalize">
                          {article.article_type.replace('_', ' ')}
                        </span>
                      </div>
                      {article.peer_reviewed && (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-xs text-green-600">Peer Reviewed</span>
                        </div>
                      )}
                    </div>

                    {/* Title and Summary */}
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {article.summary}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {article.tags.slice(0, 3).map((tag, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {article.tags.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{article.tags.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.reading_time_minutes} min
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {article.view_count}
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {article.like_count}
                        </div>
                      </div>
                      
                      <span className={`px-2 py-1 text-xs rounded-md ${getDifficultyColor(article.difficulty_level)}`}>
                        {article.difficulty_level}
                      </span>
                    </div>

                    {/* References */}
                    {article.references.length > 0 && (
                      <div className="text-xs text-gray-500 mb-4">
                        <span className="font-medium">{article.references.length} references</span>
                      </div>
                    )}

                    {/* Action */}
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={() => {/* Handle read article */}}
                    >
                      Read Article
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {articles.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
                  <p className="text-gray-600">
                    Try adjusting your filters or search terms to find relevant articles.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Case Studies Tab */}
          <TabsContent value="case-studies" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {caseStudies.map((caseStudy) => (
                <Card key={caseStudy.id} className="group hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    {/* Case Study Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-gray-600">Case Study</span>
                      </div>
                      {caseStudy.peer_reviewed && (
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span className="text-xs text-yellow-600">Peer Reviewed</span>
                        </div>
                      )}
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                      {caseStudy.title}
                    </h3>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {caseStudy.background}
                    </p>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <span className="text-xs text-gray-500">Duration</span>
                        <p className="text-sm font-medium">{caseStudy.duration_weeks} weeks</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Interventions</span>
                        <p className="text-sm font-medium">{caseStudy.interventions.length}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Outcomes</span>
                        <p className="text-sm font-medium">{caseStudy.outcomes.length}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-500">Context</span>
                        <p className="text-sm font-medium">{caseStudy.cultural_context}</p>
                      </div>
                    </div>

                    {/* Methodology Used */}
                    <div className="mb-4">
                      <span className="text-xs text-gray-500 block mb-1">Methodology</span>
                      <div className="flex flex-wrap gap-1">
                        {caseStudy.methodology_used.slice(0, 2).map((method, index) => (
                          <span 
                            key={index}
                            className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md"
                          >
                            {method}
                          </span>
                        ))}
                        {caseStudy.methodology_used.length > 2 && (
                          <span className="text-xs text-gray-500">
                            +{caseStudy.methodology_used.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Lessons Learned Preview */}
                    {caseStudy.lessons_learned.length > 0 && (
                      <div className="mb-4">
                        <span className="text-xs text-gray-500 block mb-1">Key Lessons</span>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {caseStudy.lessons_learned[0]}
                        </p>
                      </div>
                    )}

                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={() => {/* Handle view case study */}}
                    >
                      View Case Study
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {caseStudies.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No case studies found</h3>
                  <p className="text-gray-600">
                    Case studies help others learn from real-world coaching experiences.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Research Tab */}
          <TabsContent value="research" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {articles.filter(a => a.article_type === 'research').map((article) => (
                <Card key={article.id} className="group hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <BarChart3 className="h-4 w-4 text-purple-500" />
                      <span className="text-sm text-gray-600">Research Paper</span>
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                      {article.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-4">
                      {article.summary}
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{article.reading_time_minutes} min read</span>
                      <span>{article.references.length} references</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Contribute Tab */}
          <TabsContent value="contribute" className="mt-6">
            <div className="max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Contribute to the Knowledge Base
                  </CardTitle>
                  <p className="text-gray-600">
                    Share your expertise and help grow the coaching community's knowledge.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardContent className="p-6 text-center">
                        <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-gray-900 mb-2">Write an Article</h3>
                        <p className="text-gray-600 mb-4">
                          Share best practices, methodologies, or insights from your coaching experience.
                        </p>
                        <Button className="bg-blue-600 hover:bg-blue-700">
                          Create Article
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6 text-center">
                        <FileText className="h-12 w-12 text-green-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-gray-900 mb-2">Submit Case Study</h3>
                        <p className="text-gray-600 mb-4">
                          Document successful coaching interventions and outcomes for others to learn from.
                        </p>
                        <Button className="bg-green-600 hover:bg-green-700">
                          Create Case Study
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Contribution Guidelines</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          Content should be original and based on personal experience or research
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          Include proper references and citations for research-based content
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          Ensure cultural sensitivity and inclusiveness in all submissions
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          Case studies must have proper consent and be appropriately anonymized
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          All submissions undergo peer review before publication
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
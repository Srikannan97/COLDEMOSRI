import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Download,
  Star,
  Eye,
  ShoppingBag,
  Target,
  Globe,
  Calendar,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { 
  getResourceAnalytics, 
  getCreatorEarnings 
} from '../../lib/marketplace/marketplace-database';

interface AnalyticsData {
  totalViews: number;
  totalDownloads: number;
  totalPurchases: number;
  totalRevenue: number;
  conversionRate: number;
  averageRating: number;
  reviewCount: number;
  topCountries: Array<{ country: string; count: number; }>;
  timeSeriesData: Array<{ date: string; views: number; downloads: number; revenue: number; }>;
  demographics: {
    ageGroups: Array<{ range: string; percentage: number; }>;
    experienceLevels: Array<{ level: string; percentage: number; }>;
    coachingTypes: Array<{ type: string; percentage: number; }>;
  };
}

interface CreatorEarnings {
  totalEarnings: number;
  pendingPayouts: number;
  completedPayouts: number;
  averageResourcePrice: number;
  bestPerformingResource: {
    title: string;
    revenue: number;
    downloads: number;
  };
  revenueGrowth: number;
  monthlyEarnings: Array<{ month: string; earnings: number; }>;
}

export const AnalyticsDashboard: React.FC<{ resourceId?: string; creatorView?: boolean }> = ({
  resourceId,
  creatorView = false
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [earnings, setEarnings] = useState<CreatorEarnings | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('30d');

  useEffect(() => {
    loadAnalyticsData();
  }, [resourceId, timeframe]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      if (creatorView) {
        const earningsData = await getCreatorEarnings('current-user-id', timeframe);
        setEarnings(earningsData);
      } else if (resourceId) {
        const analyticsData = await getResourceAnalytics(resourceId, timeframe);
        setAnalytics(analyticsData);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num >= 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (change < 0) return <ArrowDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {creatorView ? 'Creator Analytics' : 'Resource Analytics'}
          </h1>
          <p className="text-gray-600">
            {creatorView 
              ? 'Track your earnings, performance, and audience engagement'
              : 'Detailed performance metrics for your resource'
            }
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>

          <Button className="bg-blue-600 hover:bg-blue-700">
            Export Report
          </Button>
        </div>
      </div>

      <Tabs defaultValue={creatorView ? "earnings" : "overview"} className="w-full">
        <TabsList className={`grid w-full ${creatorView ? 'grid-cols-4' : 'grid-cols-5'}`}>
          {!creatorView && <TabsTrigger value="overview">Overview</TabsTrigger>}
          {creatorView && <TabsTrigger value="earnings">Earnings</TabsTrigger>}
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="audience">Audience</TabsTrigger>
          <TabsTrigger value="geography">Geography</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Creator Earnings Tab */}
        {creatorView && earnings && (
          <TabsContent value="earnings" className="mt-6">
            {/* Earnings Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Earnings</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(earnings.totalEarnings)}
                      </p>
                      <div className={`flex items-center gap-1 mt-1 ${getChangeColor(earnings.revenueGrowth)}`}>
                        {getChangeIcon(earnings.revenueGrowth)}
                        <span className="text-sm">{formatPercentage(earnings.revenueGrowth)}</span>
                      </div>
                    </div>
                    <DollarSign className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pending Payouts</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(earnings.pendingPayouts)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Next payout in 3 days</p>
                    </div>
                    <Calendar className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Avg Resource Price</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(earnings.averageResourcePrice)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Across all resources</p>
                    </div>
                    <Target className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Best Performer</p>
                      <p className="text-lg font-bold text-gray-900 line-clamp-2">
                        {earnings.bestPerformingResource.title}
                      </p>
                      <p className="text-sm text-green-600 mt-1">
                        {formatCurrency(earnings.bestPerformingResource.revenue)}
                      </p>
                    </div>
                    <Star className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Monthly Earnings Chart */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Monthly Earnings Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 flex items-end justify-between gap-2">
                  {earnings.monthlyEarnings.map((month, index) => (
                    <div key={index} className="flex flex-col items-center flex-1">
                      <div 
                        className="bg-blue-500 w-full rounded-t-md transition-all duration-300 hover:bg-blue-600"
                        style={{ 
                          height: `${(month.earnings / Math.max(...earnings.monthlyEarnings.map(m => m.earnings))) * 250}px`,
                          minHeight: '20px'
                        }}
                        title={formatCurrency(month.earnings)}
                      />
                      <span className="text-xs text-gray-600 mt-2">{month.month}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Payout History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Payouts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">Monthly Payout - March 2024</p>
                      <p className="text-sm text-gray-500">Processed on March 31, 2024</p>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(1247.50)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">Monthly Payout - February 2024</p>
                      <p className="text-sm text-gray-500">Processed on February 29, 2024</p>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(985.20)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-gray-900">Monthly Payout - January 2024</p>
                      <p className="text-sm text-gray-500">Processed on January 31, 2024</p>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(756.80)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Resource Overview Tab */}
        {!creatorView && analytics && (
          <TabsContent value="overview" className="mt-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Views</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatNumber(analytics.totalViews)}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-green-600">
                        <ArrowUp className="h-4 w-4" />
                        <span className="text-sm">+12.5%</span>
                      </div>
                    </div>
                    <Eye className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Downloads</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatNumber(analytics.totalDownloads)}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-green-600">
                        <ArrowUp className="h-4 w-4" />
                        <span className="text-sm">+8.2%</span>
                      </div>
                    </div>
                    <Download className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Purchases</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatNumber(analytics.totalPurchases)}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-green-600">
                        <ArrowUp className="h-4 w-4" />
                        <span className="text-sm">+15.7%</span>
                      </div>
                    </div>
                    <ShoppingBag className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Revenue</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatCurrency(analytics.totalRevenue)}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-green-600">
                        <ArrowUp className="h-4 w-4" />
                        <span className="text-sm">+22.1%</span>
                      </div>
                    </div>
                    <DollarSign className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Chart */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Performance Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 flex items-end justify-between gap-1">
                  {analytics.timeSeriesData.map((data, index) => (
                    <div key={index} className="flex flex-col items-center flex-1">
                      <div className="flex flex-col items-center w-full gap-1">
                        <div 
                          className="bg-blue-500 w-full rounded-t-sm"
                          style={{ 
                            height: `${(data.views / Math.max(...analytics.timeSeriesData.map(d => d.views))) * 80}px`,
                            minHeight: '2px'
                          }}
                          title={`Views: ${data.views}`}
                        />
                        <div 
                          className="bg-green-500 w-full"
                          style={{ 
                            height: `${(data.downloads / Math.max(...analytics.timeSeriesData.map(d => d.downloads))) * 80}px`,
                            minHeight: '2px'
                          }}
                          title={`Downloads: ${data.downloads}`}
                        />
                        <div 
                          className="bg-orange-500 w-full rounded-b-sm"
                          style={{ 
                            height: `${(data.revenue / Math.max(...analytics.timeSeriesData.map(d => d.revenue))) * 80}px`,
                            minHeight: '2px'
                          }}
                          title={`Revenue: ${formatCurrency(data.revenue)}`}
                        />
                      </div>
                      <span className="text-xs text-gray-600 mt-2">
                        {new Date(data.date).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span className="text-sm text-gray-600">Views</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span className="text-sm text-gray-600">Downloads</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded"></div>
                    <span className="text-sm text-gray-600">Revenue</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Conversion Funnel */}
            <Card>
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Eye className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">Views</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-64 bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                      </div>
                      <span className="text-sm text-gray-600 w-16 text-right">
                        {formatNumber(analytics.totalViews)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Download className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Downloads</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-64 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${(analytics.totalDownloads / analytics.totalViews) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-16 text-right">
                        {formatNumber(analytics.totalDownloads)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="h-5 w-5 text-purple-600" />
                      <span className="font-medium">Purchases</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-64 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full" 
                          style={{ width: `${(analytics.totalPurchases / analytics.totalViews) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-16 text-right">
                        {formatNumber(analytics.totalPurchases)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Conversion Rate:</strong> {formatPercentage(analytics.conversionRate)} 
                      of viewers make a purchase
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Performance Tab */}
        <TabsContent value="performance" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rating Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Rating Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-gray-900 mb-2">
                    {analytics?.averageRating.toFixed(1) || '4.5'}
                  </div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= (analytics?.averageRating || 4.5)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">
                    Based on {analytics?.reviewCount || 0} reviews
                  </p>
                </div>

                {/* Rating Breakdown */}
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center gap-3">
                      <span className="text-sm w-8">{rating}★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full" 
                          style={{ width: `${rating === 5 ? 60 : rating === 4 ? 25 : rating === 3 ? 10 : 3}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-8">
                        {rating === 5 ? 60 : rating === 4 ? 25 : rating === 3 ? 10 : 3}%
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Traffic Sources */}
            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { source: 'Direct Search', percentage: 45, color: 'bg-blue-500' },
                    { source: 'Recommendations', percentage: 30, color: 'bg-green-500' },
                    { source: 'Social Media', percentage: 15, color: 'bg-purple-500' },
                    { source: 'Email Marketing', percentage: 7, color: 'bg-orange-500' },
                    { source: 'Other', percentage: 3, color: 'bg-gray-500' }
                  ].map((source, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded ${source.color}`}></div>
                        <span className="text-sm">{source.source}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${source.color}`}
                            style={{ width: `${source.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {source.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Audience Tab */}
        <TabsContent value="audience" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Age Demographics */}
            <Card>
              <CardHeader>
                <CardTitle>Age Groups</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { range: '25-34', percentage: 35 },
                    { range: '35-44', percentage: 28 },
                    { range: '45-54', percentage: 22 },
                    { range: '25-34', percentage: 10 },
                    { range: '55+', percentage: 5 }
                  ].map((group, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{group.range}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${group.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {group.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Experience Levels */}
            <Card>
              <CardHeader>
                <CardTitle>Experience Levels</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { level: 'Beginner', percentage: 40 },
                    { level: 'Intermediate', percentage: 35 },
                    { level: 'Advanced', percentage: 20 },
                    { level: 'Expert', percentage: 5 }
                  ].map((level, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{level.level}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${level.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {level.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Coaching Types */}
            <Card>
              <CardHeader>
                <CardTitle>Coaching Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { type: 'Couples Therapy', percentage: 45 },
                    { type: 'Individual Coaching', percentage: 30 },
                    { type: 'Group Sessions', percentage: 15 },
                    { type: 'Corporate Coaching', percentage: 10 }
                  ].map((type, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{type.type}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${type.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {type.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Geography Tab */}
        <TabsContent value="geography" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Top Countries
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(analytics?.topCountries || [
                    { country: 'United States', count: 245 },
                    { country: 'Canada', count: 89 },
                    { country: 'United Kingdom', count: 67 },
                    { country: 'Australia', count: 45 },
                    { country: 'Germany', count: 38 }
                  ]).map((country, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{country.country}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ 
                              width: `${(country.count / Math.max(...(analytics?.topCountries || []).map(c => c.count))) * 100 || 80}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-8">
                          {country.count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Regional Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { region: 'North America', percentage: 68, growth: 12 },
                    { region: 'Europe', percentage: 22, growth: 8 },
                    { region: 'Asia Pacific', percentage: 7, growth: 25 },
                    { region: 'Other', percentage: 3, growth: 5 }
                  ].map((region, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{region.region}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{region.percentage}%</span>
                          <div className={`flex items-center gap-1 ${getChangeColor(region.growth)}`}>
                            {getChangeIcon(region.growth)}
                            <span className="text-xs">{formatPercentage(region.growth)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${region.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="mt-6">
          <div className="space-y-6">
            {/* Key Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-800">Strong Performance</h4>
                      <p className="text-sm text-green-700">
                        Your resource is performing 23% above average for this category. 
                        The high rating (4.8/5) is driving excellent conversion rates.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-800">Growing Audience</h4>
                      <p className="text-sm text-blue-700">
                        You're attracting more intermediate-level coaches. Consider creating 
                        advanced content to serve this growing segment.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
                    <Target className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-orange-800">Optimization Opportunity</h4>
                      <p className="text-sm text-orange-700">
                        Your conversion rate from Asia Pacific is lower than other regions. 
                        Consider cultural adaptations or localized content.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-medium text-gray-900">Expand Content Series</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Based on user engagement, consider creating a follow-up resource 
                      focusing on advanced techniques. 78% of users would be interested.
                    </p>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h4 className="font-medium text-gray-900">Pricing Optimization</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Your current price point is well-positioned. Consider introducing 
                      a premium version with additional materials for 20% price increase.
                    </p>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h4 className="font-medium text-gray-900">Marketing Focus</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Social media is your fastest-growing traffic source. Invest more 
                      in social content to capitalize on this trend.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
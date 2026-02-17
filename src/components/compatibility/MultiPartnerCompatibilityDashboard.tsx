import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Heart, Users, TrendingUp, Star, MessageCircle, Brain,
  Target, Compass, Activity, BarChart3, PieChart,
  UserPlus, Eye, Filter, ChevronRight, Award
} from 'lucide-react';
import { WorldClassAssessmentEngine, MultiPartnerCompatibilityAnalysis } from '@/lib/assessments/WorldClassAssessmentEngine';
import { useAuth } from '@/contexts/AuthContext';
import * as database from '@/lib/database';

interface PartnerCompatibilityData {
  partnerId: string;
  partnerName: string;
  compatibilityScore: number;
  strengths: string[];
  challenges: string[];
  recommendations: string[];
  lastUpdated: string;
  analysisDetails: any;
}

interface MultiPartnerCompatibilityDashboardProps {
  userProfile: any;
  onAddNewPartner?: () => void;
  onViewPartnerDetails?: (partnerId: string) => void;
}

const compatibilityColors = {
  excellent: 'bg-green-500 text-white',
  very_good: 'bg-green-400 text-white',
  good: 'bg-blue-500 text-white',
  moderate: 'bg-yellow-500 text-white',
  challenging: 'bg-orange-500 text-white',
  difficult: 'bg-red-500 text-white'
};

const getCompatibilityLevel = (score: number) => {
  if (score >= 90) return { level: 'excellent', label: 'Excellent Match' };
  if (score >= 80) return { level: 'very_good', label: 'Very Good Match' };
  if (score >= 70) return { level: 'good', label: 'Good Match' };
  if (score >= 60) return { level: 'moderate', label: 'Moderate Match' };
  if (score >= 50) return { level: 'challenging', label: 'Challenging Match' };
  return { level: 'difficult', label: 'Difficult Match' };
};

const MultiPartnerCompatibilityDashboard: React.FC<MultiPartnerCompatibilityDashboardProps> = ({
  userProfile,
  onAddNewPartner,
  onViewPartnerDetails
}) => {
  const { user } = useAuth();
  const [partners, setPartners] = useState<PartnerCompatibilityData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [sortBy, setSortBy] = useState<'score' | 'name' | 'date'>('score');
  const [filterLevel, setFilterLevel] = useState<string>('all');

  useEffect(() => {
    if (user?.id) {
      loadPartnerCompatibilityData();
    }
  }, [user?.id]);

  const loadPartnerCompatibilityData = async () => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      // Get list of all partners for this user
      const partnerIds = await getPartnerIds(user.id);

      // Analyze compatibility with each partner
      const multiPartnerAnalysis = await WorldClassAssessmentEngine.analyzeMultiPartnerCompatibility(
        user.id,
        partnerIds
      );

      // Convert to display format
      const partnersData: PartnerCompatibilityData[] = multiPartnerAnalysis.partner_analyses.map((analysis) => ({
        partnerId: analysis.partner_id,
        partnerName: analysis.partner_name || `Partner ${analysis.partner_id.slice(-4)}`,
        compatibilityScore: analysis.overall_compatibility_score,
        strengths: analysis.compatibility_strengths || [],
        challenges: analysis.compatibility_challenges || [],
        recommendations: analysis.relationship_recommendations || [],
        lastUpdated: analysis.analysis_date || new Date().toISOString(),
        analysisDetails: analysis
      }));

      setPartners(partnersData);
    } catch (error) {
      console.error('Failed to load partner compatibility data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPartnerIds = async (userId: string): Promise<string[]> => {
    try {
      const partners = await database.getCompatibilityPartners(userId);
      return partners.map(p => p.partnerId);
    } catch (error) {
      console.error('Failed to load partner IDs:', error);
      return [];
    }
  };

  const sortedAndFilteredPartners = partners
    .filter(partner => {
      if (filterLevel === 'all') return true;
      const level = getCompatibilityLevel(partner.compatibilityScore).level;
      return level === filterLevel;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.compatibilityScore - a.compatibilityScore;
        case 'name':
          return a.partnerName.localeCompare(b.partnerName);
        case 'date':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        default:
          return 0;
      }
    });

  const averageCompatibility = partners.length > 0
    ? partners.reduce((sum, partner) => sum + partner.compatibilityScore, 0) / partners.length
    : 0;

  const compatibilityDistribution = partners.reduce((dist, partner) => {
    const level = getCompatibilityLevel(partner.compatibilityScore).level;
    dist[level] = (dist[level] || 0) + 1;
    return dist;
  }, {} as Record<string, number>);

  const renderPartnerCard = (partner: PartnerCompatibilityData) => {
    const compatibility = getCompatibilityLevel(partner.compatibilityScore);

    return (
      <Card key={partner.partnerId} className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg">{partner.partnerName}</CardTitle>
                <p className="text-sm text-gray-600">
                  Analyzed {new Date(partner.lastUpdated).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{partner.compatibilityScore}%</div>
              <Badge className={compatibilityColors[compatibility.level as keyof typeof compatibilityColors]}>
                {compatibility.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={partner.compatibilityScore} className="h-2" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                <Star className="h-4 w-4 text-green-600" />
                Top Strengths
              </h4>
              <ul className="space-y-1">
                {partner.strengths.slice(0, 3).map((strength, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                    <div className="w-1 h-1 bg-green-600 rounded-full"></div>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                <TrendingUp className="h-4 w-4 text-orange-600" />
                Growth Areas
              </h4>
              <ul className="space-y-1">
                {partner.challenges.slice(0, 3).map((challenge, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                    <div className="w-1 h-1 bg-orange-600 rounded-full"></div>
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                <Brain className="h-3 w-3 mr-1" />
                Psychological
              </Badge>
              <Badge variant="outline" className="text-xs">
                <Compass className="h-3 w-3 mr-1" />
                Spiritual
              </Badge>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewPartnerDetails?.(partner.partnerId)}
                className="flex items-center gap-1"
              >
                <Eye className="h-4 w-4" />
                View Details
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <MessageCircle className="h-4 w-4" />
                Chat
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderOverviewStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            Total Partners
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{partners.length}</div>
          <p className="text-xs text-gray-600">Active compatibility analyses</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-green-600" />
            Average Compatibility
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{Math.round(averageCompatibility)}%</div>
          <p className="text-xs text-gray-600">Across all partners</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Award className="h-4 w-4 text-yellow-600" />
            Best Match
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partners.length > 0 ? (
            <>
              <div className="text-2xl font-bold">{Math.max(...partners.map(p => p.compatibilityScore))}%</div>
              <p className="text-xs text-gray-600">
                {partners.find(p => p.compatibilityScore === Math.max(...partners.map(p2 => p2.compatibilityScore)))?.partnerName}
              </p>
            </>
          ) : (
            <div className="text-gray-500">No partners yet</div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-600" />
            Recent Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partners.length > 0 ? (
            <>
              <div className="text-sm font-medium">
                {partners.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())[0]?.partnerName}
              </div>
              <p className="text-xs text-gray-600">
                {new Date(partners.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())[0]?.lastUpdated).toLocaleDateString()}
              </p>
            </>
          ) : (
            <div className="text-gray-500">No analyses yet</div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderCompatibilityDistribution = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieChart className="h-5 w-5 text-blue-600" />
          Compatibility Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Object.entries(compatibilityDistribution).map(([level, count]) => {
            const levelInfo = {
              excellent: { label: 'Excellent (90-100%)', color: 'bg-green-500' },
              very_good: { label: 'Very Good (80-89%)', color: 'bg-green-400' },
              good: { label: 'Good (70-79%)', color: 'bg-blue-500' },
              moderate: { label: 'Moderate (60-69%)', color: 'bg-yellow-500' },
              challenging: { label: 'Challenging (50-59%)', color: 'bg-orange-500' },
              difficult: { label: 'Difficult (0-49%)', color: 'bg-red-500' }
            }[level] || { label: level, color: 'bg-gray-500' };

            const percentage = partners.length > 0 ? (count / partners.length) * 100 : 0;

            return (
              <div key={level} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded ${levelInfo.color}`}></div>
                  <span className="text-sm">{levelInfo.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${levelInfo.color}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-8">{count}</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Partner Compatibility Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Analyze and compare your compatibility with multiple partners
          </p>
        </div>
        <Button onClick={onAddNewPartner} className="flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Add New Partner
        </Button>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {renderOverviewStats()}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderCompatibilityDistribution()}
            <Card>
              <CardHeader>
                <CardTitle>Recent Partner Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {partners.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No partners added yet</p>
                    <p className="text-sm">Add your first partner to start compatibility analysis</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedAndFilteredPartners.slice(0, 5).map((partner) => (
                      <div key={partner.partnerId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Heart className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">{partner.partnerName}</div>
                            <div className="text-sm text-gray-500">{partner.compatibilityScore}% compatibility</div>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-gray-400" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="partners" className="space-y-6">
          {/* Filters and Sort */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="border rounded px-3 py-1 text-sm"
              >
                <option value="all">All Levels</option>
                <option value="excellent">Excellent Match</option>
                <option value="very_good">Very Good Match</option>
                <option value="good">Good Match</option>
                <option value="moderate">Moderate Match</option>
                <option value="challenging">Challenging</option>
                <option value="difficult">Difficult</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'score' | 'name' | 'date')}
              className="border rounded px-3 py-1 text-sm"
            >
              <option value="score">Sort by Compatibility</option>
              <option value="name">Sort by Name</option>
              <option value="date">Sort by Date</option>
            </select>
          </div>

          {/* Partners Grid */}
          {sortedAndFilteredPartners.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-medium mb-2">No Partners Found</h3>
              <p className="text-gray-400 mb-4">
                {filterLevel !== 'all'
                  ? 'No partners match the selected compatibility level'
                  : 'Add your first partner to start analyzing compatibility'
                }
              </p>
              <Button onClick={onAddNewPartner} className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Add New Partner
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {sortedAndFilteredPartners.map(renderPartnerCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Compatibility Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Based on your comprehensive personality profile and compatibility analyses:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Your Compatibility Strengths</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-sm">
                      <Star className="h-4 w-4 text-green-600" />
                      Strong emotional intelligence across all partnerships
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <Star className="h-4 w-4 text-green-600" />
                      Consistent communication patterns
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <Star className="h-4 w-4 text-green-600" />
                      High openness to different personality types
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Growth Opportunities</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      Develop conflict resolution skills
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      Work on attachment security patterns
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      Enhance stress management techniques
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Acharya Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Immediate Actions</h4>
                  <p className="text-blue-800 text-sm">
                    Focus on developing better communication patterns with partners showing moderate compatibility scores.
                    Consider scheduling regular check-ins to address relationship dynamics proactively.
                  </p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Relationship Focus Areas</h4>
                  <p className="text-green-800 text-sm">
                    Your highest compatibility partners share similar values around personal growth and spiritual orientation.
                    Leverage these commonalities to deepen connections and build stronger foundations.
                  </p>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">Personal Development</h4>
                  <p className="text-purple-800 text-sm">
                    Working on emotional regulation and stress management will improve compatibility scores across all partnerships.
                    Consider mindfulness practices and relationship counseling to enhance your overall relationship readiness.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MultiPartnerCompatibilityDashboard;
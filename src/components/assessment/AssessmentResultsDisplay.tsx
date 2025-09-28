import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Brain, Heart, Target, User, Lightbulb, Compass,
  TrendingUp, Shield, Zap, Star, Download, Share2,
  BarChart3, PieChart, Activity, Eye, MessageCircle
} from 'lucide-react';
import { ComprehensivePersonalityProfile } from '@/lib/assessments/WorldClassAssessmentEngine';

interface AssessmentResultsDisplayProps {
  profile: ComprehensivePersonalityProfile;
  onShareResults?: () => void;
  onDownloadReport?: () => void;
  showCompatibilitySection?: boolean;
}

const dimensionIcons = {
  openness: Lightbulb,
  conscientiousness: Target,
  social_energy: User,
  interpersonal_harmony: Heart,
  emotional_stability: Shield
};

const dimensionLabels = {
  openness: 'Openness to Experience',
  conscientiousness: 'Conscientiousness',
  social_energy: 'Social Energy',
  interpersonal_harmony: 'Interpersonal Harmony',
  emotional_stability: 'Emotional Stability'
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600 bg-green-100';
  if (score >= 60) return 'text-blue-600 bg-blue-100';
  if (score >= 40) return 'text-yellow-600 bg-yellow-100';
  return 'text-red-600 bg-red-100';
};

const getScoreLabel = (score: number) => {
  if (score >= 80) return 'Very High';
  if (score >= 60) return 'High';
  if (score >= 40) return 'Moderate';
  if (score >= 20) return 'Low';
  return 'Very Low';
};

const AssessmentResultsDisplay: React.FC<AssessmentResultsDisplayProps> = ({
  profile,
  onShareResults,
  onDownloadReport,
  showCompatibilitySection = true
}) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  const renderPersonalityDimension = (key: string, dimension: any) => {
    const IconComponent = dimensionIcons[key as keyof typeof dimensionIcons] || Brain;
    const label = dimensionLabels[key as keyof typeof dimensionLabels] || key;
    const score = dimension.score;

    return (
      <Card key={key} className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${getScoreColor(score)}`}>
                <IconComponent className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{label}</h3>
                <p className="text-sm text-gray-600">{dimension.description}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{score}%</div>
              <div className="text-sm text-gray-500">{getScoreLabel(score)}</div>
            </div>
          </div>

          <Progress value={score} className="mb-4" />

          <div className="space-y-2">
            <h4 className="font-medium text-sm">Key Characteristics:</h4>
            <div className="flex flex-wrap gap-1">
              {dimension.facets && Object.entries(dimension.facets).map(([facetKey, facetScore]: [string, any]) => (
                <Badge key={facetKey} variant="secondary" className="text-xs">
                  {facetKey}: {facetScore}%
                </Badge>
              ))}
            </div>
          </div>

          {dimension.insights && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">{dimension.insights}</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderEmotionalIntelligence = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Object.entries(profile.emotional_intelligence).map(([domain, data]) => (
        <Card key={domain}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5 text-pink-600" />
              {domain.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{data.score}%</span>
                <Badge className={getScoreColor(data.score)}>{getScoreLabel(data.score)}</Badge>
              </div>
              <Progress value={data.score} />
              <p className="text-sm text-gray-600">{data.description}</p>

              {data.strengths && (
                <div>
                  <h4 className="font-medium text-sm mb-2">Strengths:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {data.strengths.map((strength: string, index: number) => (
                      <li key={index} className="flex items-center gap-2">
                        <Star className="h-3 w-3 text-yellow-500" />
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.development_areas && (
                <div>
                  <h4 className="font-medium text-sm mb-2">Development Areas:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {data.development_areas.map((area: string, index: number) => (
                      <li key={index} className="flex items-center gap-2">
                        <TrendingUp className="h-3 w-3 text-blue-500" />
                        {area}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderCognitivePatterns = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            Cognitive Strengths
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profile.cognitive_patterns.strengths.map((strength: string, index: number) => (
              <div key={index} className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-purple-600" />
                  <span className="font-medium text-sm">Strength #{index + 1}</span>
                </div>
                <p className="text-sm text-gray-700">{strength}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-indigo-600" />
            Thinking Style
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Decision Making</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Analytical</span>
                  <div className="flex items-center gap-2">
                    <Progress value={profile.cognitive_patterns.decision_making?.analytical || 50} className="w-24" />
                    <span className="text-sm font-medium">{profile.cognitive_patterns.decision_making?.analytical || 50}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Intuitive</span>
                  <div className="flex items-center gap-2">
                    <Progress value={profile.cognitive_patterns.decision_making?.intuitive || 50} className="w-24" />
                    <span className="text-sm font-medium">{profile.cognitive_patterns.decision_making?.intuitive || 50}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Learning Style</h4>
              <div className="space-y-2">
                {profile.cognitive_patterns.learning_preferences?.map((preference: string, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    <span className="text-sm">{preference}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderRelationshipInsights = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-600" />
            Attachment Style
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">{profile.relationship_dynamics.attachment_style.primary_style}</span>
              <Badge className={getScoreColor(profile.relationship_dynamics.attachment_style.security_score)}>
                {profile.relationship_dynamics.attachment_style.security_score}% Secure
              </Badge>
            </div>
            <p className="text-gray-600">{profile.relationship_dynamics.attachment_style.description}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            Communication Style
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(profile.relationship_dynamics.communication_style).map(([key, value]) => (
              <div key={key} className="p-3 border rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium capitalize">{key.replace('_', ' ')}</span>
                  <span className="text-sm font-bold">{value}%</span>
                </div>
                <Progress value={value} className="mt-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-600" />
            Conflict Resolution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">Primary Style</span>
              <Badge variant="outline">{profile.relationship_dynamics.conflict_resolution.primary_style}</Badge>
            </div>
            <div>
              <h4 className="font-medium text-sm mb-2">Effective Strategies:</h4>
              <ul className="space-y-1">
                {profile.relationship_dynamics.conflict_resolution.effective_strategies?.map((strategy: string, index: number) => (
                  <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                    <div className="w-1 h-1 bg-orange-600 rounded-full"></div>
                    {strategy}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCompatibilityInsights = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-blue-600" />
            Ideal Partner Characteristics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Complementary Traits</h4>
              <ul className="space-y-2">
                {profile.compatibility_insights?.complementary_traits?.map((trait: string, index: number) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                    <Star className="h-3 w-3 text-blue-500" />
                    {trait}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-3">Similar Values</h4>
              <ul className="space-y-2">
                {profile.compatibility_insights?.similar_values?.map((value: string, index: number) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                    <Heart className="h-3 w-3 text-red-500" />
                    {value}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            Relationship Compatibility Factors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {profile.compatibility_insights?.key_factors?.map((factor: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">{factor.name}</span>
                <div className="flex items-center gap-2">
                  <Progress value={factor.importance} className="w-24" />
                  <span className="text-sm font-medium">{factor.importance}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Your Comprehensive Personality Profile</h1>
              <p className="text-blue-100">
                Based on {profile.assessment_metadata?.total_questions || 0} scientifically validated questions
              </p>
              <div className="flex items-center gap-4 mt-4">
                <Badge className="bg-white text-blue-600">
                  Completed: {new Date(profile.assessment_metadata?.completion_date || new Date()).toLocaleDateString()}
                </Badge>
                <Badge className="bg-white text-blue-600">
                  Duration: {Math.round((profile.assessment_metadata?.duration || 0) / 60000)} minutes
                </Badge>
              </div>
            </div>
            <div className="flex gap-3">
              {onShareResults && (
                <Button variant="secondary" onClick={onShareResults} className="flex items-center gap-2">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              )}
              {onDownloadReport && (
                <Button variant="secondary" onClick={onDownloadReport} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personality">Personality</TabsTrigger>
          <TabsTrigger value="emotional">Emotional</TabsTrigger>
          <TabsTrigger value="cognitive">Cognitive</TabsTrigger>
          <TabsTrigger value="relationships">Relationships</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Overall Profile Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {profile.overall_score}%
                  </div>
                  <p className="text-gray-600">Comprehensive Assessment</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-600" />
                  Top Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {profile.summary?.top_strengths?.slice(0, 3).map((strength: string, index: number) => (
                    <li key={index} className="text-sm flex items-center gap-2">
                      <Star className="h-3 w-3 text-yellow-500" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  Growth Areas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {profile.summary?.development_areas?.slice(0, 3).map((area: string, index: number) => (
                    <li key={index} className="text-sm flex items-center gap-2">
                      <TrendingUp className="h-3 w-3 text-purple-500" />
                      {area}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Personality Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">{profile.summary?.narrative_summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {Object.entries(profile.personality_dimensions).map(([key, dimension]) =>
                  renderPersonalityDimension(key, dimension)
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personality" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(profile.personality_dimensions).map(([key, dimension]) =>
              renderPersonalityDimension(key, dimension)
            )}
          </div>
        </TabsContent>

        <TabsContent value="emotional" className="space-y-6">
          {renderEmotionalIntelligence()}
        </TabsContent>

        <TabsContent value="cognitive" className="space-y-6">
          {renderCognitivePatterns()}
        </TabsContent>

        <TabsContent value="relationships" className="space-y-6">
          {renderRelationshipInsights()}
          {showCompatibilitySection && renderCompatibilityInsights()}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AssessmentResultsDisplay;
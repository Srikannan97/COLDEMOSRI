import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Beaker, 
  Users, 
  BarChart3, 
  FileText, 
  Globe, 
  Shield, 
  Clock,
  CheckCircle,
  AlertCircle,
  Brain,
  Target,
  TrendingUp,
  BookOpen,
  Download,
  Upload,
  Settings
} from 'lucide-react';

interface ResearchStudy {
  id: string;
  title: string;
  researchQuestion: string;
  hypothesis: string;
  studyType: 'quantitative' | 'qualitative' | 'mixed_methods' | 'case_study' | 'longitudinal';
  status: 'design' | 'review' | 'active' | 'analysis' | 'completed';
  participants: {
    targetSize: number;
    enrolled: number;
    completed: number;
    culturalGroups: string[];
  };
  methodology: {
    design: string;
    measurements: string[];
    interventions: string[];
    culturalAdaptations: string[];
  };
  timeline: {
    startDate?: Date;
    endDate?: Date;
    phases: StudyPhase[];
  };
  ethicalApproval: {
    status: 'pending' | 'approved' | 'conditional' | 'denied';
    irbNumber?: string;
    approvalDate?: Date;
  };
  culturalValidation: {
    required: boolean;
    completed: boolean;
    validators: string[];
  };
  expectedOutcomes: string[];
}

interface StudyPhase {
  phase: string;
  description: string;
  duration: string;
  status: 'pending' | 'active' | 'completed' | 'delayed';
  milestones: string[];
}

interface ResearchOutcome {
  studyId: string;
  primaryResults: OutcomeResult[];
  secondaryResults: OutcomeResult[];
  culturalFindings: CulturalResult[];
  limitations: string[];
  implications: string[];
  recommendedActions: string[];
}

interface OutcomeResult {
  measure: string;
  result: number;
  significance: boolean;
  effectSize: number;
  confidenceInterval: [number, number];
}

interface CulturalResult {
  culturalGroup: string;
  findings: string[];
  differences: string[];
  implications: string[];
}

interface MetaAnalysis {
  id: string;
  title: string;
  includedStudies: number;
  totalParticipants: number;
  overallEffect: number;
  heterogeneity: number;
  culturalModeration: Record<string, number>;
  qualitativeThemes: string[];
  recommendations: string[];
}

const ResearchDesigner: React.FC = () => {
  const [activeTab, setActiveTab] = useState('design');
  const [currentStudy, setCurrentStudy] = useState<Partial<ResearchStudy>>({
    title: '',
    researchQuestion: '',
    hypothesis: '',
    studyType: 'mixed_methods'
  });
  const [studies, setStudies] = useState<ResearchStudy[]>([]);
  const [outcomes, setOutcomes] = useState<ResearchOutcome[]>([]);
  const [metaAnalyses, setMetaAnalyses] = useState<MetaAnalysis[]>([]);
  const [isGeneratingStudy, setIsGeneratingStudy] = useState(false);

  useEffect(() => {
    // Load demo data
    loadDemoData();
  }, []);

  const loadDemoData = () => {
    setStudies([
      {
        id: 'study_1',
        title: 'Cultural Adaptation in AI-Enhanced Couples Coaching',
        researchQuestion: 'How effective are culturally adapted AI coaching interventions for diverse couples?',
        hypothesis: 'Culturally adapted AI coaching will show significantly better outcomes than standard approaches',
        studyType: 'mixed_methods',
        status: 'active',
        participants: {
          targetSize: 200,
          enrolled: 156,
          completed: 89,
          culturalGroups: ['Latino/Hispanic', 'Asian American', 'African American', 'Caucasian', 'Mixed heritage']
        },
        methodology: {
          design: 'Randomized Controlled Trial with qualitative interviews',
          measurements: ['Relationship Satisfaction Scale', 'Cultural Responsiveness Scale', 'Coaching Effectiveness Measure'],
          interventions: ['Standard AI coaching', 'Culturally adapted AI coaching'],
          culturalAdaptations: ['Language preferences', 'Communication styles', 'Family involvement', 'Religious considerations']
        },
        timeline: {
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-12-15'),
          phases: [
            {
              phase: 'Recruitment',
              description: 'Recruit diverse participant sample',
              duration: '3 months',
              status: 'completed',
              milestones: ['IRB approval', 'Community partnerships', 'Baseline enrollment target']
            },
            {
              phase: 'Intervention',
              description: 'Deliver coaching interventions',
              duration: '6 months',
              status: 'active',
              milestones: ['50% completion', 'Mid-study analysis', 'Retention target']
            },
            {
              phase: 'Analysis',
              description: 'Data analysis and reporting',
              duration: '3 months',
              status: 'pending',
              milestones: ['Statistical analysis', 'Qualitative coding', 'Report draft']
            }
          ]
        },
        ethicalApproval: {
          status: 'approved',
          irbNumber: 'IRB-2024-001',
          approvalDate: new Date('2024-01-05')
        },
        culturalValidation: {
          required: true,
          completed: true,
          validators: ['Dr. Maria Rodriguez (Latino cultural expert)', 'Dr. James Chen (Asian cultural expert)', 'Dr. Aisha Johnson (African American cultural expert)']
        },
        expectedOutcomes: [
          'Improved relationship satisfaction in culturally adapted group',
          'Higher engagement and retention rates',
          'Identification of key cultural adaptation factors',
          'Development of cultural competency guidelines'
        ]
      },
      {
        id: 'study_2',
        title: 'Bias Detection and Mitigation in AI Coaching Systems',
        researchQuestion: 'Can AI bias detection tools improve coaching fairness across cultural groups?',
        hypothesis: 'AI bias detection will reduce disparities in coaching outcomes across cultural groups',
        studyType: 'quantitative',
        status: 'analysis',
        participants: {
          targetSize: 150,
          enrolled: 147,
          completed: 142,
          culturalGroups: ['Diverse sample across 8 cultural groups']
        },
        methodology: {
          design: 'Pre-post experimental design',
          measurements: ['Bias Detection Score', 'Fairness Metrics', 'Outcome Equity Index'],
          interventions: ['Standard AI coaching', 'Bias-aware AI coaching'],
          culturalAdaptations: ['Real-time bias monitoring', 'Cultural sensitivity alerts', 'Adaptive recommendations']
        },
        timeline: {
          startDate: new Date('2024-03-01'),
          endDate: new Date('2024-10-01'),
          phases: [
            {
              phase: 'Baseline',
              description: 'Collect baseline bias measurements',
              duration: '2 months',
              status: 'completed',
              milestones: ['Bias detection system calibration', 'Baseline data collection']
            },
            {
              phase: 'Intervention',
              description: 'Deploy bias-aware AI system',
              duration: '4 months',
              status: 'completed',
              milestones: ['System deployment', 'Real-time monitoring', 'Outcome tracking']
            }
          ]
        },
        ethicalApproval: {
          status: 'approved',
          irbNumber: 'IRB-2024-002',
          approvalDate: new Date('2024-02-20')
        },
        culturalValidation: {
          required: true,
          completed: true,
          validators: ['Cultural AI Ethics Board', 'Diversity and Inclusion Committee']
        },
        expectedOutcomes: [
          'Reduced bias in AI recommendations',
          'More equitable coaching outcomes',
          'Improved cultural sensitivity scores',
          'Framework for bias-aware AI coaching'
        ]
      }
    ]);

    setOutcomes([
      {
        studyId: 'study_1',
        primaryResults: [
          {
            measure: 'Relationship Satisfaction',
            result: 7.8,
            significance: true,
            effectSize: 0.72,
            confidenceInterval: [0.45, 0.98]
          },
          {
            measure: 'Cultural Responsiveness',
            result: 8.2,
            significance: true,
            effectSize: 0.85,
            confidenceInterval: [0.61, 1.09]
          }
        ],
        secondaryResults: [
          {
            measure: 'Engagement Rate',
            result: 89.5,
            significance: true,
            effectSize: 0.54,
            confidenceInterval: [0.31, 0.77]
          }
        ],
        culturalFindings: [
          {
            culturalGroup: 'Latino/Hispanic',
            findings: ['Strong preference for family-inclusive approaches', 'High value on personalismo'],
            differences: ['15% higher satisfaction with cultural adaptation'],
            implications: ['Family involvement critical for success', 'Personal relationship building essential']
          },
          {
            culturalGroup: 'Asian American',
            findings: ['Preference for indirect communication', 'Importance of face-saving'],
            differences: ['Better outcomes with high-context communication'],
            implications: ['Adapt communication style to cultural preferences', 'Consider group harmony in recommendations']
          }
        ],
        limitations: [
          'Limited follow-up period',
          'Self-report measures only',
          'Regional sample may not generalize'
        ],
        implications: [
          'Cultural adaptation significantly improves coaching outcomes',
          'One-size-fits-all approaches are less effective',
          'Cultural competence training needed for AI systems'
        ],
        recommendedActions: [
          'Implement cultural adaptation protocols',
          'Train AI systems on diverse cultural data',
          'Develop cultural competence guidelines'
        ]
      }
    ]);

    setMetaAnalyses([
      {
        id: 'meta_1',
        title: 'Effectiveness of Culturally Adapted Coaching Interventions',
        includedStudies: 12,
        totalParticipants: 1847,
        overallEffect: 0.68,
        heterogeneity: 34.5,
        culturalModeration: {
          'Latino/Hispanic': 0.75,
          'Asian American': 0.72,
          'African American': 0.69,
          'Caucasian': 0.58,
          'Mixed heritage': 0.71
        },
        qualitativeThemes: [
          'Cultural identity validation',
          'Family system involvement',
          'Communication style adaptation',
          'Religious/spiritual integration'
        ],
        recommendations: [
          'Cultural adaptation should be standard practice',
          'Invest in cultural competence training',
          'Develop culturally specific intervention protocols',
          'Include cultural validation in research design'
        ]
      }
    ]);
  };

  const generateStudyDesign = async () => {
    setIsGeneratingStudy(true);
    
    // Simulate AI study design generation
    setTimeout(() => {
      const designSuggestions = {
        methodology: {
          design: 'Mixed-methods randomized controlled trial',
          measurements: [
            'Dyadic Adjustment Scale',
            'Cultural Values Scale',
            'Coaching Alliance Inventory',
            'Outcome Questionnaire-45'
          ],
          interventions: [
            'Standard coaching protocol',
            'Culturally adapted coaching protocol',
            'AI-enhanced culturally adapted protocol'
          ],
          culturalAdaptations: [
            'Culturally relevant examples and metaphors',
            'Adapted communication styles',
            'Family involvement considerations',
            'Religious/spiritual integration where appropriate'
          ]
        },
        sampleSize: 180,
        powerAnalysis: 'Based on medium effect size (d=0.5), alpha=0.05, power=0.80',
        timeline: '12 months total (3 recruitment, 6 intervention, 3 analysis)',
        ethicalConsiderations: [
          'Informed consent in multiple languages',
          'Cultural sensitivity training for researchers',
          'Community advisory board involvement',
          'Data protection for sensitive cultural information'
        ]
      };

      setCurrentStudy(prev => ({
        ...prev,
        methodology: designSuggestions.methodology,
        participants: {
          targetSize: designSuggestions.sampleSize,
          enrolled: 0,
          completed: 0,
          culturalGroups: []
        },
        status: 'design' as const
      }));

      setIsGeneratingStudy(false);
    }, 3000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'active': return 'destructive';
      case 'analysis': return 'secondary';
      case 'design': return 'outline';
      default: return 'outline';
    }
  };

  const getPhaseProgress = (phases: StudyPhase[]) => {
    const completedPhases = phases.filter(p => p.status === 'completed').length;
    return (completedPhases / phases.length) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Designer</h1>
          <p className="text-muted-foreground">
            Design, manage, and analyze coaching effectiveness research studies
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Beaker className="h-3 w-3" />
            <span>{studies.length} Active Studies</span>
          </Badge>
          <Button onClick={() => setActiveTab('design')}>
            <Target className="h-4 w-4 mr-2" />
            New Study
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="design">Study Design</TabsTrigger>
          <TabsTrigger value="studies">Active Studies</TabsTrigger>
          <TabsTrigger value="outcomes">Results & Analysis</TabsTrigger>
          <TabsTrigger value="meta">Meta-Analysis</TabsTrigger>
          <TabsTrigger value="tools">Research Tools</TabsTrigger>
        </TabsList>

        {/* Study Design Tab */}
        <TabsContent value="design" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Study Designer</CardTitle>
              <CardDescription>
                Create methodologically sound research studies with cultural competence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="research-question">Research Question</Label>
                  <Textarea
                    id="research-question"
                    placeholder="What specific research question do you want to investigate?"
                    value={currentStudy.researchQuestion || ''}
                    onChange={(e) => setCurrentStudy(prev => ({ 
                      ...prev, 
                      researchQuestion: e.target.value 
                    }))}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hypothesis">Hypothesis</Label>
                  <Textarea
                    id="hypothesis"
                    placeholder="What do you hypothesize the results will show?"
                    value={currentStudy.hypothesis || ''}
                    onChange={(e) => setCurrentStudy(prev => ({ 
                      ...prev, 
                      hypothesis: e.target.value 
                    }))}
                    rows={3}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="study-title">Study Title</Label>
                  <Input
                    id="study-title"
                    placeholder="Enter study title"
                    value={currentStudy.title || ''}
                    onChange={(e) => setCurrentStudy(prev => ({ 
                      ...prev, 
                      title: e.target.value 
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="study-type">Study Type</Label>
                  <select
                    id="study-type"
                    value={currentStudy.studyType || 'mixed_methods'}
                    onChange={(e) => setCurrentStudy(prev => ({ 
                      ...prev, 
                      studyType: e.target.value as any 
                    }))}
                    className="w-full p-2 border rounded"
                  >
                    <option value="quantitative">Quantitative</option>
                    <option value="qualitative">Qualitative</option>
                    <option value="mixed_methods">Mixed Methods</option>
                    <option value="case_study">Case Study</option>
                    <option value="longitudinal">Longitudinal</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Cultural Focus</Label>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="cultural-adaptation" defaultChecked />
                    <Label htmlFor="cultural-adaptation" className="text-sm">
                      Include cultural adaptations
                    </Label>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Button 
                  onClick={generateStudyDesign}
                  disabled={isGeneratingStudy || !currentStudy.researchQuestion}
                  className="flex items-center space-x-2"
                >
                  {isGeneratingStudy ? (
                    <>
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      <span>Generating Design...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4" />
                      <span>Generate Study Design</span>
                    </>
                  )}
                </Button>

                <Button variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Import Existing Design
                </Button>
              </div>

              {currentStudy.methodology && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Study design generated successfully! Review the methodology and ethical considerations below.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Generated Study Design */}
          {currentStudy.methodology && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Methodology</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm mb-1">Study Design</h4>
                    <p className="text-sm text-muted-foreground">{currentStudy.methodology.design}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm mb-1">Measurements</h4>
                    <ul className="text-sm space-y-1">
                      {currentStudy.methodology.measurements.map((measure, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 mr-2 flex-shrink-0" />
                          {measure}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-1">Interventions</h4>
                    <ul className="text-sm space-y-1">
                      {currentStudy.methodology.interventions.map((intervention, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                          {intervention}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Cultural Considerations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm mb-1">Cultural Adaptations</h4>
                    <ul className="text-sm space-y-1">
                      {currentStudy.methodology.culturalAdaptations.map((adaptation, idx) => (
                        <li key={idx} className="flex items-start">
                          <Globe className="h-3 w-3 text-purple-500 mt-1 mr-2 flex-shrink-0" />
                          {adaptation}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-1">Sample Size</h4>
                    <p className="text-sm text-muted-foreground">
                      Target: {currentStudy.participants?.targetSize} participants
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-1">Ethical Review</h4>
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">IRB approval required</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Active Studies Tab */}
        <TabsContent value="studies" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Studies</CardTitle>
                <Beaker className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{studies.filter(s => s.status === 'active').length}</div>
                <p className="text-xs text-muted-foreground">Currently running</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {studies.reduce((sum, s) => sum + s.participants.enrolled, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Enrolled across studies</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Groups</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(studies.flatMap(s => s.participants.culturalGroups)).size}
                </div>
                <p className="text-xs text-muted-foreground">Represented in research</p>
              </CardContent>
            </Card>
          </div>

          {/* Study Cards */}
          <div className="space-y-4">
            {studies.map((study) => (
              <Card key={study.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{study.title}</CardTitle>
                    <Badge variant={getStatusColor(study.status)}>
                      {study.status}
                    </Badge>
                  </div>
                  <CardDescription>{study.researchQuestion}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Participants</h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Enrolled</span>
                          <span>{study.participants.enrolled}/{study.participants.targetSize}</span>
                        </div>
                        <Progress value={(study.participants.enrolled / study.participants.targetSize) * 100} />
                        <div className="flex justify-between text-sm">
                          <span>Completed</span>
                          <span>{study.participants.completed}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Timeline</h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{Math.round(getPhaseProgress(study.timeline.phases))}%</span>
                        </div>
                        <Progress value={getPhaseProgress(study.timeline.phases)} />
                        <div className="text-xs text-muted-foreground">
                          {study.timeline.phases.filter(p => p.status === 'active')[0]?.phase || 'Planning'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Cultural Groups</h4>
                      <div className="flex flex-wrap gap-1">
                        {study.participants.culturalGroups.slice(0, 3).map((group, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {group}
                          </Badge>
                        ))}
                        {study.participants.culturalGroups.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{study.participants.culturalGroups.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Shield className="h-3 w-3 mr-1" />
                        <span>IRB: {study.ethicalApproval.irbNumber || 'Pending'}</span>
                      </div>
                      {study.culturalValidation.completed && (
                        <div className="flex items-center">
                          <Globe className="h-3 w-3 mr-1" />
                          <span>Culturally Validated</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        View Data
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Results & Analysis Tab */}
        <TabsContent value="outcomes" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Studies</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{outcomes.length}</div>
                <p className="text-xs text-muted-foreground">With full analysis</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Significant Results</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {outcomes.reduce((sum, o) => sum + o.primaryResults.filter(r => r.significance).length, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Primary outcomes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Effect Size</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0.72</div>
                <p className="text-xs text-muted-foreground">Average Cohen's d</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Insights</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {outcomes.reduce((sum, o) => sum + o.culturalFindings.length, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Unique findings</p>
              </CardContent>
            </Card>
          </div>

          {outcomes.map((outcome) => {
            const study = studies.find(s => s.id === outcome.studyId);
            return (
              <Card key={outcome.studyId}>
                <CardHeader>
                  <CardTitle>{study?.title}</CardTitle>
                  <CardDescription>Research outcomes and cultural findings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Primary Results</h4>
                        <div className="space-y-2">
                          {outcome.primaryResults.map((result, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 border rounded">
                              <div>
                                <span className="font-medium text-sm">{result.measure}</span>
                                <div className="flex items-center space-x-2 mt-1">
                                  {result.significance ? (
                                    <Badge variant="default" className="text-xs">Significant</Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-xs">Not Significant</Badge>
                                  )}
                                  <span className="text-xs text-muted-foreground">
                                    d = {result.effectSize.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{result.result}</div>
                                <div className="text-xs text-muted-foreground">
                                  CI: [{result.confidenceInterval[0].toFixed(2)}, {result.confidenceInterval[1].toFixed(2)}]
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Key Implications</h4>
                        <ul className="space-y-1">
                          {outcome.implications.map((implication, idx) => (
                            <li key={idx} className="flex items-start text-sm">
                              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                              {implication}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Cultural Findings</h4>
                        <div className="space-y-3">
                          {outcome.culturalFindings.map((finding, idx) => (
                            <div key={idx} className="p-3 border rounded">
                              <div className="flex items-center space-x-2 mb-2">
                                <Globe className="h-4 w-4 text-purple-500" />
                                <span className="font-medium text-sm">{finding.culturalGroup}</span>
                              </div>
                              <div className="space-y-1">
                                {finding.findings.map((insight, iIdx) => (
                                  <p key={iIdx} className="text-xs text-muted-foreground">
                                    • {insight}
                                  </p>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Recommended Actions</h4>
                        <ul className="space-y-1">
                          {outcome.recommendedActions.map((action, idx) => (
                            <li key={idx} className="flex items-start text-sm">
                              <CheckCircle className="w-3 h-3 text-green-500 mt-1 mr-2 flex-shrink-0" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-4">
                    <Button variant="outline" size="sm">
                      <Download className="h-3 w-3 mr-1" />
                      Export Report
                    </Button>
                    <Button variant="outline" size="sm">
                      <FileText className="h-3 w-3 mr-1" />
                      Generate Manuscript
                    </Button>
                    <Button variant="outline" size="sm">
                      <Globe className="h-3 w-3 mr-1" />
                      Cultural Validation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Meta-Analysis Tab */}
        <TabsContent value="meta" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Meta-Analysis Results</CardTitle>
              <CardDescription>
                Synthesis across multiple studies with cultural moderation analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metaAnalyses.map((meta) => (
                <div key={meta.id} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{meta.includedStudies}</div>
                      <p className="text-sm text-muted-foreground">Studies</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{meta.totalParticipants.toLocaleString()}</div>
                      <p className="text-sm text-muted-foreground">Participants</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{meta.overallEffect.toFixed(2)}</div>
                      <p className="text-sm text-muted-foreground">Effect Size</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{meta.heterogeneity.toFixed(1)}%</div>
                      <p className="text-sm text-muted-foreground">Heterogeneity</p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-3">Cultural Moderation Effects</h4>
                      <div className="space-y-2">
                        {Object.entries(meta.culturalModeration).map(([culture, effect]) => (
                          <div key={culture} className="flex items-center justify-between">
                            <span className="text-sm">{culture}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-secondary rounded-full h-2">
                                <div 
                                  className="bg-primary h-2 rounded-full"
                                  style={{ width: `${(effect / 1.0) * 100}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium">{effect.toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Key Themes</h4>
                      <ul className="space-y-1">
                        {meta.qualitativeThemes.map((theme, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                            {theme}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Evidence-Based Recommendations</h4>
                    <div className="grid gap-2 md:grid-cols-2">
                      {meta.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start p-2 border rounded">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Research Tools Tab */}
        <TabsContent value="tools" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Study Design Tools</CardTitle>
                <CardDescription>AI-powered research methodology assistance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Brain className="h-4 w-4 mr-2" />
                  AI Study Designer
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Power Analysis Calculator
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="h-4 w-4 mr-2" />
                  Ethics Review Checklist
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Globe className="h-4 w-4 mr-2" />
                  Cultural Validation Tools
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Analysis Tools</CardTitle>
                <CardDescription>Statistical analysis and reporting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Statistical Analysis Suite
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Effect Size Calculator
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Report Generator
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Meta-Analysis Tools
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Publication Support</CardTitle>
              <CardDescription>Assistance with manuscript preparation and submission</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-3">
                <Button variant="outline" className="justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Manuscript Template
                </Button>
                <Button variant="outline" className="justify-start">
                  <Target className="h-4 w-4 mr-2" />
                  Journal Matcher
                </Button>
                <Button variant="outline" className="justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Submission Checklist
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ResearchDesigner;
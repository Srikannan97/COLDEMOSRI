import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/database';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  BeakerIcon as Flask, 
  TrendingUp, 
  TrendingDown,
  PlayCircle, 
  PauseCircle,
  BarChart3,
  Target,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface ABTestExperiment {
  id: string;
  experiment_name: string;
  experiment_type: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  hypothesis: string;
  success_metric: string;
  confidence_level: number;
  minimum_sample_size: number;
  start_date: string;
  end_date?: string;
  variants: ABTestVariant[];
  currentSampleSize?: number;
  results?: ABTestResults;
}

interface ABTestVariant {
  id: string;
  variant_name: string;
  variant_config: any;
  traffic_allocation: number;
  is_control: boolean;
  conversions?: number;
  participants?: number;
  conversionRate?: number;
}

interface ABTestResults {
  winner?: string;
  confidence: number;
  statistical_significance: boolean;
  uplift_percentage: number;
  p_value: number;
}

export default function ABTestingManager() {
  const [experiments, setExperiments] = useState<ABTestExperiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExperiment, setSelectedExperiment] = useState<ABTestExperiment | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    loadExperiments();
  }, []);

  const loadExperiments = async () => {
    try {
      setLoading(true);
      
      // Load experiments with variants
      const { data: experimentsData, error } = await supabase
        .from('ab_test_experiments')
        .select(`
          *,
          ab_test_variants (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate results for each experiment
      const experimentsWithResults = await Promise.all(
        experimentsData.map(async (exp) => {
          const results = await calculateExperimentResults(exp.id);
          return {
            ...exp,
            variants: exp.ab_test_variants || [],
            results,
            currentSampleSize: results?.totalParticipants || 0
          };
        })
      );

      setExperiments(experimentsWithResults);
    } catch (error) {
      console.error('Error loading experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateExperimentResults = async (experimentId: string): Promise<ABTestResults | undefined> => {
    try {
      // Get assignments and conversions
      const { data: assignments } = await supabase
        .from('ab_test_assignments')
        .select('variant_id')
        .eq('experiment_id', experimentId);

      const { data: conversions } = await supabase
        .from('ab_test_conversions')
        .select('variant_id')
        .eq('experiment_id', experimentId);

      if (!assignments || !conversions) return undefined;

      // Calculate conversion rates per variant
      const variantStats = assignments.reduce((acc, assignment) => {
        const variantId = assignment.variant_id;
        acc[variantId] = acc[variantId] || { participants: 0, conversions: 0 };
        acc[variantId].participants++;
        return acc;
      }, {} as Record<string, { participants: number; conversions: number }>);

      conversions.forEach(conversion => {
        const variantId = conversion.variant_id;
        if (variantStats[variantId]) {
          variantStats[variantId].conversions++;
        }
      });

      // Calculate statistical significance (simplified chi-square test)
      const variantEntries = Object.entries(variantStats);
      if (variantEntries.length < 2) return undefined;

      const [controlId, control] = variantEntries.find(([_, stats]) => stats.participants > 0) || ['', { participants: 0, conversions: 0 }];
      const [variantId, variant] = variantEntries.find(([id]) => id !== controlId) || ['', { participants: 0, conversions: 0 }];

      const controlRate = control.conversions / control.participants;
      const variantRate = variant.conversions / variant.participants;
      const uplift = ((variantRate - controlRate) / controlRate) * 100;

      // Simplified statistical significance check
      const totalParticipants = control.participants + variant.participants;
      const totalConversions = control.conversions + variant.conversions;
      const pooledRate = totalConversions / totalParticipants;
      
      const se = Math.sqrt(pooledRate * (1 - pooledRate) * (1/control.participants + 1/variant.participants));
      const z = Math.abs(variantRate - controlRate) / se;
      const pValue = 2 * (1 - normalCDF(Math.abs(z)));
      
      return {
        winner: variantRate > controlRate ? 'variant' : 'control',
        confidence: (1 - pValue) * 100,
        statistical_significance: pValue < 0.05,
        uplift_percentage: uplift,
        p_value: pValue,
        totalParticipants
      };
    } catch (error) {
      console.error('Error calculating experiment results:', error);
      return undefined;
    }
  };

  // Simplified normal CDF approximation
  const normalCDF = (x: number): number => {
    return (1.0 + erf(x / Math.sqrt(2.0))) / 2.0;
  };

  const erf = (x: number): number => {
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return sign * y;
  };

  const startExperiment = async (experimentId: string) => {
    try {
      const { error } = await supabase
        .from('ab_test_experiments')
        .update({ 
          status: 'active', 
          start_date: new Date().toISOString() 
        })
        .eq('id', experimentId);

      if (error) throw error;
      loadExperiments();
    } catch (error) {
      console.error('Error starting experiment:', error);
    }
  };

  const stopExperiment = async (experimentId: string) => {
    try {
      const { error } = await supabase
        .from('ab_test_experiments')
        .update({ 
          status: 'completed', 
          end_date: new Date().toISOString() 
        })
        .eq('id', experimentId);

      if (error) throw error;
      loadExperiments();
    } catch (error) {
      console.error('Error stopping experiment:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <PlayCircle className="h-4 w-4 text-green-600" />;
      case 'completed': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'draft': return <AlertCircle className="h-4 w-4 text-gray-600" />;
      case 'archived': return <XCircle className="h-4 w-4 text-gray-400" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-gray-50 text-gray-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-300 rounded w-1/4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-300 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Flask className="h-6 w-6 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-900">A/B Testing Manager</h1>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          Create Experiment
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Tests</p>
                <p className="text-2xl font-bold">
                  {experiments.filter(e => e.status === 'active').length}
                </p>
              </div>
              <PlayCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold">
                  {experiments.filter(e => e.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Significant Results</p>
                <p className="text-2xl font-bold">
                  {experiments.filter(e => e.results?.statistical_significance).length}
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Uplift</p>
                <p className="text-2xl font-bold">
                  {experiments
                    .filter(e => e.results?.uplift_percentage)
                    .reduce((acc, e) => acc + (e.results?.uplift_percentage || 0), 0) / 
                   Math.max(experiments.filter(e => e.results?.uplift_percentage).length, 1)
                  }%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Experiments List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {experiments.map((experiment) => (
          <Card key={experiment.id} className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-lg">{experiment.experiment_name}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className={getStatusColor(experiment.status)}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(experiment.status)}
                        <span className="capitalize">{experiment.status}</span>
                      </div>
                    </Badge>
                    <Badge variant="secondary">
                      {experiment.experiment_type}
                    </Badge>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {experiment.status === 'draft' && (
                    <Button
                      size="sm"
                      onClick={() => startExperiment(experiment.id)}
                    >
                      <PlayCircle className="h-4 w-4 mr-1" />
                      Start
                    </Button>
                  )}
                  {experiment.status === 'active' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => stopExperiment(experiment.id)}
                    >
                      <PauseCircle className="h-4 w-4 mr-1" />
                      Stop
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">{experiment.hypothesis}</p>

              {/* Progress */}
              {experiment.status === 'active' && (
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Sample Size</span>
                    <span>{experiment.currentSampleSize} / {experiment.minimum_sample_size}</span>
                  </div>
                  <Progress 
                    value={(experiment.currentSampleSize || 0) / experiment.minimum_sample_size * 100} 
                  />
                </div>
              )}

              {/* Results */}
              {experiment.results && experiment.status === 'completed' && (
                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Winner</p>
                      <p className="font-semibold capitalize">
                        {experiment.results.winner}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Uplift</p>
                      <p className={`font-semibold flex items-center ${
                        experiment.results.uplift_percentage > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {experiment.results.uplift_percentage > 0 ? (
                          <TrendingUp className="h-4 w-4 mr-1" />
                        ) : (
                          <TrendingDown className="h-4 w-4 mr-1" />
                        )}
                        {experiment.results.uplift_percentage.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Confidence</p>
                      <p className="font-semibold">
                        {experiment.results.confidence.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Significant</p>
                      <Badge variant={experiment.results.statistical_significance ? 'default' : 'secondary'}>
                        {experiment.results.statistical_significance ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}

              {/* Variants */}
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-600 mb-2">Variants</p>
                <div className="space-y-2">
                  {experiment.variants.map((variant) => (
                    <div key={variant.id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center space-x-2">
                        <span>{variant.variant_name}</span>
                        {variant.is_control && (
                          <Badge variant="outline" className="text-xs">Control</Badge>
                        )}
                      </span>
                      <span className="text-gray-600">
                        {variant.traffic_allocation}% traffic
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {experiments.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Flask className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No experiments yet</p>
            <Button onClick={() => setShowCreateForm(true)}>
              Create Your First Experiment
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
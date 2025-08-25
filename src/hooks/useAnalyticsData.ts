import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/database';
import { 
  RelationshipMetric, 
  CompatibilityData, 
  ProgressDataPoint, 
  GoalProgress, 
  HealthScore,
  ComparisonData 
} from '../types/analytics';

export const useAnalyticsData = (userId: string) => {
  const [compatibilityData, setCompatibilityData] = useState<CompatibilityData | null>(null);
  const [progressData, setProgressData] = useState<ProgressDataPoint[]>([]);
  const [goalData, setGoalData] = useState<GoalProgress[]>([]);
  const [healthScore, setHealthScore] = useState<HealthScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompatibilityData = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('relationship_metrics')
        .select(`
          *,
          partner:partner_id(id, name),
          metric_values:relationship_metric_values(*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        const latest = data[0];
        const metrics: RelationshipMetric[] = latest.metric_values.map((mv: any) => ({
          id: mv.id,
          name: mv.metric_name,
          value: mv.value,
          maxValue: mv.max_value || 100,
          category: mv.category,
          timestamp: new Date(mv.recorded_at)
        }));

        setCompatibilityData({
          userId,
          partnerId: latest.partner?.id,
          metrics,
          overallScore: latest.overall_score,
          lastUpdated: new Date(latest.updated_at)
        });
      }
    } catch (err) {
      console.error('Error fetching compatibility data:', err);
      setError('Failed to load compatibility data');
    }
  }, [userId]);

  const fetchProgressData = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('progress_tracking')
        .select('*')
        .eq('user_id', userId)
        .order('recorded_date', { ascending: true });

      if (error) throw error;

      const progressPoints: ProgressDataPoint[] = data.map(point => ({
        date: new Date(point.recorded_date),
        value: point.value,
        metric: point.metric_name,
        target: point.target_value,
        notes: point.notes
      }));

      setProgressData(progressPoints);
    } catch (err) {
      console.error('Error fetching progress data:', err);
      setError('Failed to load progress data');
    }
  }, [userId]);

  const fetchGoalData = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('relationship_goals')
        .select(`
          *,
          milestones:goal_milestones(*)
        `)
        .eq('user_id', userId)
        .eq('is_active', true);

      if (error) throw error;

      const goals: GoalProgress[] = data.map(goal => ({
        id: goal.id,
        title: goal.title,
        description: goal.description,
        targetDate: new Date(goal.target_date),
        currentProgress: goal.current_progress,
        targetValue: goal.target_value,
        unit: goal.unit,
        category: goal.category,
        milestones: goal.milestones.map((m: any) => ({
          id: m.id,
          title: m.title,
          targetValue: m.target_value,
          achievedDate: m.achieved_date ? new Date(m.achieved_date) : undefined,
          isCompleted: m.is_completed
        }))
      }));

      setGoalData(goals);
    } catch (err) {
      console.error('Error fetching goal data:', err);
      setError('Failed to load goal data');
    }
  }, [userId]);

  const fetchHealthScore = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('relationship_health_scores')
        .select('*')
        .eq('user_id', userId)
        .order('calculated_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        const score = data[0];
        setHealthScore({
          overall: score.overall_score,
          categories: {
            communication: score.communication_score,
            emotional: score.emotional_score,
            physical: score.physical_score,
            spiritual: score.spiritual_score,
            financial: score.financial_score,
            social: score.social_score
          },
          trend: score.trend,
          lastCalculated: new Date(score.calculated_at)
        });
      }
    } catch (err) {
      console.error('Error fetching health score:', err);
      setError('Failed to load health score');
    }
  }, [userId]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);

    await Promise.all([
      fetchCompatibilityData(),
      fetchProgressData(),
      fetchGoalData(),
      fetchHealthScore()
    ]);

    setLoading(false);
  }, [fetchCompatibilityData, fetchProgressData, fetchGoalData, fetchHealthScore]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Set up real-time subscriptions
  useEffect(() => {
    const channels = [
      supabase
        .channel('relationship_metrics_changes')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'relationship_metrics', filter: `user_id=eq.${userId}` },
          () => fetchCompatibilityData()
        ),
      supabase
        .channel('progress_tracking_changes')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'progress_tracking', filter: `user_id=eq.${userId}` },
          () => fetchProgressData()
        ),
      supabase
        .channel('goals_changes')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'relationship_goals', filter: `user_id=eq.${userId}` },
          () => fetchGoalData()
        ),
      supabase
        .channel('health_score_changes')
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'relationship_health_scores', filter: `user_id=eq.${userId}` },
          () => fetchHealthScore()
        )
    ];

    channels.forEach(channel => channel.subscribe());

    return () => {
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [userId, fetchCompatibilityData, fetchProgressData, fetchGoalData, fetchHealthScore]);

  return {
    compatibilityData,
    progressData,
    goalData,
    healthScore,
    loading,
    error,
    refreshData
  };
};

export const useChartExport = () => {
  const exportChart = useCallback(async (
    chartElement: HTMLCanvasElement | HTMLElement,
    options: { format: 'png' | 'pdf'; filename?: string; quality?: number } = { format: 'png' }
  ) => {
    const { format, filename = 'chart', quality = 0.95 } = options;

    try {
      if (format === 'png') {
        const canvas = chartElement as HTMLCanvasElement;
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.download = `${filename}.png`;
              link.href = url;
              link.click();
              URL.revokeObjectURL(url);
            }
          }, 'image/png', quality);
        }
      } else if (format === 'pdf') {
        const html2canvas = await import('html2canvas');
        const jsPDF = await import('jspdf');
        
        const canvas = await html2canvas.default(chartElement);
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF.jsPDF();
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
        
        pdf.save(`${filename}.pdf`);
      }
    } catch (error) {
      console.error('Error exporting chart:', error);
      throw new Error('Failed to export chart');
    }
  }, []);

  return { exportChart };
};
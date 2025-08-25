// Analytics Charts Components
export { default as MultiDimensionalProgressViz } from './MultiDimensionalProgressViz';
export { default as SpiritualGrowthVisualization } from './SpiritualGrowthVisualization';
export { default as BehavioralChangeTracking } from './BehavioralChangeTracking';

// Re-export component props types
export type {
  MultiDimensionalProgressVizProps
} from './MultiDimensionalProgressViz';

export type {
  SpiritualGrowthVisualizationProps
} from './SpiritualGrowthVisualization';

export type {
  BehavioralChangeTrackingProps
} from './BehavioralChangeTracking';

// Shared interfaces for chart components
export interface ProgressDataPoint {
  domain: string;
  score: number;
  timestamp: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  milestone?: boolean;
}

export interface SpiritualInsight {
  id: string;
  type: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  score: number;
  confidence: number;
  insights: string[];
  timestamp: string;
  growth_indicators: {
    self_awareness: number;
    emotional_intelligence: number;
    spiritual_connection: number;
    intuition: number;
    compassion: number;
    mindfulness: number;
  };
}

export interface BehaviorChange {
  id: string;
  behavior_type: string;
  measurement_type: 'frequency' | 'duration' | 'quality_score' | 'binary';
  baseline_value: number;
  current_value: number;
  target_value: number;
  change_percentage: number;
  trend_direction: 'improving' | 'declining' | 'stable';
  consistency_score: number;
  last_recorded: string;
  data_points: {
    date: string;
    value: number;
    notes?: string;
  }[];
}

export interface BehaviorMilestone {
  id: string;
  title: string;
  description: string;
  target_value: number;
  current_value: number;
  achieved_at?: string;
  category: 'communication' | 'intimacy' | 'conflict_resolution' | 'shared_activities' | 'personal_growth';
  priority: 'low' | 'medium' | 'high' | 'critical';
  is_recurring: boolean;
  streak_count?: number;
}
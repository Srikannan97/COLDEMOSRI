// Analytics Progress Components
export { default as AnalyticsProgressDashboard } from './AnalyticsProgressDashboard';
export { default as InteractiveAnalytics } from './InteractiveAnalytics';
export { default as RealTimeUpdates } from './RealTimeUpdates';

// Re-export types if needed
export type {
  AnalyticsProgressDashboardProps
} from './AnalyticsProgressDashboard';

export type {
  InteractiveAnalyticsProps
} from './InteractiveAnalytics';

export type {
  RealTimeUpdatesProps
} from './RealTimeUpdates';

// Type definitions for shared interfaces
export interface FilterOptions {
  domains: string[];
  metrics: string[];
  timeRange: string;
  showPredictions: boolean;
  showComparisons: boolean;
}

export interface CustomAnalyticsView {
  id: string;
  name: string;
  description: string;
  configuration: {
    charts: {
      type: string;
      settings: Record<string, any>;
      position: { x: number; y: number; w: number; h: number };
    }[];
    filters: FilterOptions;
    layout: 'grid' | 'columns' | 'dashboard';
  };
  is_favorite: boolean;
}

export interface RealTimeUpdate {
  id: string;
  type: 'progress_update' | 'milestone_achieved' | 'health_change' | 'behavioral_change' | 'spiritual_insight';
  title: string;
  description: string;
  data: any;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  is_read: boolean;
}
export interface RelationshipMetric {
  id: string;
  name: string;
  value: number;
  maxValue: number;
  category: 'communication' | 'intimacy' | 'trust' | 'compatibility' | 'goals' | 'support';
  timestamp: Date;
}

export interface CompatibilityData {
  userId: string;
  partnerId?: string;
  metrics: RelationshipMetric[];
  overallScore: number;
  lastUpdated: Date;
}

export interface ProgressDataPoint {
  date: Date;
  value: number;
  metric: string;
  target?: number;
  notes?: string;
}

export interface GoalProgress {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  currentProgress: number;
  targetValue: number;
  unit: string;
  category: string;
  milestones: Milestone[];
}

export interface Milestone {
  id: string;
  title: string;
  targetValue: number;
  achievedDate?: Date;
  isCompleted: boolean;
}

export interface HealthScore {
  overall: number;
  categories: {
    communication: number;
    emotional: number;
    physical: number;
    spiritual: number;
    financial: number;
    social: number;
  };
  trend: 'improving' | 'stable' | 'declining';
  lastCalculated: Date;
}

export interface ComparisonData {
  partner1: {
    id: string;
    name: string;
    metrics: RelationshipMetric[];
  };
  partner2: {
    id: string;
    name: string;
    metrics: RelationshipMetric[];
  };
  similarities: number;
  differences: string[];
  recommendations: string[];
}

export interface ChartExportOptions {
  format: 'png' | 'pdf' | 'csv' | 'json';
  quality?: number;
  filename?: string;
  includeData?: boolean;
}

export interface VisualizationConfig {
  theme: 'light' | 'dark';
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  animations: boolean;
  responsive: boolean;
  accessibility: boolean;
}
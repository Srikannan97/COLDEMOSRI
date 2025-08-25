// Analytics Health Components
export { default as RelationshipHealthMonitor } from './RelationshipHealthMonitor';

// Re-export component props types
export type {
  RelationshipHealthMonitorProps
} from './RelationshipHealthMonitor';

// Health monitoring interfaces
export interface HealthMetric {
  domain: string;
  current_score: number;
  trend: 'improving' | 'stable' | 'declining';
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  contributing_factors: string[];
  recommendations: string[];
}

export interface RiskFactor {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: number;
  impact: number;
  description: string;
  mitigation_strategies: string[];
  is_trending: boolean;
}

export interface HealthPrediction {
  timeframe: '1_month' | '3_months' | '6_months' | '1_year';
  predicted_score: number;
  confidence_level: number;
  key_factors: string[];
  improvement_scenarios: {
    optimistic: number;
    realistic: number;
    pessimistic: number;
  };
}

export interface RelationshipHealthData {
  overall_health_score: number;
  health_metrics: HealthMetric[];
  risk_factors: RiskFactor[];
  health_predictions: HealthPrediction[];
  peer_comparison?: {
    percentile: number;
    similar_couples_avg: number;
  };
  last_updated: string;
}
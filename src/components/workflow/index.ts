// 8-Point User Workflow System Components
// Comprehensive workflow management for HeartConnect

export { default as AnalysisStatusTracker } from './AnalysisStatusTracker';
export { default as AnalysisProgressBanner } from './AnalysisProgressBanner';
export { default as PartnerCompatibilityHub } from './PartnerCompatibilityHub';
export { default as ReturningUserDashboard } from './ReturningUserDashboard';
export { default as WorkflowTestSuite } from './WorkflowTestSuite';

// Workflow Management Classes
export { AgenticAnalysisManager, analysisManager } from '../../lib/workflow/AgenticAnalysisManager';
export { WebSocketIntegration, websocketIntegration, useWebSocketIntegration } from '../../lib/workflow/WebSocketIntegration';
export { ContextAwareAcharya, contextAwareAcharya } from '../../lib/chatbot/ContextAwareAcharya';

// Type Definitions
export type {
  AnalysisWorkflowStatus,
  AgenticProcessingQueue,
  PartnerCompatibilityMatch,
  UserAnalysisProgress,
  RealtimeStatusUpdate,
  WorkflowConfiguration
} from '../../types/workflow';
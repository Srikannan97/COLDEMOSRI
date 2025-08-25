// HeartConnect Community Components Index
// Export all community components for easy importing

// Primary Community Components
export { default as AnonymousCommunityProfile } from './AnonymousCommunityProfile';
export { default as CommunityDashboard } from './CommunityDashboard';
export { default as AnonymousContentCreation } from './AnonymousContentCreation';
export { default as ReputationSystem } from './ReputationSystem';
export { default as RoleManagementInterface } from './RoleManagementInterface';
export { default as CommunitySearchDiscovery } from './CommunitySearchDiscovery';

// Interaction Widgets
export {
  AnonymousInteractionWidget,
  QuickReactionWidget,
  AnonymousCommentWidget
} from './AnonymousInteractionWidgets';

// Component Collections for Easy Import
export const CoreCommunityComponents = {
  AnonymousCommunityProfile: require('./AnonymousCommunityProfile').default,
  CommunityDashboard: require('./CommunityDashboard').default,
  AnonymousContentCreation: require('./AnonymousContentCreation').default,
  ReputationSystem: require('./ReputationSystem').default,
  RoleManagementInterface: require('./RoleManagementInterface').default,
  CommunitySearchDiscovery: require('./CommunitySearchDiscovery').default
};

export const InteractionWidgets = {
  AnonymousInteractionWidget: require('./AnonymousInteractionWidgets').AnonymousInteractionWidget,
  QuickReactionWidget: require('./AnonymousInteractionWidgets').QuickReactionWidget,
  AnonymousCommentWidget: require('./AnonymousInteractionWidgets').AnonymousCommentWidget
};

// Default export for convenience
export default {
  // Core Components
  AnonymousCommunityProfile: require('./AnonymousCommunityProfile').default,
  CommunityDashboard: require('./CommunityDashboard').default,
  AnonymousContentCreation: require('./AnonymousContentCreation').default,
  ReputationSystem: require('./ReputationSystem').default,
  RoleManagementInterface: require('./RoleManagementInterface').default,
  CommunitySearchDiscovery: require('./CommunitySearchDiscovery').default,
  
  // Interaction Widgets
  AnonymousInteractionWidget: require('./AnonymousInteractionWidgets').AnonymousInteractionWidget,
  QuickReactionWidget: require('./AnonymousInteractionWidgets').QuickReactionWidget,
  AnonymousCommentWidget: require('./AnonymousInteractionWidgets').AnonymousCommentWidget,
  
  // Collections
  CoreCommunityComponents,
  InteractionWidgets
};
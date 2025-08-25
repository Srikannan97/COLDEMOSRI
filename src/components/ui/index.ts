// HeartConnect UI Components Index
// Export all UI components for easy importing

// Core Layout Components
export { default as DashboardLayout } from './DashboardLayout';
export type { DashboardWidget } from './DashboardLayout';

// Navigation Components
export { default as DashboardNavigation } from './DashboardNavigation';

// Progress and Celebration Components
export { default as ProgressCelebration } from './ProgressCelebration';
export type { ProgressType, CelebrationType } from './ProgressCelebration';

export { default as MilestoneAnimation } from './MilestoneAnimation';
export type { MilestoneType, AnimationStyle } from './MilestoneAnimation';

// Interactive Components
export { default as InteractiveTooltip } from './InteractiveTooltip';
export type { TooltipPlacement, TooltipTrigger } from './InteractiveTooltip';

// Visualization Components
export { default as VisualizationChart } from './VisualizationChart';
export type { ChartType, ColorScheme, ChartData, ChartSeries } from './VisualizationChart';

// State Management Components
export { default as LoadingState, withLoadingState } from './LoadingState';
export type { LoadingType, LoadingSize } from './LoadingState';

export { default as ErrorBoundary, useErrorBoundary, withErrorBoundary } from './ErrorBoundary';
export type { ErrorType, ErrorSeverity } from './ErrorBoundary';

// Onboarding Components
export { default as OnboardingTutorial } from './OnboardingTutorial';
export type { TutorialStep, TutorialConfig } from './OnboardingTutorial';

// Hooks
export { default as useTheme, useThemeSelector, ThemeProvider } from '../hooks/ui/useTheme';
export type { Theme, ResolvedTheme, ThemeColors, ThemeConfig } from '../hooks/ui/useTheme';

export { default as useLocalStorage, useSessionStorage, useStorageListener, useLocalStorageMap, useStorageQuota } from '../hooks/ui/useLocalStorage';

export { default as useSound, useSoundManager, playSound, soundEffects } from '../hooks/ui/useSound';

export { default as useKeyboard, useKeyboardShortcuts, useKeyPress, useKeyPresses, useFocusTrap, commonShortcuts } from '../hooks/ui/useKeyboard';

export { default as useSearch, useMultiSearch, useSearchAnalytics } from '../hooks/ui/useSearch';
export type { SearchResult } from '../hooks/ui/useSearch';

// Component Collections for Common Use Cases
export const CoreComponents = {
  DashboardLayout,
  DashboardNavigation,
  LoadingState,
  ErrorBoundary
};

export const InteractiveComponents = {
  InteractiveTooltip,
  OnboardingTutorial,
  ProgressCelebration,
  MilestoneAnimation
};

export const VisualizationComponents = {
  VisualizationChart
};

export const Hooks = {
  useTheme,
  useLocalStorage,
  useSound,
  useKeyboard,
  useSearch
};

// Default export for convenience
export default {
  // Components
  DashboardLayout,
  DashboardNavigation,
  ProgressCelebration,
  MilestoneAnimation,
  InteractiveTooltip,
  VisualizationChart,
  LoadingState,
  ErrorBoundary,
  OnboardingTutorial,
  
  // Hooks
  useTheme,
  useLocalStorage,
  useSound,
  useKeyboard,
  useSearch,
  
  // HOCs
  withLoadingState,
  withErrorBoundary,
  
  // Provider
  ThemeProvider,
  
  // Collections
  CoreComponents,
  InteractiveComponents,
  VisualizationComponents,
  Hooks
};
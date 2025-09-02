// Analysis Flow Type Definitions

export interface AnalysisType {
  id: 'personality' | 'astro' | 'palmistry';
  name: string;
  shortName: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  estimatedTime: string;
  questions: string;
  benefits: string[];
  path: string;
  resultPath?: string;
  step: number;
  isRecommended: boolean;
  prerequisites?: string[];
}

export interface AnalysisStatus {
  personalityCompleted: boolean;
  personalityInProgress?: boolean;
  personalityLastUpdated?: string;
  astroCompleted: boolean;
  astroInProgress?: boolean;
  astroLastUpdated?: string;
  palmistryCompleted: boolean;
  palmistryInProgress?: boolean;
  palmistryLastUpdated?: string;
}

export interface AnalysisProgress {
  completedAnalyses: number;
  totalAnalyses: number;
  completionPercentage: number;
  nextRecommendedAnalysis?: AnalysisType;
  overallScore?: number;
  lastActivity?: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  description?: string;
  badge?: string;
  isActive?: boolean;
  children?: NavigationItem[];
  requiresAuth?: boolean;
  requiredRole?: string[];
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: string;
  isClickable?: boolean;
}

export interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  content: React.ReactNode;
  canSkip?: boolean;
  nextButtonText?: string;
  previousButtonText?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  onSkip?: () => void;
}

export interface AnalysisCard {
  id: string;
  type: 'personality' | 'astro' | 'palmistry';
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  estimatedTime: string;
  questions: string;
  benefits: string[];
  completed: boolean;
  inProgress?: boolean;
  available: boolean;
  path: string;
  resultPath?: string;
  step: number;
  lastUpdated?: string;
  completionDate?: string;
  score?: number;
}

export interface AnalysisResult {
  id: string;
  userId: string;
  analysisType: 'personality' | 'astro' | 'palmistry';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  data: any;
  insights: AnalysisInsight[];
  createdAt: string;
  completedAt?: string;
  lastUpdated: string;
}

export interface AnalysisInsight {
  category: string;
  title: string;
  description: string;
  score?: number;
  confidence?: number;
  tags?: string[];
  details?: any;
}

export interface DashboardStats {
  profileCompleteness: number;
  readinessScore: number;
  analysisProgress: AnalysisProgress;
  totalInsights: number;
  lastActivity: string;
  recommendations: string[];
}

export interface MobileNavigationState {
  isOpen: boolean;
  activeSection?: string;
  showSubMenu?: boolean;
  activeSubMenu?: string;
}

export interface ResponsiveBreakpoints {
  mobile: number;
  tablet: number;
  desktop: number;
  wide: number;
}

export interface AnalysisFlow {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  availableSteps: string[];
  nextStep?: string;
  previousStep?: string;
  canProceed: boolean;
  canGoBack: boolean;
  progress: number;
  estimatedTimeRemaining?: number;
}

export interface UserAnalysisProfile {
  userId: string;
  personalityData?: any;
  astroData?: any;
  palmistryData?: any;
  combinedInsights?: AnalysisInsight[];
  compatibilityFactors?: string[];
  relationshipStrengths?: string[];
  relationshipChallenges?: string[];
  recommendedMatches?: string[];
  profileCompleteness: number;
  lastAnalysisUpdate: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisRecommendation {
  type: 'next_analysis' | 'improve_profile' | 'view_results' | 'share_insights';
  title: string;
  description: string;
  actionText: string;
  actionPath: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  estimatedTime?: string;
  benefits?: string[];
}

// Enums
export enum AnalysisStepType {
  PERSONALITY = 'personality',
  ASTRO = 'astro',
  PALMISTRY = 'palmistry'
}

export enum NavigationViewMode {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet'
}

export enum OnboardingState {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SKIPPED = 'skipped'
}

export enum AnalysisProgressStage {
  BEGINNER = 'beginner',    // 0-33%
  INTERMEDIATE = 'intermediate', // 34-66%
  ADVANCED = 'advanced',    // 67-99%
  MASTER = 'master'        // 100%
}

// Utility Types
export type AnalysisTypeId = 'personality' | 'astro' | 'palmistry';
export type AnalysisStatusKey = 'personalityCompleted' | 'astroCompleted' | 'palmistryCompleted';
export type NavigationVariant = 'full' | 'compact' | 'mobile';
export type ProgressVariant = 'card' | 'compact' | 'full';

// Hook Return Types
export interface UseAnalysisProgress {
  analysisStatus: AnalysisStatus;
  progress: AnalysisProgress;
  recommendations: AnalysisRecommendation[];
  isLoading: boolean;
  error: string | null;
  refreshProgress: () => Promise<void>;
}

export interface UseNavigation {
  currentPath: string;
  breadcrumbs: BreadcrumbItem[];
  activeNavigation: string;
  isOnAnalysisFlow: boolean;
  canNavigateBack: boolean;
  navigate: (path: string) => void;
  goBack: () => void;
}

export interface UseMobileNavigation {
  isOpen: boolean;
  activeSection: string | null;
  showSubMenu: boolean;
  toggleMenu: () => void;
  openSection: (section: string) => void;
  closeMenu: () => void;
  toggleSubMenu: () => void;
}

// Component Props Types
export interface AnalysisHubProps {
  userId: string;
  initialAnalysisStatus?: AnalysisStatus;
  onAnalysisComplete?: (type: AnalysisTypeId) => void;
  showOnboarding?: boolean;
}

export interface OnboardingProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (analysisType: AnalysisTypeId) => void;
  onComplete?: () => void;
  showSkipOption?: boolean;
  customSteps?: OnboardingStep[];
}

export interface ProgressTrackerProps {
  analysisStatus: AnalysisStatus;
  variant?: ProgressVariant;
  showRecommendation?: boolean;
  onAnalysisClick?: (type: AnalysisTypeId) => void;
  className?: string;
}

export interface NavigationProps {
  title?: string;
  showBreadcrumbs?: boolean;
  customBreadcrumbs?: BreadcrumbItem[];
  variant?: NavigationVariant;
  onNavigate?: (path: string) => void;
  className?: string;
}
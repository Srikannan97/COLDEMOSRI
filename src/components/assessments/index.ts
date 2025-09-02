/**
 * Assessments Components Export
 * HeartConnect: Personality assessment system components
 */

export { default as PersonalityAssessment } from './PersonalityAssessment';
export { default as PersonalityResults } from './PersonalityResults';

// Component-specific exports
export type { 
  PersonalityAssessmentProps,
  PersonalityResultsProps 
} from './PersonalityAssessment';

export type {
  PersonalityResultsProps as ResultsProps
} from './PersonalityResults';
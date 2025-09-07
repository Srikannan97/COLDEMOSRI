/**
 * Advanced User Personas for Comprehensive E2E Testing
 * Realistic user behavior patterns for HeartConnect platform
 */

export interface UserPersona {
  id: string;
  name: string;
  email: string;
  age: number;
  relationship_status: string;
  goals: string[];
  tech_comfort_level: 'beginner' | 'intermediate' | 'advanced';
  spiritual_interest: 'low' | 'moderate' | 'high' | 'expert';
  budget_tier: 'free' | 'basic' | 'premium' | 'unlimited';
  behavioral_patterns: {
    session_duration: number; // minutes
    interaction_speed: 'slow' | 'normal' | 'fast';
    error_tolerance: 'low' | 'medium' | 'high';
    mobile_preference: boolean;
    accessibility_needs: string[];
  };
  journey_preferences: {
    prefers_guided_flow: boolean;
    completes_assessments: boolean;
    engages_with_community: boolean;
    seeks_coaching: boolean;
  };
}

// Comprehensive User Personas for Testing
export const USER_PERSONAS: UserPersona[] = [
  {
    id: 'young-professional',
    name: 'Sarah Chen',
    email: 'sarah.chen.test@heartconnect.dev',
    age: 28,
    relationship_status: 'single',
    goals: ['find-partner', 'personal-growth', 'spiritual-insights'],
    tech_comfort_level: 'advanced',
    spiritual_interest: 'moderate',
    budget_tier: 'premium',
    behavioral_patterns: {
      session_duration: 25,
      interaction_speed: 'fast',
      error_tolerance: 'medium',
      mobile_preference: true,
      accessibility_needs: []
    },
    journey_preferences: {
      prefers_guided_flow: false,
      completes_assessments: true,
      engages_with_community: true,
      seeks_coaching: false
    }
  },
  {
    id: 'mature-seeker',
    name: 'David Rodriguez',
    email: 'david.rodriguez.test@heartconnect.dev',
    age: 45,
    relationship_status: 'divorced',
    goals: ['healing', 'spiritual-guidance', 'relationship-readiness'],
    tech_comfort_level: 'intermediate',
    spiritual_interest: 'high',
    budget_tier: 'unlimited',
    behavioral_patterns: {
      session_duration: 45,
      interaction_speed: 'slow',
      error_tolerance: 'low',
      mobile_preference: false,
      accessibility_needs: ['larger-text', 'high-contrast']
    },
    journey_preferences: {
      prefers_guided_flow: true,
      completes_assessments: true,
      engages_with_community: false,
      seeks_coaching: true
    }
  },
  {
    id: 'couple-together',
    name: 'Maya & Alex Thompson',
    email: 'maya.alex.test@heartconnect.dev',
    age: 32,
    relationship_status: 'engaged',
    goals: ['relationship-enhancement', 'pre-marriage-prep', 'compatibility-analysis'],
    tech_comfort_level: 'intermediate',
    spiritual_interest: 'moderate',
    budget_tier: 'premium',
    behavioral_patterns: {
      session_duration: 35,
      interaction_speed: 'normal',
      error_tolerance: 'medium',
      mobile_preference: false,
      accessibility_needs: []
    },
    journey_preferences: {
      prefers_guided_flow: true,
      completes_assessments: true,
      engages_with_community: true,
      seeks_coaching: true
    }
  },
  {
    id: 'spiritual-expert',
    name: 'Priya Sharma',
    email: 'priya.sharma.test@heartconnect.dev',
    age: 38,
    relationship_status: 'married',
    goals: ['spiritual-deepening', 'expert-consultation', 'community-leadership'],
    tech_comfort_level: 'advanced',
    spiritual_interest: 'expert',
    budget_tier: 'unlimited',
    behavioral_patterns: {
      session_duration: 60,
      interaction_speed: 'normal',
      error_tolerance: 'high',
      mobile_preference: true,
      accessibility_needs: []
    },
    journey_preferences: {
      prefers_guided_flow: false,
      completes_assessments: true,
      engages_with_community: true,
      seeks_coaching: false
    }
  },
  {
    id: 'accessibility-user',
    name: 'Robert Johnson',
    email: 'robert.johnson.test@heartconnect.dev',
    age: 52,
    relationship_status: 'widowed',
    goals: ['companionship', 'emotional-support', 'gradual-reentry'],
    tech_comfort_level: 'beginner',
    spiritual_interest: 'high',
    budget_tier: 'basic',
    behavioral_patterns: {
      session_duration: 20,
      interaction_speed: 'slow',
      error_tolerance: 'low',
      mobile_preference: false,
      accessibility_needs: ['screen-reader', 'keyboard-navigation', 'focus-indicators']
    },
    journey_preferences: {
      prefers_guided_flow: true,
      completes_assessments: false,
      engages_with_community: false,
      seeks_coaching: true
    }
  },
  {
    id: 'mobile-first-gen-z',
    name: 'Zoe Kim',
    email: 'zoe.kim.test@heartconnect.dev',
    age: 22,
    relationship_status: 'single',
    goals: ['self-discovery', 'modern-dating', 'social-connection'],
    tech_comfort_level: 'advanced',
    spiritual_interest: 'low',
    budget_tier: 'free',
    behavioral_patterns: {
      session_duration: 15,
      interaction_speed: 'fast',
      error_tolerance: 'high',
      mobile_preference: true,
      accessibility_needs: []
    },
    journey_preferences: {
      prefers_guided_flow: false,
      completes_assessments: false,
      engages_with_community: true,
      seeks_coaching: false
    }
  }
];

// Journey Templates based on personas
export const JOURNEY_TEMPLATES = {
  'complete-newcomer': [
    'landing-page-exploration',
    'registration-with-guidance',
    'guided-assessment-completion',
    'results-interpretation-help',
    'coach-assignment-request',
    'first-session-booking'
  ],
  'experienced-user': [
    'quick-login',
    'dashboard-review',
    'advanced-analysis-request',
    'community-participation',
    'expert-consultation-booking'
  ],
  'couple-journey': [
    'couple-registration',
    'synchronized-assessments',
    'compatibility-analysis',
    'joint-coaching-sessions',
    'relationship-goal-setting',
    'progress-tracking'
  ],
  'spiritual-seeker': [
    'spiritual-assessment-deep-dive',
    'multiple-analysis-types',
    'acharya-chatbot-interaction',
    'expert-consultation',
    'community-wisdom-sharing'
  ],
  'accessibility-focused': [
    'keyboard-only-navigation',
    'screen-reader-compatible-flow',
    'high-contrast-usage',
    'simplified-assessment-flow',
    'assisted-coaching-setup'
  ]
};

// Behavior simulation utilities
export const BEHAVIOR_SIMULATORS = {
  typing_speed: {
    slow: (text: string) => text.length * 200, // 200ms per character
    normal: (text: string) => text.length * 100,
    fast: (text: string) => text.length * 50
  },
  
  decision_time: {
    low_tolerance: 2000, // 2 seconds before giving up
    medium_tolerance: 5000, // 5 seconds
    high_tolerance: 10000 // 10 seconds
  },
  
  scroll_behavior: {
    slow: { duration: 2000, steps: 10 },
    normal: { duration: 1000, steps: 5 },
    fast: { duration: 500, steps: 3 }
  }
};

export default {
  USER_PERSONAS,
  JOURNEY_TEMPLATES,
  BEHAVIOR_SIMULATORS
};

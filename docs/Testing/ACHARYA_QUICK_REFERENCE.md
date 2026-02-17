# AI Acharya System - Quick Reference Guide

**Purpose**: Fast lookup for developers working with the AI Acharya chatbot system
**Date**: October 3, 2025

---

## File Locations (Absolute Paths)

### Core Components

```
/Users/bharatsethi/projects/heartconnect/HeartConnect/src/components/chatbot/
├── AcharyaChatWidget.tsx                    (300 lines) - Main chat UI

/Users/bharatsethi/projects/heartconnect/HeartConnect/src/lib/chatbot/
├── AcharyaChatbotEngine.ts                  (939 lines) - Main engine
├── ContextAwareAcharya.ts                   (687 lines) - Context management
├── SpiritualKnowledgeBase.ts                (181 lines) - Mantras & remedies
├── AnalysisInterpreter.ts                   (425 lines) - Analysis interpretation
├── ConversationManager.ts                   (7 lines)   - Session handler
├── MatchmakingAdvisor.ts                    - Compatibility guidance
└── CulturalContextManager.ts                - Cultural sensitivity

/Users/bharatsethi/projects/heartconnect/HeartConnect/src/components/coach/
└── AcharyaConversationMonitor.tsx           - Monitoring component
```

### Integration Points

```
/Users/bharatsethi/projects/heartconnect/HeartConnect/src/components/dashboards/
└── IndividualUserDashboard.tsx              (Line 38: import)
                                             (Usage in JSX)
```

### Testing

```
/Users/bharatsethi/projects/heartconnect/HeartConnect/tests/
├── spiritual/AcharyaChatWidget.test.tsx
├── ai-ml/acharya-chatbot-nlp.test.ts
├── e2e/acharya-chatbot-comprehensive.spec.ts
└── e2e/acharya-visibility-test.spec.ts

/Users/bharatsethi/projects/heartconnect/HeartConnect/scripts/
└── acharya-verification.js
```

### Documentation

```
/Users/bharatsethi/projects/heartconnect/HeartConnect/docs/Testing/
├── AI_ACHARYA_SYSTEM_ANALYSIS.md           (This comprehensive analysis)
└── ACHARYA_QUICK_REFERENCE.md              (This file)

/Users/bharatsethi/projects/heartconnect/HeartConnect/docs/Database/
└── DATABASE_REFERENCE_GUIDE.md             (Lines 712-750: acharya_conversations)
```

---

## Quick Code Snippets

### 1. Using the Chat Widget

```typescript
// File: src/components/dashboards/IndividualUserDashboard.tsx
import AcharyaChatWidget from '../chatbot/AcharyaChatWidget';

function Dashboard() {
  return (
    <div>
      {/* Your dashboard content */}

      <AcharyaChatWidget
        initialOpen={false}
        position="bottom-right"
        theme="traditional"  // or "modern"
      />
    </div>
  );
}
```

### 2. Sending a Message (Internal)

```typescript
// File: src/components/chatbot/AcharyaChatWidget.tsx (Line 60-117)

const handleSendMessage = async () => {
  const userContext: UserContext = {
    userId: user.id,
    userEmail: user.email || '',
    currentPage: window.location.pathname,
    conversationHistory: messages,
    userName: user.email?.split('@')[0] || 'dear soul'
  };

  const response: AcharyaResponse = await acharyaChatbotEngine.processUserMessage(
    inputMessage.trim(),
    userContext
  );

  // Display response in UI
  const acharyaMessage: Message = {
    id: (Date.now() + 1).toString(),
    type: 'acharya',
    content: response.message,
    timestamp: new Date(),
    actions: response.actions,
    remedies: response.remedies,
    blessings: response.blessings
  };
};
```

### 3. Intent Detection

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 112-158)

private async analyzeIntent(message: string): Promise<string> {
  const lowerMessage = message.toLowerCase();

  // Spiritual analysis intents
  if (lowerMessage.includes('palmistry')) return 'palmistry_query';
  if (lowerMessage.includes('astrology')) return 'astrology_query';
  if (lowerMessage.includes('numerology')) return 'numerology_query';
  if (lowerMessage.includes('handwriting')) return 'handwriting_query';

  // Matchmaking intents
  if (lowerMessage.includes('compatibility')) return 'matchmaking_query';
  if (lowerMessage.includes('pair code')) return 'pair_code_query';

  // Remedy intents
  if (lowerMessage.includes('remedy')) return 'remedy_request';
  if (lowerMessage.includes('mantra')) return 'mantra_request';

  // General intents
  if (lowerMessage.includes('namaste')) return 'greeting';
  if (lowerMessage.includes('help')) return 'help_request';

  return 'general_spiritual_query';
}
```

### 4. Context Building

```typescript
// File: src/lib/chatbot/ContextAwareAcharya.ts (Lines 149-191)

private async buildUserContext(userId: string): Promise<AcharyaContext> {
  // Check cache first (5-minute TTL)
  const cached = this.contextCache.get(userId);
  if (cached && this.isCacheValid(cached)) {
    return cached;
  }

  // Parallel data fetching for performance
  const [profile, analysisStatuses, spiritualSummary, partnerMatches] =
    await Promise.all([
      this.getUserProfile(userId),
      analysisManager.getUserAnalysisProgress(userId),
      this.getSpiritualSummary(userId),
      this.getPartnerMatches(userId)
    ]);

  // Get detailed analysis results
  const completedAnalyses = analysisStatuses
    .filter(status => status.status === 'completed')
    .map(status => status.analysis_type);

  const analysisResults = await this.getAnalysisResults(userId, completedAnalyses);
  const recentQuestions = await this.getRecentQuestions(userId);

  const context: AcharyaContext = {
    user_id: userId,
    profile,
    completed_analyses: completedAnalyses,
    analysis_results: analysisResults,
    spiritual_summary: spiritualSummary,
    partner_matches: partnerMatches,
    recent_questions: recentQuestions,
    session_context: {}
  };

  // Cache for 5 minutes
  this.contextCache.set(userId, context);

  return context;
}
```

### 5. Personalized Response Generation

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 308-349)

private async generatePersonalizedPalmistryResponse(
  entities: any,
  context: UserContext
): Promise<AcharyaResponse> {
  const userName = context.userName || 'dear soul';
  const profile = context.spiritualProfile;

  if (profile?.palmistry_analysis) {
    return {
      message: `${userName}, I've carefully studied your palm lines and can see
fascinating insights about your personality and destiny. Your life line suggests
${this.interpretLifeLine(profile.palmistry_analysis)}. Your heart line reveals
${this.interpretHeartLine(profile.palmistry_analysis)}.

Based on what I see, there are some specific questions I'd like to ask you:
Are you currently facing any relationship challenges? Have you noticed any
patterns in your career that align with what your palms suggest?`,

      intent: 'palmistry_query',
      confidence: 0.9,
      suggestions: [
        "What does my life line predict?",
        "Tell me about my love life from palmistry",
        "What career path suits my palm reading?",
        "Suggest remedies based on my palm"
      ],
      actions: [
        {
          type: 'view_analysis',
          label: 'View Full Palmistry Analysis',
          data: profile.palmistry_analysis
        }
      ],
      blessings: "Your hands hold the map of your destiny 🤲"
    };
  } else {
    return {
      message: `${userName}, I'd love to read your palm, but I notice you haven't
completed your palmistry analysis yet. Once you capture your palm images, I can
provide detailed insights about your personality, career prospects, relationships,
and life path.`,

      intent: 'palmistry_query',
      confidence: 0.8,
      suggestions: [
        "How do I start palmistry analysis?",
        "What will palmistry tell me?",
        "Guide me to palm capture",
        "Explain palmistry benefits"
      ],
      followUp: "Shall I guide you to complete your palm reading first?"
    };
  }
}
```

### 6. Database Queries

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 888-906)

// Get user's spiritual profile
async getUserSpiritualProfile(userId: string): Promise<any> {
  const { data, error } = await supabase
    .from('individual_spiritual_insights')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('Error fetching spiritual profile:', error);
    return null;
  }

  return data;
}

// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 908-935)

// Get conversation history
async getConversationHistory(userId: string, limit = 10): Promise<Message[]> {
  const { data, error } = await supabase
    .from('acharya_conversations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching conversation history:', error);
    return [];
  }

  return data.map(row => ({
    id: row.id,
    userId: row.user_id,
    message: row.user_message,
    response: JSON.parse(row.bot_response).message,
    intent: row.intent,
    timestamp: new Date(row.created_at),
    context: JSON.parse(row.bot_response)
  }));
}
```

### 7. Adding New Mantras/Remedies

```typescript
// File: src/lib/chatbot/SpiritualKnowledgeBase.ts (Lines 5-72)

export class SpiritualKnowledgeBase {
  private mantras = {
    peace: [
      "Om Shanti Shanti Shantih",
      "Om Namah Shivaya",
      "Om Mani Padme Hum",
      "Om Gam Ganapataye Namaha"
    ],
    prosperity: [
      "Om Shreem Mahalakshmiyei Namaha",
      "Om Gan Ganapataye Namaha",
      "Kuber Mantra: Om Yakshaya Kuberaya Vaishravanaya Dhanadhanyadhipataye"
    ],
    // Add new category:
    healing: [
      "Your healing mantra here"
    ]
  };

  private remedies = {
    career: [
      {
        type: 'gemstone',
        description: 'Wear Yellow Sapphire (Pukhraj) for Jupiter\'s blessings',
        instructions: 'Wear on Thursday morning in gold ring on index finger',
        duration: 'Continuous wearing recommended'
      }
      // Add more remedies
    ]
  };
}
```

---

## Database Schema Quick Reference

### acharya_conversations Table

```sql
-- Location: docs/Database/DATABASE_REFERENCE_GUIDE.md (Lines 712-750)

CREATE TABLE acharya_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  conversation_id TEXT UNIQUE,

  -- Message storage
  messages JSONB DEFAULT '[]',

  -- Context tracking
  user_context JSONB,
  spiritual_context JSONB,

  -- Additional fields in actual DB
  user_message TEXT,
  bot_response JSONB,
  intent TEXT,
  confidence NUMERIC,
  acharya_response TEXT,
  context_used JSONB,
  confidence_score NUMERIC,

  -- Session management
  session_start TIMESTAMP WITH TIME ZONE,
  session_end TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Related Tables

```sql
-- User spiritual data
individual_spiritual_insights {
  user_id UUID,
  palmistry_analysis JSONB,
  astrological_data JSONB,
  numerological_analysis JSONB,
  handwriting_analysis JSONB,
  palmistry_completed BOOLEAN,
  astrology_completed BOOLEAN,
  numerology_completed BOOLEAN
}

-- User profiles
individual_user_profiles {
  user_id UUID,
  full_name TEXT,
  birth_date DATE,
  gender TEXT,
  preferences JSONB
}

-- Spiritual summaries
individual_spiritual_summaries {
  user_id UUID,
  total_insights INT,
  key_strengths JSONB,
  growth_areas JSONB
}

-- Partner matches
partner_compatibility_matches {
  user_id UUID,
  partner_id UUID,
  compatibility_score NUMERIC,
  match_date TIMESTAMP
}
```

---

## TypeScript Interfaces Quick Reference

### AcharyaResponse

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 11-20)

interface AcharyaResponse {
  message: string;                    // Main response text
  intent: string;                     // Detected intent type
  confidence: number;                 // 0.0 - 1.0
  suggestions?: string[];             // Quick action suggestions
  actions?: ChatbotAction[];          // Actionable buttons
  remedies?: Remedy[];                // Spiritual remedies
  blessings?: string;                 // Personalized blessing
  followUp?: string;                  // Follow-up question
}
```

### UserContext

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 36-53)

interface UserContext {
  userId: string;
  userEmail?: string;
  userName?: string;
  currentPage?: string;
  recentAnalysis?: any;
  spiritualProfile?: any;
  conversationHistory?: Message[];
  preferences?: UserPreferences;
}
```

### AcharyaContext (Advanced)

```typescript
// File: src/lib/chatbot/ContextAwareAcharya.ts (Lines 7-16)

interface AcharyaContext {
  user_id: string;
  profile: IndividualUserProfile | null;
  completed_analyses: string[];          // ['palmistry', 'astrology', ...]
  analysis_results: Record<string, any>;
  spiritual_summary: IndividualSpiritualSummary | null;
  partner_matches: any[];
  recent_questions: string[];
  session_context: Record<string, any>;
}
```

### Remedy

```typescript
// File: src/lib/chatbot/AcharyaChatbotEngine.ts (Lines 28-34)

interface Remedy {
  type: 'mantra' | 'gemstone' | 'ritual' | 'charity' | 'timing';
  description: string;
  instructions: string;
  duration?: string;
  materials?: string[];
}
```

---

## Common Queries & Solutions

### Q: How do I add a new intent type?

```typescript
// 1. Add intent detection in AcharyaChatbotEngine.ts (analyzeIntent method)
if (lowerMessage.includes('new_keyword')) {
  return 'new_intent_type';
}

// 2. Add response handler in generatePersonalizedResponse
case 'new_intent_type':
  return await this.generateNewIntentResponse(entities, context);

// 3. Create response method
private async generateNewIntentResponse(
  entities: any,
  context: UserContext
): Promise<AcharyaResponse> {
  return {
    message: "Your custom response here",
    intent: 'new_intent_type',
    confidence: 0.9,
    suggestions: ["Suggestion 1", "Suggestion 2"]
  };
}
```

### Q: How do I customize the welcome message?

```typescript
// File: src/components/chatbot/AcharyaChatWidget.tsx (Lines 38-50)

useEffect(() => {
  if (isOpen && messages.length === 0) {
    const welcomeMessage: Message = {
      id: '1',
      type: 'acharya',
      content: `🙏 Your custom welcome message here, ${userName}!`,
      timestamp: new Date(),
      blessings: "Your custom blessing 🌟"
    };
    setMessages([welcomeMessage]);
  }
}, [isOpen]);
```

### Q: How do I access the chatbot from another component?

```typescript
// Import the engine
import { acharyaChatbotEngine } from '../../lib/chatbot/AcharyaChatbotEngine';

// Use it directly
const response = await acharyaChatbotEngine.processUserMessage(
  "What does my palmistry say?",
  {
    userId: currentUser.id,
    userEmail: currentUser.email,
    userName: currentUser.name
  }
);

console.log(response.message);
```

### Q: How do I clear the conversation cache?

```typescript
// Import context manager
import { contextAwareAcharya } from '../../lib/chatbot/ContextAwareAcharya';

// Clear specific user
contextAwareAcharya.clearUserCache(userId);

// Clear all
contextAwareAcharya.clearAllCaches();
```

---

## Performance Tips

### 1. Context Caching
- Context is cached for 5 minutes per user
- Reduces database queries by ~80%
- Automatically expires stale data

### 2. Parallel Data Fetching
```typescript
// Good: Parallel fetching (fast)
const [profile, analyses, matches] = await Promise.all([
  getProfile(),
  getAnalyses(),
  getMatches()
]);

// Bad: Sequential fetching (slow)
const profile = await getProfile();
const analyses = await getAnalyses();
const matches = await getMatches();
```

### 3. Limit History Queries
```typescript
// Limit conversation history to recent messages
.limit(10)  // Only get last 10 messages
```

---

## Testing Checklist

- [ ] All 14 intent types return appropriate responses
- [ ] Context building works with missing user data
- [ ] Personalization uses correct user name
- [ ] Analysis-specific responses show real data
- [ ] Quick actions are clickable and functional
- [ ] Typing indicator shows during processing
- [ ] Error handling displays fallback message
- [ ] Session persistence saves conversations
- [ ] Cache expires after 5 minutes
- [ ] Privacy controls prevent unauthorized access

---

## Troubleshooting

### Issue: "No response from Acharya"
**Check**:
1. User authentication status
2. Database connection
3. Console errors
4. Intent detection matching

### Issue: "Generic response instead of personalized"
**Check**:
1. User has completed analyses
2. Context building is fetching data
3. Intent is correctly detected
4. Spiritual profile exists in database

### Issue: "Conversation not saving"
**Check**:
1. `acharya_conversations` table exists
2. User has INSERT permission
3. JSONB fields are valid
4. No database constraint violations

---

## Quick Links

- **Main Analysis**: [AI_ACHARYA_SYSTEM_ANALYSIS.md](/Users/bharatsethi/projects/heartconnect/HeartConnect/docs/Testing/AI_ACHARYA_SYSTEM_ANALYSIS.md)
- **Database Schema**: [DATABASE_REFERENCE_GUIDE.md](/Users/bharatsethi/projects/heartconnect/HeartConnect/docs/Database/DATABASE_REFERENCE_GUIDE.md)
- **Test Reports**: `/tests/reports/ACHARYA_CHATBOT_ANALYSIS_REPORT.md`

---

**Last Updated**: October 3, 2025
**Maintained By**: Development Team
**Questions?** Check comprehensive analysis document first

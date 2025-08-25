# Anonymous Benchmarking System

A privacy-preserving peer comparison and predictive modeling system for HeartConnect that enables users to benchmark their relationship progress against similar couples while maintaining complete anonymity and data protection.

## Overview

The Anonymous Benchmarking System provides four core features:

1. **Anonymous Peer Comparison** - Compare progress against similar couples with complete privacy
2. **Predictive Outcome Modeling** - ML-powered relationship success predictions
3. **Privacy-Preserving Analytics** - Differential privacy and k-anonymity protection
4. **Motivation & Engagement** - Gamification with achievements and challenges

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  Privacy Protection Layer                    │
├─────────────────────────────────────────────────────────────┤
│ Differential Privacy │ K-Anonymity │ Statistical Noise     │
└─────────────────────────────────────────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────┐
│                    Core Components                          │
├─────────────────┬─────────────────┬─────────────────────────┤
│ Statistical     │ Predictive      │ Motivation Engine       │
│ Engine          │ Models          │                         │
├─────────────────┼─────────────────┼─────────────────────────┤
│ • Peer Finding  │ • Success Pred  │ • Achievements          │
│ • Similarity    │ • Risk Analysis │ • Challenges            │
│ • Benchmarking  │ • Interventions │ • Milestones            │
└─────────────────┴─────────────────┴─────────────────────────┘
                                │
┌─────────────────────────────────────────────────────────────┐
│                     Data Layer                              │
├─────────────────┬─────────────────┬─────────────────────────┤
│ User Metrics    │ Benchmark Cache │ Privacy Audit Log      │
│ Peer Groups     │ Predictions     │ Success Stories         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

## Privacy Protection

### Differential Privacy

The system implements ε-differential privacy with configurable privacy budgets:

```typescript
// Example privacy configuration
const privacyConfig = {
  epsilon: 1.0,        // Privacy budget (lower = more privacy)
  delta: 1e-5,         // Failure probability
  sensitivity: 1.0,    // Maximum change from single record
  mechanism: 'laplace' // Noise mechanism
};
```

**Privacy Mechanisms:**
- **Laplace Mechanism**: For numerical queries with L1 sensitivity
- **Gaussian Mechanism**: For queries requiring (ε,δ)-differential privacy
- **Exponential Mechanism**: For non-numerical outputs

### K-Anonymity

Ensures each anonymized record is indistinguishable from at least k-1 other records:

```typescript
// Minimum group size enforcement
const kAnonymity = new KAnonymity(5); // k = 5
const safeData = kAnonymity.enforceKAnonymity(rawData, ['age', 'location', 'type']);
```

### Data Anonymization

```typescript
// User ID anonymization
const anonymizedId = await PrivacyUtils.anonymizeUserId(userId);

// Temporal noise for timestamps
const noisyTimestamp = PrivacyUtils.addTemporalNoise(originalTime, 24);

// Geographical generalization
const generalLocation = PrivacyUtils.generalizeLocation(city, state);
```

## Core Features

### 1. Anonymous Peer Comparison

**Similarity Matching:**
```typescript
const similarUsers = await statisticalEngine.findSimilarUsers(
  targetUser,
  allUsers,
  {
    relationshipType: ['committed'],
    ageRange: { min: 25, max: 35 },
    goals: ['communication', 'trust'],
    similarityThreshold: 0.7
  },
  0.1 // Privacy budget
);
```

**Benchmark Generation:**
```typescript
const benchmarkGroup = await statisticalEngine.createBenchmarkGroup(
  similarUsers,
  "Young Professional Couples",
  filters,
  0.2 // Privacy budget
);
```

**Privacy-Protected Statistics:**
- Noisy averages and percentiles
- Confidence intervals with privacy protection
- Anonymous peer group composition

### 2. Predictive Outcome Modeling

**Success Prediction:**
```typescript
const prediction = await predictionModel.predictSuccess(
  userFeatures,
  'medium', // timeframe
  0.1 // privacy budget
);

// Returns:
// {
//   outcome: 'relationship_success',
//   probability: 0.78,
//   confidenceInterval: { lower: 0.65, upper: 0.85 },
//   timeframe: {
//     shortTerm: '1-3 months: 82% likelihood...',
//     mediumTerm: '6-12 months: 78% likelihood...',
//     longTerm: '1-2 years: 74% likelihood...'
//   },
//   contributingFactors: [...],
//   recommendations: [...]
// }
```

**Risk Factor Analysis:**
```typescript
const riskFactors = await predictionModel.analyzeRiskFactors(
  userFeatures,
  historicalData,
  0.1
);
```

**Intervention Recommendations:**
```typescript
const interventions = await predictionModel.generateInterventions(
  userFeatures,
  riskFactors,
  currentProbability,
  0.1
);
```

### 3. Motivation & Engagement System

**Achievements:**
```typescript
interface Achievement {
  id: string;
  title: string;
  type: 'milestone' | 'streak' | 'improvement' | 'peer_recognition';
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  points: number;
  progress: number;
  maxProgress: number;
}
```

**Challenges:**
```typescript
interface Challenge {
  id: string;
  title: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  difficulty: 'easy' | 'medium' | 'hard';
  timeframe: string;
  rewards: { points: number; badge?: string };
  requirements: string[];
}
```

**Gamification:**
- Point system with levels
- Streak tracking
- Badge collection
- Social recognition (anonymized)

## Database Schema

### Core Tables

```sql
-- Anonymous peer groups
CREATE TABLE anonymous_peer_groups (
  id UUID PRIMARY KEY,
  group_hash TEXT UNIQUE,
  name TEXT NOT NULL,
  criteria JSONB NOT NULL,
  member_count INTEGER NOT NULL,
  avg_metrics JSONB DEFAULT '{}',
  percentiles JSONB DEFAULT '{}',
  privacy_epsilon DECIMAL(5,3) DEFAULT 1.0,
  expires_at TIMESTAMPTZ NOT NULL
);

-- Benchmarking results
CREATE TABLE benchmarking_results (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  anonymized_user_id TEXT NOT NULL,
  peer_group_id UUID NOT NULL,
  ranking_overall INTEGER NOT NULL,
  ranking_by_metric JSONB DEFAULT '{}',
  strengths JSONB DEFAULT '[]',
  improvements JSONB DEFAULT '[]',
  privacy_metadata JSONB DEFAULT '{}'
);

-- Privacy audit log
CREATE TABLE privacy_audit_log (
  id UUID PRIMARY KEY,
  operation TEXT NOT NULL,
  epsilon_consumed DECIMAL(5,3) NOT NULL,
  anonymized_user_id TEXT,
  peer_group_size INTEGER,
  privacy_parameters JSONB DEFAULT '{}',
  timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

### Gamification Tables

```sql
-- User achievements
CREATE TABLE user_achievements (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_id TEXT NOT NULL,
  title TEXT NOT NULL,
  achievement_type TEXT NOT NULL,
  rarity TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  earned_at TIMESTAMPTZ
);

-- User gamification stats
CREATE TABLE user_gamification (
  user_id UUID PRIMARY KEY,
  total_points INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  points_to_next_level INTEGER DEFAULT 100,
  streak_days INTEGER DEFAULT 0,
  badges JSONB DEFAULT '[]'
);
```

## API Usage

### Initialize Benchmarking Service

```typescript
import { benchmarkingService } from './lib/benchmarking/benchmarking-service';

// Generate comprehensive benchmarking report
const report = await benchmarkingService.generateBenchmarkingReport(userId, {
  relationshipType: ['committed'],
  goals: ['communication']
});

console.log(report);
// {
//   comparison: ComparisonResult,
//   prediction: OutcomePrediction,
//   anonymizedId: string,
//   privacyMetadata: {
//     epsilon: 1.8,
//     peerGroupSize: 42,
//     confidenceLevel: 0.95
//   }
// }
```

### React Component Integration

```tsx
import BenchmarkingHub from './components/benchmarking/BenchmarkingHub';

function UserDashboard({ userId, coupleId }) {
  return (
    <div>
      <BenchmarkingHub userId={userId} coupleId={coupleId} />
    </div>
  );
}
```

### Privacy Budget Management

```typescript
// Check remaining privacy budget
const remainingBudget = benchmarkingService.getRemainingPrivacyBudget();

if (remainingBudget < 0.1) {
  console.warn('Privacy budget low - consider resetting or waiting');
}

// Reset budget (use cautiously)
benchmarkingService.resetPrivacyBudget();
```

## Configuration

### Privacy Settings

```typescript
const benchmarkingConfig = {
  privacyBudget: 2.0,           // Total epsilon budget
  minPeerGroupSize: 10,         // Minimum for k-anonymity
  maxPeerGroupSize: 100,        // Maximum group size
  similarityThreshold: 0.7,     // Similarity matching threshold
  enablePredictions: true,      // Enable ML predictions
  enableMotivation: true,       // Enable gamification
  cacheExpiryHours: 24         // Cache lifetime
};
```

### Environment Variables

```env
# Privacy configuration
BENCHMARKING_PRIVACY_BUDGET=2.0
BENCHMARKING_MIN_GROUP_SIZE=10
BENCHMARKING_CACHE_HOURS=24

# Feature toggles
ENABLE_BENCHMARKING_PREDICTIONS=true
ENABLE_BENCHMARKING_GAMIFICATION=true

# Security
BENCHMARKING_SALT=your_secure_salt_here
```

## Testing

### Privacy Protection Tests

```bash
# Run privacy protection tests
npm run test tests/benchmarking/privacy-tests.spec.ts

# Run benchmarking integration tests
npm run test tests/benchmarking/integration-tests.spec.ts

# Run performance tests
npm run test tests/benchmarking/performance-tests.spec.ts
```

### Privacy Audit

```typescript
// Verify privacy budget consumption
const auditQuery = `
  SELECT operation, SUM(epsilon_consumed) as total_epsilon
  FROM privacy_audit_log 
  WHERE timestamp > NOW() - INTERVAL '24 hours'
  GROUP BY operation;
`;

// Verify k-anonymity compliance
const kAnonymityQuery = `
  SELECT peer_group_size, COUNT(*) as operations
  FROM privacy_audit_log
  WHERE peer_group_size < 5
  GROUP BY peer_group_size;
`; // Should return no results
```

## Performance Considerations

### Caching Strategy

- **Benchmark Results**: Cached for 24 hours per user
- **Peer Groups**: Cached and reused across similar queries
- **Predictions**: Cached based on feature fingerprint

### Database Optimization

```sql
-- Indexes for performance
CREATE INDEX idx_benchmarking_cache_user_expires 
  ON benchmarking_cache(user_id, expires_at);

CREATE INDEX idx_peer_groups_hash_expires 
  ON anonymous_peer_groups(group_hash, expires_at);

-- Cleanup expired data
SELECT cleanup_expired_benchmarking_data();
```

### Privacy Budget Optimization

1. **Query Composition**: Batch related queries to minimize budget consumption
2. **Caching**: Reuse results within privacy budget constraints
3. **Preprocessing**: Pre-compute common statistics with noise
4. **Budget Allocation**: Reserve budget for high-priority features

## Compliance & Security

### Privacy Regulations

- **GDPR**: Anonymization removes personal data classification
- **CCPA**: No personal information is stored or processed in identifiable form
- **HIPAA**: Statistical aggregation with privacy protection

### Security Measures

1. **Access Control**: Row-level security on all tables
2. **Audit Logging**: All privacy operations logged
3. **Data Encryption**: All cached results encrypted
4. **Input Validation**: Sanitization of all user inputs

### Incident Response

```typescript
// Privacy breach detection
if (budgetManager.getRemainingBudget() < 0) {
  // Alert: Privacy budget exceeded
  await sendPrivacyAlert('BUDGET_EXCEEDED', userId);
  
  // Disable further queries
  throw new Error('Privacy budget exceeded - queries disabled');
}

// Audit trail verification
const auditResults = await verifyPrivacyAuditTrail();
if (!auditResults.isValid) {
  await sendPrivacyAlert('AUDIT_FAILURE', auditResults.details);
}
```

## Monitoring & Analytics

### Privacy Metrics

- Privacy budget consumption rates
- K-anonymity group size distribution  
- Query success/failure rates
- User engagement with benchmarking features

### Performance Metrics

- Query response times
- Cache hit rates
- Database query optimization
- Privacy computation overhead

### Dashboard Queries

```sql
-- Privacy budget usage
SELECT 
  DATE(timestamp) as date,
  AVG(epsilon_consumed) as avg_epsilon,
  COUNT(*) as query_count
FROM privacy_audit_log
WHERE timestamp > NOW() - INTERVAL '7 days'
GROUP BY DATE(timestamp);

-- Peer group effectiveness
SELECT 
  member_count,
  COUNT(*) as group_count,
  AVG(EXTRACT(EPOCH FROM (expires_at - created_at))/3600) as avg_lifetime_hours
FROM anonymous_peer_groups
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY member_count;
```

## Future Enhancements

1. **Advanced Privacy Mechanisms**
   - Local differential privacy
   - Secure multi-party computation
   - Homomorphic encryption

2. **Enhanced ML Models**
   - Federated learning
   - Privacy-preserving deep learning
   - Continual learning with privacy

3. **Extended Analytics**
   - Cross-platform benchmarking
   - Longitudinal trend analysis
   - Causal inference with privacy

4. **User Experience**
   - Real-time privacy budget visualization
   - Interactive privacy settings
   - Personalized privacy recommendations

## Support

For questions, issues, or privacy concerns:

- **Technical Support**: Contact the development team
- **Privacy Officer**: For privacy-related questions
- **Security Team**: For security concerns or incident reporting

Remember: **Privacy first, insights second**. When in doubt, err on the side of stronger privacy protection.

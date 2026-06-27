# HeartConnect Test Data Management Guide

## 🗄️ Test Data Management Overview

This comprehensive guide covers all aspects of test data management in the HeartConnect test suite, including data creation, lifecycle management, cleanup strategies, fixture management, and best practices for maintaining reliable and isolated test environments.

## 📋 Table of Contents

1. [Data Architecture](#-data-architecture)
2. [Test Data Factory](#-test-data-factory)
3. [Database Management](#-database-management)
4. [Fixture Management](#-fixture-management)
5. [Cleanup Strategies](#-cleanup-strategies)
6. [Mock Data Strategies](#-mock-data-strategies)
7. [Performance Optimization](#-performance-optimization)
8. [Best Practices](#-best-practices)

## 🏗️ Data Architecture

### 1. Test Data Categories

```typescript
export interface TestDataCategories {
  // Core user data
  users: {
    individuals: User[];
    coaches: Coach[];
    admins: Admin[];
  };
  
  // Relationship data
  couples: {
    active: Couple[];
    pending: Couple[];
    inactive: Couple[];
  };
  
  // Assessment data
  assessments: {
    responses: AssessmentResponse[];
    analyses: CompatibilityAnalysis[];
    results: CompatibilityResult[];
  };
  
  // Spiritual data
  spiritual: {
    palmistry: PalmistryData[];
    astrology: AstrologyData[];
    numerology: NumerologyData[];
    handwriting: HandwritingData[];
  };
  
  // Communication data
  messages: {
    anonymous: AnonymousMessage[];
    direct: DirectMessage[];
    system: SystemMessage[];
  };
  
  // System data
  system: {
    settings: SystemSetting[];
    configurations: Configuration[];
    audit_logs: AuditLog[];
  };
}
```

### 2. Data Isolation Strategy

```typescript
export class TestDataIsolation {
  private testSessionId: string;
  private isolatedData: Map<string, any> = new Map();
  
  constructor() {
    this.testSessionId = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  createIsolatedUser(overrides?: Partial<User>): User {
    return {
      id: this.generateIsolatedId('user'),
      email: `test_${this.testSessionId}_${faker.internet.email()}`,
      createdAt: faker.date.recent(),
      testSessionId: this.testSessionId,
      ...overrides
    };
  }
  
  private generateIsolatedId(type: string): string {
    return `${type}_${this.testSessionId}_${faker.datatype.uuid()}`;
  }
  
  async cleanup(): Promise<void> {
    // Remove all data with this session ID
    await this.cleanupBySessionId(this.testSessionId);
  }
}
```

## 🏭 Test Data Factory

### 1. Core Factory Implementation

```typescript
export class TestDataFactory {
  private static isolationManager = new TestDataIsolation();
  private static cache: Map<string, any> = new Map();
  
  // User creation methods
  static createUser(overrides?: Partial<User>): User {
    const baseUser = {
      id: faker.datatype.uuid(),
      email: faker.internet.email(),
      firstName: faker.name.firstName(),
      lastName: faker.name.lastName(),
      dateOfBirth: faker.date.past(30, new Date('2000-01-01')),
      phoneNumber: faker.phone.number(),
      createdAt: faker.date.recent(),
      updatedAt: faker.date.recent(),
      isActive: true,
      emailVerified: true,
      ...overrides
    };
    
    return this.isolationManager.createIsolatedUser(baseUser);
  }
  
  static createCoach(overrides?: Partial<Coach>): Coach {
    return {
      ...this.createUser(),
      role: 'coach',
      specializations: faker.helpers.arrayElements([
        'relationships', 'communication', 'conflict_resolution', 'intimacy'
      ], 2),
      experience: faker.datatype.number({ min: 1, max: 20 }),
      certification: faker.helpers.arrayElement([
        'licensed_therapist', 'certified_coach', 'marriage_counselor'
      ]),
      availability: this.generateAvailabilitySchedule(),
      ...overrides
    } as Coach;
  }
  
  static createCouple(overrides?: Partial<Couple>): Couple {
    const partner1 = this.createUser();
    const partner2 = this.createUser();
    
    return {
      id: faker.datatype.uuid(),
      partner1Id: partner1.id,
      partner2Id: partner2.id,
      pairCode: this.generatePairCode(),
      status: faker.helpers.arrayElement(['active', 'pending', 'inactive']),
      relationshipStartDate: faker.date.past(5),
      coach: faker.datatype.boolean() ? this.createCoach().id : null,
      createdAt: faker.date.recent(),
      updatedAt: faker.date.recent(),
      ...overrides
    };
  }
  
  // Assessment data creation
  static createAssessmentResponse(
    questionCount: number = 76,
    overrides?: Partial<AssessmentResponse>
  ): AssessmentResponse[] {
    return Array.from({ length: questionCount }, (_, index) => ({
      id: faker.datatype.uuid(),
      questionId: index + 1,
      userId: faker.datatype.uuid(),
      response: faker.datatype.number({ min: 1, max: 5 }),
      importance: faker.datatype.number({ min: 1, max: 5 }),
      timeSpent: faker.datatype.number({ min: 5, max: 180 }), // seconds
      createdAt: faker.date.recent(),
      ...overrides
    }));
  }
  
  static createCompatibilityAnalysis(overrides?: Partial<CompatibilityAnalysis>): CompatibilityAnalysis {
    return {
      id: faker.datatype.uuid(),
      coupleId: faker.datatype.uuid(),
      overallScore: faker.datatype.number({ min: 60, max: 95 }),
      dimensions: {
        emotional: faker.datatype.number({ min: 60, max: 100 }),
        intellectual: faker.datatype.number({ min: 60, max: 100 }),
        physical: faker.datatype.number({ min: 60, max: 100 }),
        spiritual: faker.datatype.number({ min: 60, max: 100 }),
        lifestyle: faker.datatype.number({ min: 60, max: 100 })
      },
      strengths: faker.helpers.arrayElements([
        'communication', 'shared_values', 'emotional_connection', 'trust'
      ], 2),
      growthAreas: faker.helpers.arrayElements([
        'conflict_resolution', 'intimacy', 'financial_planning', 'time_management'
      ], 2),
      recommendations: faker.lorem.sentences(3),
      createdAt: faker.date.recent(),
      ...overrides
    };
  }
  
  // Spiritual data creation
  static createPalmistryData(overrides?: Partial<PalmistryData>): PalmistryData {
    return {
      id: faker.datatype.uuid(),
      userId: faker.datatype.uuid(),
      leftPalmImageUrl: faker.internet.url(),
      rightPalmImageUrl: faker.internet.url(),
      dominantHand: faker.helpers.arrayElement(['left', 'right']),
      traits: faker.helpers.arrayElements([
        'creative', 'logical', 'intuitive', 'practical', 'empathetic', 'analytical'
      ], 3),
      compatibilityFactors: faker.helpers.arrayElements([
        'emotional_intelligence', 'communication_style', 'decision_making', 'life_approach'
      ], 2),
      confidenceScore: faker.datatype.float({ min: 0.7, max: 0.95, precision: 0.01 }),
      analysisNotes: faker.lorem.paragraph(),
      createdAt: faker.date.recent(),
      ...overrides
    };
  }
  
  static createAstrologyData(overrides?: Partial<AstrologyData>): AstrologyData {
    return {
      id: faker.datatype.uuid(),
      userId: faker.datatype.uuid(),
      birthDate: faker.date.past(30, new Date('2000-01-01')),
      birthTime: faker.date.recent().toISOString().slice(11, 16), // HH:MM format
      birthLocation: faker.address.city(),
      timeAccuracy: faker.helpers.arrayElement(['exact', 'approximate', 'unknown']),
      sunSign: faker.helpers.arrayElement([
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ]),
      moonSign: faker.helpers.arrayElement([
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ]),
      risingSign: faker.helpers.arrayElement([
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ]),
      planetaryPositions: this.generatePlanetaryPositions(),
      compatibilityInsights: faker.lorem.sentences(2),
      createdAt: faker.date.recent(),
      ...overrides
    };
  }
  
  // Utility methods
  private static generatePairCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
  
  private static generateAvailabilitySchedule(): Record<string, string[]> {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
    
    return days.reduce((schedule, day) => {
      schedule[day] = faker.helpers.arrayElements(timeSlots, 3);
      return schedule;
    }, {} as Record<string, string[]>);
  }
  
  private static generatePlanetaryPositions(): Record<string, any> {
    const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
    return planets.reduce((positions, planet) => {
      positions[planet] = {
        sign: faker.helpers.arrayElement([
          'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
          'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
        ]),
        degree: faker.datatype.number({ min: 0, max: 29 }),
        house: faker.datatype.number({ min: 1, max: 12 })
      };
      return positions;
    }, {} as Record<string, any>);
  }
  
  // Batch creation methods
  static createUserBatch(count: number, template?: Partial<User>): User[] {
    return Array.from({ length: count }, () => this.createUser(template));
  }
  
  static createCouplesBatch(count: number, template?: Partial<Couple>): Couple[] {
    return Array.from({ length: count }, () => this.createCouple(template));
  }
  
  // Cleanup method
  static async cleanup(): Promise<void> {
    await this.isolationManager.cleanup();
    this.cache.clear();
  }
}
```

### 2. Specialized Data Builders

```typescript
export class AssessmentDataBuilder {
  private responses: Partial<AssessmentResponse>[] = [];
  
  addResponse(questionId: number, response: number, importance: number): this {
    this.responses.push({ questionId, response, importance });
    return this;
  }
  
  addMultipleResponses(startId: number, count: number, responsePattern: number[]): this {
    for (let i = 0; i < count; i++) {
      this.responses.push({
        questionId: startId + i,
        response: responsePattern[i % responsePattern.length],
        importance: faker.datatype.number({ min: 1, max: 5 })
      });
    }
    return this;
  }
  
  withHighCompatibilityProfile(): this {
    // Add responses that indicate high compatibility
    const compatibilityResponses = [
      { questionId: 1, response: 5, importance: 5 }, // Communication
      { questionId: 2, response: 5, importance: 5 }, // Trust
      { questionId: 3, response: 4, importance: 4 }, // Shared interests
    ];
    
    this.responses.push(...compatibilityResponses);
    return this;
  }
  
  withConflictProfile(): this {
    // Add responses that indicate potential conflicts
    const conflictResponses = [
      { questionId: 15, response: 1, importance: 5 }, // Financial disagreement
      { questionId: 16, response: 2, importance: 4 }, // Different life goals
    ];
    
    this.responses.push(...conflictResponses);
    return this;
  }
  
  build(): AssessmentResponse[] {
    const baseResponses = TestDataFactory.createAssessmentResponse(76);
    
    // Override with custom responses
    this.responses.forEach(customResponse => {
      const index = baseResponses.findIndex(r => r.questionId === customResponse.questionId);
      if (index !== -1) {
        baseResponses[index] = { ...baseResponses[index], ...customResponse };
      }
    });
    
    return baseResponses;
  }
}
```

## 🗄️ Database Management

### 1. Test Database Manager

```typescript
export class TestDatabaseManager {
  private client: SupabaseClient;
  private testData: TestDataTracker;
  private cleanupTasks: (() => Promise<void>)[] = [];
  
  constructor() {
    this.client = createClient(
      process.env.VITE_SUPABASE_URL!,
      process.env.VITE_SUPABASE_ANON_KEY!
    );
    this.testData = new TestDataTracker();
  }
  
  async setupTestData(): Promise<void> {
    console.log('🔧 Setting up test database...');
    
    // Ensure clean state
    await this.verifyCleanState();
    
    // Create test data
    await this.createBaseTestData();
    
    console.log('✅ Test database setup complete');
  }
  
  async createTestUser(userData?: Partial<User>): Promise<User> {
    const user = TestDataFactory.createUser(userData);
    
    const { data, error } = await this.client
      .from('user_profiles')
      .insert(user)
      .select()
      .single();
      
    if (error) throw new Error(`Failed to create test user: ${error.message}`);
    
    // Track for cleanup
    this.testData.trackUser(data.id);
    
    return data;
  }
  
  async createTestCouple(coupleData?: Partial<Couple>): Promise<{ couple: Couple; partner1: User; partner2: User }> {
    const partner1 = await this.createTestUser({ role: 'individual' });
    const partner2 = await this.createTestUser({ role: 'individual' });
    
    const coupleInfo = TestDataFactory.createCouple({
      partner1Id: partner1.id,
      partner2Id: partner2.id,
      ...coupleData
    });
    
    const { data: couple, error } = await this.client
      .from('couples')
      .insert(coupleInfo)
      .select()
      .single();
      
    if (error) throw new Error(`Failed to create test couple: ${error.message}`);
    
    // Track for cleanup
    this.testData.trackCouple(couple.id);
    
    return { couple, partner1, partner2 };
  }
  
  async createTestAssessment(userId: string, responses?: AssessmentResponse[]): Promise<AssessmentResponse[]> {
    const assessmentResponses = responses || TestDataFactory.createAssessmentResponse();
    
    // Update responses with correct user ID
    const userResponses = assessmentResponses.map(response => ({
      ...response,
      userId
    }));
    
    const { data, error } = await this.client
      .from('assessment_responses')
      .insert(userResponses)
      .select();
      
    if (error) throw new Error(`Failed to create test assessment: ${error.message}`);
    
    // Track for cleanup
    this.testData.trackAssessmentResponses(data.map(r => r.id));
    
    return data;
  }
  
  async createTestSpiritualData(userId: string, type: 'palmistry' | 'astrology'): Promise<any> {
    let data: any;
    let tableName: string;
    
    if (type === 'palmistry') {
      data = TestDataFactory.createPalmistryData({ userId });
      tableName = 'palmistry_analyses';
    } else {
      data = TestDataFactory.createAstrologyData({ userId });
      tableName = 'astrology_analyses';
    }
    
    const { data: result, error } = await this.client
      .from(tableName)
      .insert(data)
      .select()
      .single();
      
    if (error) throw new Error(`Failed to create ${type} data: ${error.message}`);
    
    this.testData.trackSpiritualData(type, result.id);
    
    return result;
  }
  
  // Data retrieval methods
  async getUser(userId: string): Promise<User | null> {
    const { data } = await this.client
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
      
    return data;
  }
  
  async getCouple(coupleId: string): Promise<Couple | null> {
    const { data } = await this.client
      .from('couples')
      .select('*')
      .eq('id', coupleId)
      .single();
      
    return data;
  }
  
  // Cleanup methods
  async cleanupTestData(): Promise<void> {
    console.log('🧹 Cleaning up test data...');
    
    try {
      // Clean up in reverse dependency order
      await this.cleanupAssessmentData();
      await this.cleanupSpiritualData();
      await this.cleanupCouples();
      await this.cleanupUsers();
      
      // Execute custom cleanup tasks
      for (const task of this.cleanupTasks) {
        await task();
      }
      
      // Verify cleanup
      await this.verifyCleanup();
      
      console.log('✅ Test data cleanup complete');
    } catch (error) {
      console.error('❌ Cleanup failed:', error);
      throw error;
    }
  }
  
  private async cleanupUsers(): Promise<void> {
    const userIds = this.testData.getTrackedUsers();
    
    if (userIds.length > 0) {
      const { error } = await this.client
        .from('user_profiles')
        .delete()
        .in('id', userIds);
        
      if (error && !error.message.includes('No rows found')) {
        throw new Error(`Failed to cleanup users: ${error.message}`);
      }
      
      console.log(`🗑️ Cleaned up ${userIds.length} test users`);
    }
  }
  
  private async cleanupCouples(): Promise<void> {
    const coupleIds = this.testData.getTrackedCouples();
    
    if (coupleIds.length > 0) {
      const { error } = await this.client
        .from('couples')
        .delete()
        .in('id', coupleIds);
        
      if (error && !error.message.includes('No rows found')) {
        throw new Error(`Failed to cleanup couples: ${error.message}`);
      }
      
      console.log(`🗑️ Cleaned up ${coupleIds.length} test couples`);
    }
  }
  
  private async cleanupAssessmentData(): Promise<void> {
    const responseIds = this.testData.getTrackedAssessmentResponses();
    
    if (responseIds.length > 0) {
      const { error } = await this.client
        .from('assessment_responses')
        .delete()
        .in('id', responseIds);
        
      if (error && !error.message.includes('No rows found')) {
        throw new Error(`Failed to cleanup assessment responses: ${error.message}`);
      }
      
      console.log(`🗑️ Cleaned up ${responseIds.length} assessment responses`);
    }
  }
  
  private async cleanupSpiritualData(): Promise<void> {
    const spiritualData = this.testData.getTrackedSpiritualData();
    
    for (const [type, ids] of Object.entries(spiritualData)) {
      if (ids.length > 0) {
        const tableName = type === 'palmistry' ? 'palmistry_analyses' : 'astrology_analyses';
        
        const { error } = await this.client
          .from(tableName)
          .delete()
          .in('id', ids);
          
        if (error && !error.message.includes('No rows found')) {
          console.warn(`Warning: Failed to cleanup ${type} data: ${error.message}`);
        }
        
        console.log(`🗑️ Cleaned up ${ids.length} ${type} records`);
      }
    }
  }
  
  private async verifyCleanup(): Promise<void> {
    const userIds = this.testData.getTrackedUsers();
    const coupleIds = this.testData.getTrackedCouples();
    
    // Verify no tracked users remain
    if (userIds.length > 0) {
      const { data: remainingUsers } = await this.client
        .from('user_profiles')
        .select('id')
        .in('id', userIds);
        
      if (remainingUsers && remainingUsers.length > 0) {
        console.warn(`⚠️ Warning: ${remainingUsers.length} test users were not cleaned up`);
      }
    }
    
    // Verify no tracked couples remain
    if (coupleIds.length > 0) {
      const { data: remainingCouples } = await this.client
        .from('couples')
        .select('id')
        .in('id', coupleIds);
        
      if (remainingCouples && remainingCouples.length > 0) {
        console.warn(`⚠️ Warning: ${remainingCouples.length} test couples were not cleaned up`);
      }
    }
  }
  
  private async verifyCleanState(): Promise<void> {
    // Check for existing test data and warn if found
    const { data: testUsers } = await this.client
      .from('user_profiles')
      .select('id')
      .like('email', '%test_%');
      
    if (testUsers && testUsers.length > 0) {
      console.warn(`⚠️ Warning: Found ${testUsers.length} existing test users. Consider cleanup.`);
    }
  }
  
  // Utility methods
  addCleanupTask(task: () => Promise<void>): void {
    this.cleanupTasks.push(task);
  }
  
  async getUserCount(): Promise<number> {
    const { data } = await this.client
      .from('user_profiles')
      .select('id', { count: 'exact', head: true });
      
    return data?.length || 0;
  }
}
```

### 2. Test Data Tracker

```typescript
export class TestDataTracker {
  private trackedUsers: Set<string> = new Set();
  private trackedCouples: Set<string> = new Set();
  private trackedAssessmentResponses: Set<string> = new Set();
  private trackedSpiritualData: Map<string, Set<string>> = new Map([
    ['palmistry', new Set()],
    ['astrology', new Set()],
    ['numerology', new Set()],
    ['handwriting', new Set()]
  ]);
  
  trackUser(userId: string): void {
    this.trackedUsers.add(userId);
  }
  
  trackCouple(coupleId: string): void {
    this.trackedCouples.add(coupleId);
  }
  
  trackAssessmentResponses(responseIds: string[]): void {
    responseIds.forEach(id => this.trackedAssessmentResponses.add(id));
  }
  
  trackSpiritualData(type: string, dataId: string): void {
    const typeSet = this.trackedSpiritualData.get(type);
    if (typeSet) {
      typeSet.add(dataId);
    }
  }
  
  getTrackedUsers(): string[] {
    return Array.from(this.trackedUsers);
  }
  
  getTrackedCouples(): string[] {
    return Array.from(this.trackedCouples);
  }
  
  getTrackedAssessmentResponses(): string[] {
    return Array.from(this.trackedAssessmentResponses);
  }
  
  getTrackedSpiritualData(): Record<string, string[]> {
    const result: Record<string, string[]> = {};
    for (const [type, idSet] of this.trackedSpiritualData) {
      result[type] = Array.from(idSet);
    }
    return result;
  }
  
  clear(): void {
    this.trackedUsers.clear();
    this.trackedCouples.clear();
    this.trackedAssessmentResponses.clear();
    this.trackedSpiritualData.forEach(set => set.clear());
  }
}
```

## 📦 Fixture Management

### 1. Static Fixtures

```typescript
// tests/fixtures/users.json
{
  "standardUser": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@test.com",
    "dateOfBirth": "1990-01-01",
    "preferences": {
      "theme": "light",
      "notifications": true
    }
  },
  "coachUser": {
    "firstName": "Sarah",
    "lastName": "Wilson",
    "email": "sarah.wilson@coach.test",
    "role": "coach",
    "specializations": ["relationships", "communication"],
    "experience": 5
  }
}
```

```typescript
// tests/fixtures/assessment-responses.json
{
  "highCompatibility": [
    { "questionId": 1, "response": 5, "importance": 5 },
    { "questionId": 2, "response": 5, "importance": 4 },
    { "questionId": 3, "response": 4, "importance": 5 }
  ],
  "moderateCompatibility": [
    { "questionId": 1, "response": 3, "response": 4 },
    { "questionId": 2, "response": 4, "importance": 3 },
    { "questionId": 3, "response": 3, "importance": 4 }
  ]
}
```

### 2. Fixture Loader

```typescript
export class FixtureLoader {
  private static fixtureCache: Map<string, any> = new Map();
  
  static async loadFixture<T>(fixtureName: string): Promise<T> {
    if (this.fixtureCache.has(fixtureName)) {
      return this.fixtureCache.get(fixtureName);
    }
    
    try {
      const fixturePath = path.join(__dirname, '../fixtures', `${fixtureName}.json`);
      const fixtureContent = await fs.readFile(fixturePath, 'utf-8');
      const fixture = JSON.parse(fixtureContent);
      
      this.fixtureCache.set(fixtureName, fixture);
      return fixture;
    } catch (error) {
      throw new Error(`Failed to load fixture ${fixtureName}: ${error.message}`);
    }
  }
  
  static async loadUserFixture(userType: string): Promise<User> {
    const fixtures = await this.loadFixture<Record<string, Partial<User>>>('users');
    const userFixture = fixtures[userType];
    
    if (!userFixture) {
      throw new Error(`User fixture type '${userType}' not found`);
    }
    
    return TestDataFactory.createUser(userFixture);
  }
  
  static async loadAssessmentFixture(compatibilityLevel: string): Promise<AssessmentResponse[]> {
    const fixtures = await this.loadFixture<Record<string, Partial<AssessmentResponse>[]>>('assessment-responses');
    const responseFixture = fixtures[compatibilityLevel];
    
    if (!responseFixture) {
      throw new Error(`Assessment fixture '${compatibilityLevel}' not found`);
    }
    
    return responseFixture.map(response => ({
      ...TestDataFactory.createAssessmentResponse(1)[0],
      ...response
    }));
  }
}
```

## 🧹 Cleanup Strategies

### 1. Automatic Cleanup

```typescript
export class AutoCleanupManager {
  private cleanupHooks: Map<string, (() => Promise<void>)[]> = new Map();
  private globalCleanupTasks: (() => Promise<void>)[] = [];
  
  // Register cleanup for specific test
  registerTestCleanup(testName: string, cleanupFn: () => Promise<void>): void {
    const testHooks = this.cleanupHooks.get(testName) || [];
    testHooks.push(cleanupFn);
    this.cleanupHooks.set(testName, testHooks);
  }
  
  // Register global cleanup
  registerGlobalCleanup(cleanupFn: () => Promise<void>): void {
    this.globalCleanupTasks.push(cleanupFn);
  }
  
  // Execute cleanup for specific test
  async executeTestCleanup(testName: string): Promise<void> {
    const testHooks = this.cleanupHooks.get(testName) || [];
    
    for (const hook of testHooks) {
      try {
        await hook();
      } catch (error) {
        console.error(`Cleanup error for test ${testName}:`, error);
      }
    }
    
    this.cleanupHooks.delete(testName);
  }
  
  // Execute global cleanup
  async executeGlobalCleanup(): Promise<void> {
    for (const task of this.globalCleanupTasks) {
      try {
        await task();
      } catch (error) {
        console.error('Global cleanup error:', error);
      }
    }
    
    this.globalCleanupTasks = [];
  }
}

// Global instance for use across tests
export const autoCleanup = new AutoCleanupManager();
```

### 2. Cleanup Strategies Implementation

```typescript
export class CleanupStrategies {
  static async immediateCleanup(databaseManager: TestDatabaseManager): Promise<void> {
    // Clean up immediately after each test
    await databaseManager.cleanupTestData();
  }
  
  static async batchCleanup(databaseManagers: TestDatabaseManager[]): Promise<void> {
    // Clean up multiple managers in parallel
    await Promise.all(
      databaseManagers.map(manager => manager.cleanupTestData())
    );
  }
  
  static async deferredCleanup(
    databaseManager: TestDatabaseManager,
    delay: number = 1000
  ): Promise<void> {
    // Defer cleanup to avoid slowing down tests
    setTimeout(async () => {
      await databaseManager.cleanupTestData();
    }, delay);
  }
  
  static async transactionalCleanup(
    client: SupabaseClient,
    operations: (() => Promise<void>)[]
  ): Promise<void> {
    // Execute all operations in a transaction, rollback on error
    try {
      await client.rpc('begin_transaction');
      
      for (const operation of operations) {
        await operation();
      }
      
      await client.rpc('commit_transaction');
    } catch (error) {
      await client.rpc('rollback_transaction');
      throw error;
    }
  }
}
```

## 🎭 Mock Data Strategies

### 1. Service-Level Mocks

```typescript
export class MockDataServices {
  static createMockUserService(): jest.Mocked<UserService> {
    return {
      createUser: jest.fn().mockImplementation(async (userData: Partial<User>) => {
        return TestDataFactory.createUser(userData);
      }),
      
      getUserById: jest.fn().mockImplementation(async (id: string) => {
        return TestDataFactory.createUser({ id });
      }),
      
      updateUser: jest.fn().mockImplementation(async (id: string, updates: Partial<User>) => {
        return TestDataFactory.createUser({ id, ...updates });
      }),
      
      deleteUser: jest.fn().mockResolvedValue(true),
      
      searchUsers: jest.fn().mockImplementation(async (criteria: UserSearchCriteria) => {
        return Array.from({ length: 5 }, () => TestDataFactory.createUser());
      })
    };
  }
  
  static createMockAssessmentService(): jest.Mocked<AssessmentService> {
    return {
      submitResponse: jest.fn().mockImplementation(async (response: AssessmentResponse) => {
        return { ...response, id: faker.datatype.uuid(), createdAt: new Date() };
      }),
      
      calculateCompatibility: jest.fn().mockImplementation(async (user1Id: string, user2Id: string) => {
        return TestDataFactory.createCompatibilityAnalysis();
      }),
      
      getAssessmentResults: jest.fn().mockImplementation(async (userId: string) => {
        return TestDataFactory.createAssessmentResponse();
      })
    };
  }
  
  static createMockSpiritualAnalysisService(): jest.Mocked<SpiritualAnalysisService> {
    return {
      analyzePalmistry: jest.fn().mockImplementation(async (imageData: PalmistryImageData) => {
        return TestDataFactory.createPalmistryData();
      }),
      
      generateAstrologyChart: jest.fn().mockImplementation(async (birthData: AstrologyBirthData) => {
        return TestDataFactory.createAstrologyData();
      }),
      
      calculateNumerology: jest.fn().mockImplementation(async (personalData: NumerologyPersonalData) => {
        return {
          lifePathNumber: faker.datatype.number({ min: 1, max: 9 }),
          destinyNumber: faker.datatype.number({ min: 1, max: 9 }),
          soulUrgeNumber: faker.datatype.number({ min: 1, max: 9 }),
          personalityNumber: faker.datatype.number({ min: 1, max: 9 })
        };
      })
    };
  }
}
```

### 2. Data-Driven Mocks

```typescript
export class DataDrivenMocks {
  static createScenarioBasedMocks(scenario: TestScenario): Record<string, jest.Mock> {
    const mocks: Record<string, jest.Mock> = {};
    
    switch (scenario) {
      case 'high-compatibility':
        mocks.calculateCompatibility = jest.fn().mockResolvedValue({
          overallScore: 92,
          dimensions: {
            emotional: 95,
            intellectual: 88,
            physical: 90,
            spiritual: 94,
            lifestyle: 91
          }
        });
        break;
        
      case 'compatibility-challenges':
        mocks.calculateCompatibility = jest.fn().mockResolvedValue({
          overallScore: 68,
          dimensions: {
            emotional: 75,
            intellectual: 70,
            physical: 65,
            spiritual: 60,
            lifestyle: 72
          },
          challenges: ['communication-styles', 'financial-goals']
        });
        break;
        
      case 'new-relationship':
        mocks.getRelationshipHistory = jest.fn().mockResolvedValue([]);
        mocks.getCouplePreferences = jest.fn().mockResolvedValue({
          communicationFrequency: 'daily',
          privacyLevel: 'moderate'
        });
        break;
    }
    
    return mocks;
  }
  
  static createPerformanceOptimizedMocks(): Record<string, jest.Mock> {
    // Create mocks that return immediately for performance testing
    return {
      fastUserLookup: jest.fn().mockImplementation((id: string) => 
        Promise.resolve(TestDataFactory.createUser({ id }))
      ),
      
      batchDataCreation: jest.fn().mockImplementation((count: number) =>
        Promise.resolve(TestDataFactory.createUserBatch(count))
      ),
      
      cachedCompatibilityCalculation: jest.fn().mockImplementation(() =>
        Promise.resolve(TestDataFactory.createCompatibilityAnalysis())
      )
    };
  }
}
```

## ⚡ Performance Optimization

### 1. Data Creation Optimization

```typescript
export class OptimizedDataCreation {
  private static dataPool: Map<string, any[]> = new Map();
  private static poolSize = 100;
  
  static initializePools(): void {
    // Pre-create pools of common data types
    this.dataPool.set('users', this.createUserPool());
    this.dataPool.set('couples', this.createCouplePool());
    this.dataPool.set('assessments', this.createAssessmentPool());
  }
  
  static getUser(overrides?: Partial<User>): User {
    const userPool = this.dataPool.get('users') || [];
    
    if (userPool.length === 0) {
      return TestDataFactory.createUser(overrides);
    }
    
    const user = userPool.pop();
    return { ...user, ...overrides };
  }
  
  static getCouple(overrides?: Partial<Couple>): Couple {
    const couplePool = this.dataPool.get('couples') || [];
    
    if (couplePool.length === 0) {
      return TestDataFactory.createCouple(overrides);
    }
    
    const couple = couplePool.pop();
    return { ...couple, ...overrides };
  }
  
  private static createUserPool(): User[] {
    return Array.from({ length: this.poolSize }, () => 
      TestDataFactory.createUser()
    );
  }
  
  private static createCouplePool(): Couple[] {
    return Array.from({ length: this.poolSize }, () => 
      TestDataFactory.createCouple()
    );
  }
  
  private static createAssessmentPool(): AssessmentResponse[][] {
    return Array.from({ length: this.poolSize }, () => 
      TestDataFactory.createAssessmentResponse()
    );
  }
  
  static refillPools(): void {
    // Refill pools when they get low
    for (const [poolName, pool] of this.dataPool) {
      if (pool.length < 10) {
        switch (poolName) {
          case 'users':
            pool.push(...this.createUserPool());
            break;
          case 'couples':
            pool.push(...this.createCouplePool());
            break;
          case 'assessments':
            pool.push(...this.createAssessmentPool());
            break;
        }
      }
    }
  }
}
```

### 2. Database Connection Optimization

```typescript
export class DatabaseConnectionOptimization {
  private static connectionPool: SupabaseClient[] = [];
  private static maxConnections = 5;
  
  static initializePool(): void {
    for (let i = 0; i < this.maxConnections; i++) {
      this.connectionPool.push(
        createClient(
          process.env.VITE_SUPABASE_URL!,
          process.env.VITE_SUPABASE_ANON_KEY!
        )
      );
    }
  }
  
  static getConnection(): SupabaseClient {
    return this.connectionPool[Math.floor(Math.random() * this.connectionPool.length)];
  }
  
  static async executeWithConnection<T>(
    operation: (client: SupabaseClient) => Promise<T>
  ): Promise<T> {
    const client = this.getConnection();
    return await operation(client);
  }
  
  static closeAllConnections(): void {
    // Close all connections if needed
    this.connectionPool = [];
  }
}
```

## 📋 Best Practices

### 1. Data Isolation

```typescript
// ✅ Good: Isolated test data
describe('User Profile Tests', () => {
  let testUser: User;
  let databaseManager: TestDatabaseManager;
  
  beforeEach(async () => {
    databaseManager = new TestDatabaseManager();
    testUser = await databaseManager.createTestUser({
      email: `test-${Date.now()}@example.com`
    });
  });
  
  afterEach(async () => {
    await databaseManager.cleanupTestData();
  });
});

// ❌ Poor: Shared data between tests
describe('Bad User Profile Tests', () => {
  const sharedUser = { id: '123', email: 'shared@test.com' }; // Don't do this
  
  it('should update user profile', () => {
    // Modifies shared data, affects other tests
    sharedUser.firstName = 'Updated';
  });
});
```

### 2. Data Lifecycle Management

```typescript
// ✅ Good: Proper lifecycle management
export class TestLifecycleManager {
  private managers: TestDatabaseManager[] = [];
  
  async setupTest(): Promise<TestDatabaseManager> {
    const manager = new TestDatabaseManager();
    await manager.setupTestData();
    this.managers.push(manager);
    return manager;
  }
  
  async cleanupAll(): Promise<void> {
    await Promise.all(
      this.managers.map(manager => manager.cleanupTestData())
    );
    this.managers = [];
  }
}
```

### 3. Performance Considerations

```typescript
// ✅ Good: Performance optimized
describe('Performance-Optimized Tests', () => {
  // Use static data when possible
  const staticTestData = TestDataFactory.createUser();
  
  // Batch operations
  it('should handle multiple users efficiently', async () => {
    const users = TestDataFactory.createUserBatch(10);
    const results = await userService.createBatch(users);
    expect(results).toHaveLength(10);
  });
  
  // Use cached data
  let cachedCompatibilityData: CompatibilityAnalysis;
  beforeAll(() => {
    cachedCompatibilityData = TestDataFactory.createCompatibilityAnalysis();
  });
});
```

### 4. Error Handling

```typescript
// ✅ Good: Robust error handling
export class RobustDataManager extends TestDatabaseManager {
  async createTestUserSafely(userData?: Partial<User>): Promise<User> {
    const maxRetries = 3;
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.createTestUser(userData);
      } catch (error) {
        lastError = error as Error;
        console.warn(`Attempt ${attempt} failed:`, error.message);
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
    
    throw new Error(`Failed to create test user after ${maxRetries} attempts: ${lastError.message}`);
  }
}
```

---

**Test Data Management Guide Status**: ✅ **Complete and Production Ready**  
**Last Updated**: September 1, 2025  
**Version**: 1.0  
**Next Review**: November 1, 2025
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../src/types/database';
import { TestDataGenerator } from '../fixtures/test-data-generator';
import { CleanupManager } from '../utils/cleanup-manager';

export interface TestDatabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  testProjectId: string;
}

export class DatabaseSetup {
  private supabase: SupabaseClient<Database>;
  private adminClient: SupabaseClient<Database>;
  private testDataGenerator: TestDataGenerator;
  private cleanupManager: CleanupManager;
  
  constructor(config: TestDatabaseConfig) {
    // Regular client for standard operations
    this.supabase = createClient<Database>(config.url, config.anonKey);
    
    // Admin client for database operations that require service role
    this.adminClient = createClient<Database>(config.url, config.serviceRoleKey);
    
    this.testDataGenerator = new TestDataGenerator(this.supabase, this.adminClient);
    this.cleanupManager = new CleanupManager(this.adminClient);
  }

  /**
   * Initialize test database with clean state
   */
  async initializeTestDatabase(): Promise<void> {
    console.log('🚀 Initializing test database...');
    
    try {
      // Step 1: Clean existing test data
      await this.cleanupManager.performFullCleanup();
      
      // Step 2: Verify database connection
      await this.verifyDatabaseConnection();
      
      // Step 3: Setup test schema if needed
      await this.setupTestSchema();
      
      // Step 4: Create necessary test buckets for storage
      await this.setupTestStorageBuckets();
      
      console.log('✅ Test database initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize test database:', error);
      throw error;
    }
  }

  /**
   * Verify database connection and permissions
   */
  private async verifyDatabaseConnection(): Promise<void> {
    const { data, error } = await this.adminClient
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (error) {
      throw new Error(`Database connection failed: ${error.message}`);
    }
    
    console.log('✅ Database connection verified');
  }

  /**
   * Setup test-specific database schema if needed
   */
  private async setupTestSchema(): Promise<void> {
    // Check if we need to run any test-specific migrations
    const testMigrations = [
      // Add any test-specific table modifications here
    ];
    
    for (const migration of testMigrations) {
      try {
        const { error } = await this.adminClient.rpc('exec', { sql: migration });
        if (error) {
          console.warn(`Migration warning: ${error.message}`);
        }
      } catch (error) {
        console.warn(`Migration skipped: ${error}`);
      }
    }
  }

  /**
   * Setup storage buckets for testing
   */
  private async setupTestStorageBuckets(): Promise<void> {
    const testBuckets = [
      { name: 'test-profile-images', public: false },
      { name: 'test-spiritual-analysis', public: false },
      { name: 'test-marketplace-content', public: false },
      { name: 'test-community-uploads', public: false }
    ];

    for (const bucket of testBuckets) {
      try {
        const { error } = await this.adminClient.storage.createBucket(bucket.name, {
          public: bucket.public,
          allowedMimeTypes: ['image/*', 'application/pdf', 'text/*']
        });
        
        if (error && !error.message.includes('already exists')) {
          console.warn(`Failed to create test bucket ${bucket.name}: ${error.message}`);
        }
      } catch (error) {
        console.warn(`Bucket creation skipped for ${bucket.name}: ${error}`);
      }
    }
  }

  /**
   * Setup test data for specific test scenario
   */
  async setupTestScenario(scenarioName: string): Promise<any> {
    console.log(`📋 Setting up test scenario: ${scenarioName}`);
    
    try {
      const testData = await this.testDataGenerator.generateScenario(scenarioName);
      
      // Track generated data for cleanup
      await this.cleanupManager.trackGeneratedData(scenarioName, testData);
      
      console.log(`✅ Test scenario '${scenarioName}' setup complete`);
      return testData;
    } catch (error) {
      console.error(`❌ Failed to setup test scenario '${scenarioName}':`, error);
      throw error;
    }
  }

  /**
   * Cleanup test data for specific scenario
   */
  async cleanupTestScenario(scenarioName: string): Promise<void> {
    console.log(`🧹 Cleaning up test scenario: ${scenarioName}`);
    
    try {
      await this.cleanupManager.cleanupScenario(scenarioName);
      console.log(`✅ Test scenario '${scenarioName}' cleanup complete`);
    } catch (error) {
      console.error(`❌ Failed to cleanup test scenario '${scenarioName}':`, error);
      throw error;
    }
  }

  /**
   * Reset database to clean state
   */
  async resetDatabase(): Promise<void> {
    console.log('🔄 Resetting test database...');
    
    try {
      await this.cleanupManager.performFullCleanup();
      console.log('✅ Database reset complete');
    } catch (error) {
      console.error('❌ Database reset failed:', error);
      throw error;
    }
  }

  /**
   * Get database clients for tests
   */
  getClients() {
    return {
      supabase: this.supabase,
      adminClient: this.adminClient,
      testDataGenerator: this.testDataGenerator,
      cleanupManager: this.cleanupManager
    };
  }

  /**
   * Close database connections
   */
  async close(): Promise<void> {
    // Supabase client doesn't require explicit closing
    // but we can perform final cleanup
    await this.cleanupManager.performFullCleanup();
  }
}

// Global test database instance
let globalTestDatabase: DatabaseSetup | null = null;

/**
 * Get or create global test database instance
 */
export function getTestDatabase(): DatabaseSetup {
  if (!globalTestDatabase) {
    const config: TestDatabaseConfig = {
      url: process.env.TEST_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
      anonKey: process.env.TEST_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
      serviceRoleKey: process.env.TEST_SUPABASE_SERVICE_ROLE_KEY || '',
      testProjectId: process.env.TEST_SUPABASE_PROJECT_ID || 'test'
    };

    if (!config.url || !config.anonKey || !config.serviceRoleKey) {
      throw new Error('Missing required test database environment variables');
    }

    globalTestDatabase = new DatabaseSetup(config);
  }

  return globalTestDatabase;
}

/**
 * Initialize global test database
 */
export async function initializeGlobalTestDatabase(): Promise<DatabaseSetup> {
  const testDb = getTestDatabase();
  await testDb.initializeTestDatabase();
  return testDb;
}

/**
 * Cleanup global test database
 */
export async function cleanupGlobalTestDatabase(): Promise<void> {
  if (globalTestDatabase) {
    await globalTestDatabase.close();
    globalTestDatabase = null;
  }
}
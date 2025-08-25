import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../src/types/database';

export interface CleanupTracker {
  scenarioId: string;
  createdAt: string;
  tables: {
    [tableName: string]: string[]; // table name -> array of IDs
  };
  storageFiles: {
    [bucketName: string]: string[]; // bucket name -> array of file paths
  };
  authUsers: string[]; // array of auth user IDs
}

export class CleanupManager {
  private cleanupTrackers: Map<string, CleanupTracker> = new Map();
  
  constructor(private adminClient: SupabaseClient<Database>) {}

  /**
   * Track generated data for later cleanup
   */
  async trackGeneratedData(scenarioId: string, data: any): Promise<void> {
    const tracker: CleanupTracker = {
      scenarioId,
      createdAt: new Date().toISOString(),
      tables: {},
      storageFiles: {},
      authUsers: []
    };

    // Track users (auth + profiles)
    if (data.users && Array.isArray(data.users)) {
      tracker.authUsers = data.users.map((u: any) => u.id);
      tracker.tables.profiles = data.users.map((u: any) => u.id);
    }

    // Track relationships
    if (data.relationships && Array.isArray(data.relationships)) {
      tracker.tables.user_relationship_history = data.relationships.map((r: any) => r.id);
    }

    // Track matches and pair codes
    if (data.matches && Array.isArray(data.matches)) {
      tracker.tables.compatibility_results = data.matches.map((m: any) => m.id);
    }
    if (data.pairCodes && Array.isArray(data.pairCodes)) {
      tracker.tables.pair_codes = data.pairCodes.map((p: any) => p.id);
    }

    // Track communities and posts
    if (data.communities && Array.isArray(data.communities)) {
      tracker.tables.community_groups = data.communities.map((c: any) => c.id);
    }
    if (data.posts && Array.isArray(data.posts)) {
      tracker.tables.community_posts = data.posts.map((p: any) => p.id);
    }

    // Track marketplace
    if (data.marketplace && Array.isArray(data.marketplace)) {
      tracker.tables.marketplace_resources = data.marketplace.map((m: any) => m.id);
    }

    // Track coaching data
    if (data.assignments && Array.isArray(data.assignments)) {
      tracker.tables.coach_assignments = data.assignments.map((a: any) => a.id);
    }
    if (data.sessions && Array.isArray(data.sessions)) {
      tracker.tables.coaching_sessions = data.sessions.map((s: any) => s.id);
    }

    // Store tracker
    this.cleanupTrackers.set(scenarioId, tracker);

    // Also persist to a tracking table for cross-session cleanup
    await this.persistCleanupTracker(tracker);
  }

  /**
   * Persist cleanup tracker to database for cross-session cleanup
   */
  private async persistCleanupTracker(tracker: CleanupTracker): Promise<void> {
    try {
      await this.adminClient
        .from('test_cleanup_trackers')
        .insert([{
          scenario_id: tracker.scenarioId,
          created_at: tracker.createdAt,
          tracking_data: tracker
        }]);
    } catch (error) {
      // If tracking table doesn't exist, we'll handle cleanup manually
      console.warn('Failed to persist cleanup tracker:', error);
    }
  }

  /**
   * Cleanup data for a specific scenario
   */
  async cleanupScenario(scenarioId: string): Promise<void> {
    const tracker = this.cleanupTrackers.get(scenarioId);
    
    if (!tracker) {
      // Try to load from database
      await this.loadCleanupTracker(scenarioId);
      const loadedTracker = this.cleanupTrackers.get(scenarioId);
      if (!loadedTracker) {
        console.warn(`No cleanup tracker found for scenario: ${scenarioId}`);
        return;
      }
      await this.executeCleanup(loadedTracker);
    } else {
      await this.executeCleanup(tracker);
    }

    // Remove tracker after cleanup
    this.cleanupTrackers.delete(scenarioId);
    await this.removeCleanupTracker(scenarioId);
  }

  /**
   * Load cleanup tracker from database
   */
  private async loadCleanupTracker(scenarioId: string): Promise<void> {
    try {
      const { data, error } = await this.adminClient
        .from('test_cleanup_trackers')
        .select('tracking_data')
        .eq('scenario_id', scenarioId)
        .single();

      if (!error && data) {
        this.cleanupTrackers.set(scenarioId, data.tracking_data);
      }
    } catch (error) {
      console.warn(`Failed to load cleanup tracker for ${scenarioId}:`, error);
    }
  }

  /**
   * Execute cleanup for a tracker
   */
  private async executeCleanup(tracker: CleanupTracker): Promise<void> {
    console.log(`🧹 Executing cleanup for scenario: ${tracker.scenarioId}`);

    const cleanupErrors: string[] = [];

    // 1. Cleanup storage files first
    for (const [bucketName, filePaths] of Object.entries(tracker.storageFiles)) {
      try {
        await this.cleanupStorageFiles(bucketName, filePaths);
      } catch (error) {
        cleanupErrors.push(`Storage cleanup failed for ${bucketName}: ${error}`);
      }
    }

    // 2. Cleanup database tables in dependency order
    const tableCleanupOrder = [
      'coaching_sessions',
      'coach_assignments',
      'community_posts',
      'community_groups',
      'marketplace_resources',
      'compatibility_results',
      'pair_codes',
      'user_relationship_history',
      'individual_profiles',
      'profiles'
    ];

    for (const tableName of tableCleanupOrder) {
      if (tracker.tables[tableName]) {
        try {
          await this.cleanupTableRecords(tableName, tracker.tables[tableName]);
        } catch (error) {
          cleanupErrors.push(`Table cleanup failed for ${tableName}: ${error}`);
        }
      }
    }

    // 3. Cleanup auth users last
    for (const userId of tracker.authUsers) {
      try {
        await this.adminClient.auth.admin.deleteUser(userId);
      } catch (error) {
        cleanupErrors.push(`Auth user cleanup failed for ${userId}: ${error}`);
      }
    }

    if (cleanupErrors.length > 0) {
      console.warn('Cleanup completed with errors:', cleanupErrors);
    } else {
      console.log(`✅ Cleanup completed successfully for scenario: ${tracker.scenarioId}`);
    }
  }

  /**
   * Cleanup storage files
   */
  private async cleanupStorageFiles(bucketName: string, filePaths: string[]): Promise<void> {
    if (filePaths.length === 0) return;

    const { error } = await this.adminClient.storage
      .from(bucketName)
      .remove(filePaths);

    if (error) {
      throw new Error(`Failed to remove files from ${bucketName}: ${error.message}`);
    }
  }

  /**
   * Cleanup table records
   */
  private async cleanupTableRecords(tableName: string, ids: string[]): Promise<void> {
    if (ids.length === 0) return;

    const { error } = await this.adminClient
      .from(tableName as any)
      .delete()
      .in('id', ids);

    if (error) {
      throw new Error(`Failed to cleanup ${tableName}: ${error.message}`);
    }
  }

  /**
   * Remove cleanup tracker from database
   */
  private async removeCleanupTracker(scenarioId: string): Promise<void> {
    try {
      await this.adminClient
        .from('test_cleanup_trackers')
        .delete()
        .eq('scenario_id', scenarioId);
    } catch (error) {
      console.warn(`Failed to remove cleanup tracker for ${scenarioId}:`, error);
    }
  }

  /**
   * Perform full cleanup of all test data
   */
  async performFullCleanup(): Promise<void> {
    console.log('🧹 Performing full test database cleanup...');

    const cleanupErrors: string[] = [];

    // 1. Cleanup all tracked scenarios first
    const trackedScenarios = Array.from(this.cleanupTrackers.keys());
    for (const scenarioId of trackedScenarios) {
      try {
        await this.cleanupScenario(scenarioId);
      } catch (error) {
        cleanupErrors.push(`Scenario cleanup failed for ${scenarioId}: ${error}`);
      }
    }

    // 2. Load and cleanup any persisted trackers
    try {
      const { data: persistedTrackers, error } = await this.adminClient
        .from('test_cleanup_trackers')
        .select('*');

      if (!error && persistedTrackers) {
        for (const record of persistedTrackers) {
          try {
            await this.executeCleanup(record.tracking_data);
            await this.removeCleanupTracker(record.scenario_id);
          } catch (error) {
            cleanupErrors.push(`Persisted cleanup failed for ${record.scenario_id}: ${error}`);
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load persisted cleanup trackers:', error);
    }

    // 3. Aggressive cleanup - remove any remaining test data
    await this.performAggressiveCleanup();

    // 4. Cleanup test storage buckets
    await this.cleanupTestStorageBuckets();

    if (cleanupErrors.length > 0) {
      console.warn('Full cleanup completed with errors:', cleanupErrors);
    } else {
      console.log('✅ Full cleanup completed successfully');
    }
  }

  /**
   * Aggressive cleanup for any remaining test data
   */
  private async performAggressiveCleanup(): Promise<void> {
    const testTables = [
      'coaching_sessions',
      'coach_assignments',
      'community_posts',
      'community_groups',
      'marketplace_resources',
      'compatibility_results',
      'pair_codes',
      'user_relationship_history',
      'individual_profiles'
    ];

    for (const tableName of testTables) {
      try {
        // Delete all records created in the last 24 hours (assuming test data)
        const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        
        const { error } = await this.adminClient
          .from(tableName as any)
          .delete()
          .gte('created_at', cutoffTime);

        if (error) {
          console.warn(`Aggressive cleanup warning for ${tableName}: ${error.message}`);
        }
      } catch (error) {
        console.warn(`Aggressive cleanup error for ${tableName}:`, error);
      }
    }

    // Cleanup test profiles and auth users
    try {
      const { data: testProfiles, error } = await this.adminClient
        .from('profiles')
        .select('id, email')
        .or('email.like.%test%,email.like.%faker%,email.like.%example%');

      if (!error && testProfiles) {
        for (const profile of testProfiles) {
          try {
            await this.adminClient.auth.admin.deleteUser(profile.id);
          } catch (error) {
            console.warn(`Failed to delete test user ${profile.email}:`, error);
          }
        }
      }
    } catch (error) {
      console.warn('Test profile cleanup error:', error);
    }
  }

  /**
   * Cleanup test storage buckets
   */
  private async cleanupTestStorageBuckets(): Promise<void> {
    const testBuckets = [
      'test-profile-images',
      'test-spiritual-analysis',
      'test-marketplace-content',
      'test-community-uploads'
    ];

    for (const bucketName of testBuckets) {
      try {
        // List all files in bucket
        const { data: files, error: listError } = await this.adminClient.storage
          .from(bucketName)
          .list();

        if (!listError && files && files.length > 0) {
          const filePaths = files.map(file => file.name);
          
          const { error: removeError } = await this.adminClient.storage
            .from(bucketName)
            .remove(filePaths);

          if (removeError) {
            console.warn(`Failed to cleanup bucket ${bucketName}: ${removeError.message}`);
          }
        }
      } catch (error) {
        console.warn(`Bucket cleanup error for ${bucketName}:`, error);
      }
    }
  }

  /**
   * Verify cleanup was successful
   */
  async verifyCleanup(scenarioId?: string): Promise<boolean> {
    if (scenarioId) {
      return this.verifyScenarioCleanup(scenarioId);
    }
    
    return this.verifyFullCleanup();
  }

  /**
   * Verify scenario cleanup
   */
  private async verifyScenarioCleanup(scenarioId: string): Promise<boolean> {
    const tracker = this.cleanupTrackers.get(scenarioId);
    if (!tracker) return true; // No tracker means nothing to verify
    
    // Check if any tracked data still exists
    for (const [tableName, ids] of Object.entries(tracker.tables)) {
      if (ids.length === 0) continue;
      
      try {
        const { data, error } = await this.adminClient
          .from(tableName as any)
          .select('id')
          .in('id', ids)
          .limit(1);
        
        if (!error && data && data.length > 0) {
          console.warn(`Cleanup verification failed: found remaining data in ${tableName}`);
          return false;
        }
      } catch (error) {
        console.warn(`Cleanup verification error for ${tableName}:`, error);
      }
    }
    
    return true;
  }

  /**
   * Verify full cleanup
   */
  private async verifyFullCleanup(): Promise<boolean> {
    // Check if any cleanup trackers remain
    try {
      const { data, error } = await this.adminClient
        .from('test_cleanup_trackers')
        .select('count')
        .limit(1);
      
      if (!error && data && data.length > 0) {
        console.warn('Cleanup verification failed: found remaining cleanup trackers');
        return false;
      }
    } catch (error) {
      // Tracking table might not exist, which is fine
    }
    
    return true;
  }

  /**
   * Get cleanup statistics
   */
  async getCleanupStats(): Promise<any> {
    const stats = {
      activeScenarios: this.cleanupTrackers.size,
      scenarios: Array.from(this.cleanupTrackers.keys()),
      trackedTables: new Set<string>(),
      trackedFiles: 0,
      trackedUsers: 0
    };

    for (const tracker of this.cleanupTrackers.values()) {
      Object.keys(tracker.tables).forEach(table => stats.trackedTables.add(table));
      stats.trackedFiles += Object.values(tracker.storageFiles).reduce((sum, files) => sum + files.length, 0);
      stats.trackedUsers += tracker.authUsers.length;
    }

    return {
      ...stats,
      trackedTables: Array.from(stats.trackedTables)
    };
  }
}
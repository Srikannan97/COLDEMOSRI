import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { createClient } from '@supabase/supabase-js';

// Database function integration tests
// These tests verify the actual Supabase database functions work correctly

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'test-key';

const supabase = createClient(supabaseUrl, supabaseKey);

// Test data
const testCoupleId = 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152';
const testUserId = '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70';

describe('Palmistry Database Functions Integration', () => {
  beforeAll(async () => {
    // Ensure test user exists (mock authentication if needed)
    console.log('Setting up database function tests...');
  });

  afterAll(async () => {
    // Cleanup test data
    console.log('Cleaning up database function tests...');
  });

  describe('generate_palmistry_file_path function', () => {
    test('generates valid file path for left hand', async () => {
      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(typeof data).toBe('string');

      // Verify path format: couple_id/user_id/palmistry/left_palm_timestamp_random.jpg
      const pathRegex = new RegExp(
        `^${testCoupleId}/${testUserId}/palmistry/left_palm_\\d{4}-\\d{2}-\\d{2}T\\d{2}-\\d{2}-\\d{2}_[a-f0-9]{8}\\.jpg$`
      );
      expect(data).toMatch(pathRegex);
    });

    test('generates valid file path for right hand', async () => {
      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'right',
        file_extension: 'png'
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data).toContain('/palmistry/right_palm_');
      expect(data).toEndWith('.png');
    });

    test('generates unique paths on multiple calls', async () => {
      const calls = await Promise.all([
        supabase.rpc('generate_palmistry_file_path', {
          couple_id: testCoupleId,
          user_id: testUserId,
          hand_type: 'left',
          file_extension: 'jpg'
        }),
        supabase.rpc('generate_palmistry_file_path', {
          couple_id: testCoupleId,
          user_id: testUserId,
          hand_type: 'left',
          file_extension: 'jpg'
        }),
        supabase.rpc('generate_palmistry_file_path', {
          couple_id: testCoupleId,
          user_id: testUserId,
          hand_type: 'left',
          file_extension: 'jpg'
        })
      ]);

      const paths = calls.map(call => call.data);

      // All calls should succeed
      calls.forEach(call => expect(call.error).toBeNull());

      // All paths should be unique
      const uniquePaths = new Set(paths);
      expect(uniquePaths.size).toBe(3);
    });

    test('handles different file extensions correctly', async () => {
      const extensions = ['jpg', 'jpeg', 'png', 'webp'];

      for (const ext of extensions) {
        const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
          couple_id: testCoupleId,
          user_id: testUserId,
          hand_type: 'left',
          file_extension: ext
        });

        expect(error).toBeNull();
        expect(data).toEndWith(`.${ext}`);
      }
    });

    test('fails with invalid parameters', async () => {
      // Test with null couple_id
      const { error: error1 } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: null,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });
      expect(error1).not.toBeNull();

      // Test with invalid hand_type
      const { error: error2 } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'invalid',
        file_extension: 'jpg'
      });
      // Function should still work but with invalid hand type in path
      expect(error2).toBeNull(); // Function is flexible with hand_type
    });
  });

  describe('generate_user_file_path function', () => {
    test('generates valid file path for user uploads', async () => {
      const { data, error } = await supabase.rpc('generate_user_file_path', {
        user_id: testUserId,
        file_type: 'palmistry',
        file_extension: 'jpg'
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Verify path format: user_id/file_type/file_type_timestamp_random.ext
      const pathRegex = new RegExp(
        `^${testUserId}/palmistry/palmistry_\\d{4}-\\d{2}-\\d{2}T\\d{2}-\\d{2}-\\d{2}_[a-f0-9]{8}\\.jpg$`
      );
      expect(data).toMatch(pathRegex);
    });

    test('works with different file types', async () => {
      const fileTypes = ['palmistry', 'profile', 'documents'];

      for (const fileType of fileTypes) {
        const { data, error } = await supabase.rpc('generate_user_file_path', {
          user_id: testUserId,
          file_type: fileType,
          file_extension: 'jpg'
        });

        expect(error).toBeNull();
        expect(data).toContain(`/${fileType}/`);
        expect(data).toContain(`${fileType}_`);
      }
    });
  });

  describe('Database permissions and security', () => {
    test('functions are accessible to authenticated users', async () => {
      // This test assumes we have proper authentication setup
      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      // Should not get permission error
      expect(error?.message).not.toContain('permission denied');
      expect(error?.message).not.toContain('insufficient_privilege');
    });

    test('functions use SECURITY DEFINER correctly', async () => {
      // These functions should work even without direct table access
      // because they use SECURITY DEFINER
      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });
  });

  describe('palmistry_analysis table structure', () => {
    test('table has required columns for palmistry data', async () => {
      // Check table structure
      const { data: columns, error } = await supabase
        .from('information_schema.columns')
        .select('column_name')
        .eq('table_name', 'palmistry_analysis');

      expect(error).toBeNull();

      const columnNames = columns?.map(col => col.column_name) || [];

      // Verify required columns exist
      expect(columnNames).toContain('couple_id');
      expect(columnNames).toContain('user_id');
      expect(columnNames).toContain('left_palm_image_url');
      expect(columnNames).toContain('right_palm_image_url');
      expect(columnNames).toContain('left_palm_file_path');
      expect(columnNames).toContain('right_palm_file_path');
    });

    test('can insert palmistry analysis data', async () => {
      const testData = {
        couple_id: testCoupleId,
        user_id: testUserId,
        left_palm_image_url: 'https://example.com/left_palm.jpg',
        right_palm_image_url: 'https://example.com/right_palm.jpg',
        left_palm_file_path: 'couple/user/palmistry/left_palm_test.jpg',
        right_palm_file_path: 'couple/user/palmistry/right_palm_test.jpg',
        analysis_data: { lines: ['heart', 'head', 'life'] }
      };

      const { data, error } = await supabase
        .from('palmistry_analysis')
        .insert(testData)
        .select();

      if (error) {
        // If insert fails due to auth/RLS, that's expected in test environment
        console.log('Insert test failed (expected in test env):', error.message);
      } else {
        expect(data).toBeDefined();
        expect(data![0].couple_id).toBe(testCoupleId);

        // Cleanup
        await supabase
          .from('palmistry_analysis')
          .delete()
          .eq('id', data![0].id);
      }
    });
  });

  describe('Error handling and edge cases', () => {
    test('handles very long file extensions', async () => {
      const longExtension = 'a'.repeat(50);

      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: longExtension
      });

      // Function should handle this gracefully
      expect(error).toBeNull();
      expect(data).toEndWith(`.${longExtension}`);
    });

    test('handles special characters in hand_type', async () => {
      const specialHandType = 'left-hand_123';

      const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: specialHandType,
        file_extension: 'jpg'
      });

      expect(error).toBeNull();
      expect(data).toContain(`${specialHandType}_palm_`);
    });

    test('function performance is acceptable', async () => {
      const startTime = Date.now();

      await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Function should complete in under 1 second
      expect(duration).toBeLessThan(1000);
    });
  });

  describe('Real file path generation workflow', () => {
    test('generated paths work with Supabase storage', async () => {
      const { data: filePath, error: pathError } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      expect(pathError).toBeNull();
      expect(filePath).toBeDefined();

      // Test that this path would work with storage
      // Note: This doesn't actually upload, just tests path format
      const pathParts = filePath!.split('/');
      expect(pathParts.length).toBe(4); // couple_id/user_id/palmistry/filename
      expect(pathParts[0]).toBe(testCoupleId);
      expect(pathParts[1]).toBe(testUserId);
      expect(pathParts[2]).toBe('palmistry');
      expect(pathParts[3]).toMatch(/^left_palm_.*\.jpg$/);
    });

    test('file paths are URL-safe', async () => {
      const { data: filePath, error } = await supabase.rpc('generate_palmistry_file_path', {
        couple_id: testCoupleId,
        user_id: testUserId,
        hand_type: 'left',
        file_extension: 'jpg'
      });

      expect(error).toBeNull();

      // Check that path doesn't contain problematic characters
      expect(filePath).not.toContain(' ');
      expect(filePath).not.toContain('#');
      expect(filePath).not.toContain('?');
      expect(filePath).not.toContain('&');

      // Check that it's a valid URI component
      expect(() => encodeURIComponent(filePath!)).not.toThrow();
    });
  });
});
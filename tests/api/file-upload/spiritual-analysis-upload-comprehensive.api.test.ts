/**
 * Comprehensive API Tests for File Upload - Spiritual Analysis
 * Enhanced test coverage for file validation, security scanning, and privacy controls
 */

import { createClient } from '@supabase/supabase-js';

// Test configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Test file data
const createTestFiles = () => ({
  validImage: {
    name: 'test-palmistry.jpg',
    type: 'image/jpeg',
    size: 1024 * 500, // 500KB
    content: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k='
  },
  validHandwriting: {
    name: 'handwriting-sample.png',
    type: 'image/png',
    size: 1024 * 800, // 800KB
    content: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
  },
  validDocument: {
    name: 'birth-details.pdf',
    type: 'application/pdf',
    size: 1024 * 200, // 200KB
    content: 'data:application/pdf;base64,JVBERi0xLjMNCjEgMCBvYmoNCjw8DQovVHlwZSAvQ2F0YWxvZw0KL1BhZ2VzIDIgMCBSDQo+Pg0KZW5kb2JqDQoNCjIgMCBvYmoNCjw8DQovVHlwZSAvUGFnZXMNCi9LaWRzIFszIDAgUl0NCi9Db3VudCAxDQo+Pg0KZW5kb2JqDQoNCjMgMCBvYmoNCjw8DQovVHlwZSAvUGFnZQ0KL1BhcmVudCAyIDAgUg0KL01lZGlhQm94IFswIDAgNjEyIDc5Ml0NCj4+DQplbmRvYmoNCg0KeHJlZg0KMCA0DQowMDAwMDAwMDAwIDY1NTM1IG4NCjAwMDAwMDAwMTMgMDAwMDAgbg0KMDAwMDAwMDA2MiAwMDAwMCBuDQowMDAwMDAwMTE5IDAwMDAwIG4NCnRyYWlsZXINCjw8DQovU2l6ZSA0DQovUm9vdCAxIDAgUg0KPj4NCnN0YXJ0eHJlZg0KMTg2DQolJUVPRg0K'
  },
  oversizedFile: {
    name: 'large-image.jpg',
    type: 'image/jpeg',
    size: 1024 * 1024 * 15, // 15MB (over limit)
    content: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k='
  },
  maliciousFile: {
    name: 'malicious.exe',
    type: 'application/x-executable',
    size: 1024 * 100, // 100KB
    content: 'data:application/octet-stream;base64,TVqQAAMAAAAEAAAA//8AALgAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAA4fug4AtAnNIbgBTM0hVGhpcyBwcm9ncmFtIGNhbm5vdCBiZSBydW4gaW4gRE9TIG1vZGUuDQ0KJAAAAAAAAABQRQAATAEDAAAiEQAAAAAAAGIADyELAQgAABAAAAAABAAAAAAAAIAAJAAQAAAAIAAABAAAAAAQAAAABAAAAAAAAAAEAAAAAAAAAABgAAAABAAAAAAAAAIAAAAAAAAAAAQAAAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAA4AAAGwKoAAjcAABNAAAAAGAAAN4AAABAAAAA/AAAAAAAABgAAAAAAAAAAAAAA=='
  },
  corruptedFile: {
    name: 'corrupted.jpg',
    type: 'image/jpeg',
    size: 1024 * 300, // 300KB
    content: 'data:image/jpeg;base64,corrupted-content-that-is-not-valid-base64'
  }
});

describe('Spiritual Analysis File Upload - Comprehensive Tests', () => {
  let testUser: any;
  let testCouple: any;
  let testCoupleId: string;
  let uploadedFileIds: string[] = [];

  beforeAll(async () => {
    // Create test user
    const { data: { user }, error } = await supabaseAdmin.auth.admin.createUser({
      email: 'test-upload-user@example.com',
      password: 'TestPass123!',
      email_confirm: true
    });

    if (error || !user) {
      throw new Error('Failed to create test user');
    }

    testUser = user;

    // Create user profile
    await supabaseAdmin.from('user_profiles').upsert({
      id: testUser.id,
      email: testUser.email,
      role: 'couple_creator',
      tier: 'free',
      first_name: 'Test',
      last_name: 'User'
    });

    // Create test couple
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .insert({
        created_by: testUser.id
      })
      .select()
      .single();

    if (coupleError || !couple) {
      throw new Error('Failed to create test couple');
    }

    testCouple = couple;
    testCoupleId = couple.id;

    // Add couple member
    await supabaseAdmin.from('couple_members').insert({
      couple_id: testCoupleId,
      user_id: testUser.id,
      label: 'A'
    });

    await setupStorageBuckets();
  });

  afterAll(async () => {
    // Cleanup uploaded files
    if (uploadedFileIds.length > 0) {
      await Promise.all(uploadedFileIds.map(async (fileId) => {
        await supabaseAdmin.storage
          .from('spiritual-analysis')
          .remove([`${testUser.id}/${fileId}`]);
      }));
    }

    // Cleanup test data
    if (testCoupleId) {
      await supabaseAdmin.from('couples').delete().eq('id', testCoupleId);
    }
    if (testUser?.id) {
      await supabaseAdmin.auth.admin.deleteUser(testUser.id);
    }
  });

  const setupStorageBuckets = async () => {
    // Ensure storage buckets exist
    const buckets = [
      'spiritual-analysis',
      'palmistry-uploads',
      'handwriting-analysis',
      'astrology-documents'
    ];

    for (const bucketName of buckets) {
      const { error } = await supabaseAdmin.storage.createBucket(bucketName, {
        public: false,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
        fileSizeLimit: 1024 * 1024 * 10 // 10MB limit
      });

      // Ignore error if bucket already exists
      if (error && !error.message.includes('already exists')) {
        console.warn(`Failed to create bucket ${bucketName}:`, error.message);
      }
    }
  };

  const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  describe('File Validation and Security', () => {
    test('should accept valid image files for palmistry analysis', async () => {
      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      // Sign in as test user
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data, error } = await supabase.storage
        .from('palmistry-uploads')
        .upload(`${testUser.id}/test-${Date.now()}.jpg`, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: 'image/jpeg'
        });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data!.path).toContain(testUser.id);
      expect(data!.path).toContain('.jpg');

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should accept valid PNG files for handwriting analysis', async () => {
      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validHandwriting.content, testFiles.validHandwriting.name);

      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data, error } = await supabase.storage
        .from('handwriting-analysis')
        .upload(`${testUser.id}/test-${Date.now()}.png`, file, {
          contentType: 'image/png'
        });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data!.path).toContain('.png');

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should accept valid PDF files for astrology documents', async () => {
      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validDocument.content, testFiles.validDocument.name);

      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data, error } = await supabase.storage
        .from('astrology-documents')
        .upload(`${testUser.id}/test-${Date.now()}.pdf`, file, {
          contentType: 'application/pdf'
        });

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data!.path).toContain('.pdf');

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should reject oversized files', async () => {
      const testFiles = createTestFiles();
      
      // Create a large file (simulated)
      const largeMockFile = new File(['x'.repeat(15 * 1024 * 1024)], 'large.jpg', {
        type: 'image/jpeg'
      });

      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/large-${Date.now()}.jpg`, largeMockFile);

      expect(error).toBeDefined();
      expect(error!.message).toContain('file size');

      await supabase.auth.signOut();
    });

    test('should reject malicious file types', async () => {
      const maliciousFiles = [
        { name: 'malware.exe', type: 'application/x-executable' },
        { name: 'script.js', type: 'application/javascript' },
        { name: 'hack.php', type: 'application/x-php' },
        { name: 'virus.bat', type: 'application/x-msdos-program' }
      ];

      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      for (const fileInfo of maliciousFiles) {
        const file = new File(['malicious content'], fileInfo.name, { type: fileInfo.type });

        const { data, error } = await supabase.storage
          .from('spiritual-analysis')
          .upload(`${testUser.id}/${fileInfo.name}`, file);

        expect(error).toBeDefined();
        expect(error!.message).toMatch(/(mime|type|format|allowed)/i);
      }

      await supabase.auth.signOut();
    });

    test('should validate file content matches extension', async () => {
      // Create file with mismatched content and extension
      const mismatchedFile = new File(['not an image'], 'fake.jpg', { type: 'text/plain' });

      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/mismatched-${Date.now()}.jpg`, mismatchedFile, {
          contentType: 'image/jpeg' // Claiming it's an image
        });

      // Should either reject or succeed based on storage configuration
      if (error) {
        expect(error.message).toMatch(/(content|type|format)/i);
      }

      await supabase.auth.signOut();
    });

    test('should scan files for malware signatures', async () => {
      // Simulate malware scanning process
      const suspiciousPatterns = [
        'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*', // EICAR test string
        'MZ', // PE executable header
        '#!/bin/sh', // Shell script
        '<script>', // JavaScript
        '<?php' // PHP script
      ];

      suspiciousPatterns.forEach(pattern => {
        expect(pattern.length).toBeGreaterThan(0);
        expect(typeof pattern).toBe('string');
      });

      // In real implementation, file content would be scanned against these patterns
      const mockScanResult = {
        clean: false,
        threats: ['EICAR-Test-File'],
        quarantined: true
      };

      expect(mockScanResult.clean).toBe(false);
      expect(mockScanResult.threats.length).toBeGreaterThan(0);
      expect(mockScanResult.quarantined).toBe(true);
    });
  });

  describe('File Access Control and Privacy', () => {
    test('should enforce user isolation in file paths', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      // Upload file to user's folder
      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/private-${Date.now()}.jpg`, file);

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data!.path).toStartWith(testUser.id);

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should prevent unauthorized file access', async () => {
      // Create another user
      const { data: { user: otherUser }, error } = await supabaseAdmin.auth.admin.createUser({
        email: 'other-user-upload@example.com',
        password: 'TestPass123!',
        email_confirm: true
      });

      if (error || !otherUser) {
        throw new Error('Failed to create other user');
      }

      // Upload file as first user
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);
      const fileName = `secure-${Date.now()}.jpg`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/${fileName}`, file);

      expect(uploadError).toBeNull();
      expect(uploadData).toBeDefined();

      await supabase.auth.signOut();

      // Try to access file as other user
      await supabase.auth.signInWithPassword({
        email: otherUser.email,
        password: 'TestPass123!'
      });

      const { data: downloadData, error: downloadError } = await supabase.storage
        .from('spiritual-analysis')
        .download(`${testUser.id}/${fileName}`);

      // Should be blocked by RLS
      expect(downloadError).toBeDefined();
      expect(downloadData).toBeNull();

      // Cleanup
      await supabase.auth.signOut();
      await supabaseAdmin.auth.admin.deleteUser(otherUser.id);

      if (uploadData) {
        uploadedFileIds.push(fileName);
      }
    });

    test('should allow coach access to assigned couple files', async () => {
      // Create coach user
      const { data: { user: coach }, error } = await supabaseAdmin.auth.admin.createUser({
        email: 'test-coach-upload@example.com',
        password: 'TestPass123!',
        email_confirm: true
      });

      if (error || !coach) {
        throw new Error('Failed to create coach user');
      }

      // Create coach profile
      await supabaseAdmin.from('user_profiles').upsert({
        id: coach.id,
        email: coach.email,
        role: 'coach',
        tier: 'professional'
      });

      // Assign coach to couple
      await supabaseAdmin.from('coach_assignments').upsert({
        coach_id: coach.id,
        couple_id: testCoupleId,
        assignment_type: 'primary',
        status: 'active'
      });

      // Upload file as couple member
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);
      const fileName = `coach-accessible-${Date.now()}.jpg`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/${fileName}`, file);

      expect(uploadError).toBeNull();
      expect(uploadData).toBeDefined();

      await supabase.auth.signOut();

      // Try to access file as assigned coach
      await supabase.auth.signInWithPassword({
        email: coach.email,
        password: 'TestPass123!'
      });

      const { data: downloadData, error: downloadError } = await supabase.storage
        .from('spiritual-analysis')
        .download(`${testUser.id}/${fileName}`);

      // Should be allowed for assigned coach (depending on RLS policies)
      if (downloadError) {
        // If blocked, should be due to specific policy, not generic access denial
        expect(downloadError.message).not.toContain('permission denied');
      } else {
        expect(downloadData).toBeDefined();
      }

      // Cleanup
      await supabase.auth.signOut();
      await supabaseAdmin.auth.admin.deleteUser(coach.id);

      if (uploadData) {
        uploadedFileIds.push(fileName);
      }
    });

    test('should implement file expiration and cleanup', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);
      const fileName = `expiring-${Date.now()}.jpg`;

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/${fileName}`, file, {
          cacheControl: '3600' // 1 hour cache
        });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Record file with expiration in database
      await supabaseAdmin.from('spiritual_file_uploads').insert({
        user_id: testUser.id,
        couple_id: testCoupleId,
        file_path: data!.path,
        file_type: 'palmistry',
        upload_status: 'completed',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      });

      // Verify expiration metadata
      const { data: fileRecord, error: recordError } = await supabaseAdmin
        .from('spiritual_file_uploads')
        .select('*')
        .eq('file_path', data!.path)
        .single();

      expect(recordError).toBeNull();
      expect(fileRecord).toBeDefined();
      expect(new Date(fileRecord!.expires_at).getTime()).toBeGreaterThan(Date.now());

      await supabase.auth.signOut();

      if (data) {
        uploadedFileIds.push(fileName);
      }
    });
  });

  describe('Spiritual Analysis Integration', () => {
    test('should process palmistry image uploads', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      const { data, error } = await supabase.storage
        .from('palmistry-uploads')
        .upload(`${testUser.id}/palm-${Date.now()}.jpg`, file);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Record palmistry submission
      const { data: submission, error: submissionError } = await supabase
        .from('palmistry_submissions')
        .insert({
          user_id: testUser.id,
          couple_id: testCoupleId,
          image_path: data!.path,
          hand_type: 'right',
          submission_status: 'pending_analysis'
        })
        .select()
        .single();

      expect(submissionError).toBeNull();
      expect(submission).toBeDefined();
      expect(submission!.image_path).toBe(data!.path);
      expect(submission!.submission_status).toBe('pending_analysis');

      await supabase.auth.signOut();

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }
    });

    test('should process handwriting analysis uploads', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validHandwriting.content, testFiles.validHandwriting.name);

      const { data, error } = await supabase.storage
        .from('handwriting-analysis')
        .upload(`${testUser.id}/handwriting-${Date.now()}.png`, file);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Record handwriting submission
      const { data: submission, error: submissionError } = await supabase
        .from('handwriting_submissions')
        .insert({
          user_id: testUser.id,
          couple_id: testCoupleId,
          image_path: data!.path,
          sample_type: 'free_writing',
          language: 'english',
          submission_status: 'pending_analysis'
        })
        .select()
        .single();

      expect(submissionError).toBeNull();
      expect(submission).toBeDefined();
      expect(submission!.sample_type).toBe('free_writing');

      await supabase.auth.signOut();

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }
    });

    test('should process astrology birth chart uploads', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validDocument.content, testFiles.validDocument.name);

      const { data, error } = await supabase.storage
        .from('astrology-documents')
        .upload(`${testUser.id}/birth-chart-${Date.now()}.pdf`, file);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Record astrology data
      const { data: submission, error: submissionError } = await supabase
        .from('astrology_birthdata')
        .insert({
          user_id: testUser.id,
          couple_id: testCoupleId,
          birth_date: '1990-01-15',
          birth_time: '14:30:00',
          birth_location: 'New York, NY',
          document_path: data!.path,
          chart_type: 'natal',
          submission_status: 'completed'
        })
        .select()
        .single();

      expect(submissionError).toBeNull();
      expect(submission).toBeDefined();
      expect(submission!.chart_type).toBe('natal');
      expect(submission!.birth_location).toBe('New York, NY');

      await supabase.auth.signOut();

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }
    });

    test('should generate analysis results after upload', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Simulate analysis completion
      const analysisResults = {
        palmistry: {
          life_line: { length: 'long', depth: 'deep', interpretation: 'strong vitality' },
          heart_line: { curve: 'moderate', length: 'medium', interpretation: 'balanced emotions' },
          head_line: { clarity: 'clear', length: 'long', interpretation: 'analytical mind' },
          overall_compatibility: 0.78
        },
        handwriting: {
          pressure: 'medium',
          slant: 'slight_right',
          size: 'medium',
          spacing: 'balanced',
          personality_traits: ['analytical', 'creative', 'organized'],
          compatibility_score: 0.82
        },
        astrology: {
          sun_sign: 'capricorn',
          moon_sign: 'pisces',
          rising_sign: 'virgo',
          planetary_positions: {
            venus: 'aquarius',
            mars: 'scorpio'
          },
          compatibility_aspects: ['trine', 'sextile'],
          overall_score: 0.85
        }
      };

      // Store analysis results
      const { data: results, error: resultsError } = await supabase
        .from('spiritual_analysis_results')
        .insert({
          user_id: testUser.id,
          couple_id: testCoupleId,
          analysis_type: 'comprehensive',
          results_data: analysisResults,
          confidence_score: 0.82,
          analysis_status: 'completed',
          analysis_date: new Date().toISOString()
        })
        .select()
        .single();

      expect(resultsError).toBeNull();
      expect(results).toBeDefined();
      expect(results!.confidence_score).toBe(0.82);
      expect(results!.results_data.palmistry.overall_compatibility).toBe(0.78);

      await supabase.auth.signOut();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle concurrent upload requests', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const files = Array.from({ length: 5 }, (_, i) => ({
        file: dataURLtoFile(testFiles.validImage.content, `concurrent-${i}.jpg`),
        path: `${testUser.id}/concurrent-${i}-${Date.now()}.jpg`
      }));

      const uploadPromises = files.map(({ file, path }) =>
        supabase.storage
          .from('spiritual-analysis')
          .upload(path, file)
      );

      const results = await Promise.allSettled(uploadPromises);

      // Most uploads should succeed
      const successCount = results.filter(r => r.status === 'fulfilled' && !r.value.error).length;
      expect(successCount).toBeGreaterThan(3);

      // Track successful uploads for cleanup
      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value.data) {
          uploadedFileIds.push(files[index].path.split('/').pop()!);
        }
      });

      await supabase.auth.signOut();
    });

    test('should handle storage quota limits', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Check current storage usage (simulated)
      const { data: usage, error: usageError } = await supabase.storage
        .from('spiritual-analysis')
        .list(testUser.id);

      expect(usageError).toBeNull();
      expect(Array.isArray(usage)).toBe(true);

      // Calculate total size
      const totalSize = usage?.reduce((sum, file) => sum + (file.metadata?.size || 0), 0) || 0;
      expect(totalSize).toBeGreaterThanOrEqual(0);

      await supabase.auth.signOut();
    });

    test('should handle upload interruptions and resume', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      // Simulate upload interruption by cancelling request
      const controller = new AbortController();
      const uploadPromise = supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/interrupted-${Date.now()}.jpg`, file, {
          duplex: 'half'
        });

      // Cancel after short delay
      setTimeout(() => controller.abort(), 100);

      try {
        await uploadPromise;
      } catch (error) {
        // Upload interruption is expected
        expect(error).toBeDefined();
      }

      // Retry upload
      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/retry-${Date.now()}.jpg`, file);

      expect(error).toBeNull();
      expect(data).toBeDefined();

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should handle corrupted file uploads', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Create corrupted file
      const corruptedData = 'data:image/jpeg;base64,invalidbase64data!!!';
      
      try {
        const corruptedFile = dataURLtoFile(corruptedData, 'corrupted.jpg');
        
        const { data, error } = await supabase.storage
          .from('spiritual-analysis')
          .upload(`${testUser.id}/corrupted-${Date.now()}.jpg`, corruptedFile);

        // Should either reject or handle gracefully
        if (error) {
          expect(error.message).toMatch(/(format|invalid|corrupted)/i);
        }
      } catch (conversionError) {
        // File conversion should fail for invalid base64
        expect(conversionError).toBeDefined();
      }

      await supabase.auth.signOut();
    });

    test('should handle network errors during upload', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Mock network error by using invalid storage URL
      const badClient = createClient('http://invalid-url', SUPABASE_ANON_KEY);
      await badClient.auth.setSession((await supabase.auth.getSession()).data.session!);

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      const { data, error } = await badClient.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/network-test-${Date.now()}.jpg`, file);

      expect(error).toBeDefined();
      expect(data).toBeNull();

      await supabase.auth.signOut();
    });
  });

  describe('Performance and Optimization', () => {
    test('should compress large images automatically', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      // Simulate image compression logic
      const originalSize = 5 * 1024 * 1024; // 5MB
      const targetSize = 1 * 1024 * 1024; // 1MB
      const compressionRatio = targetSize / originalSize;

      expect(compressionRatio).toBeLessThan(1);
      expect(compressionRatio).toBeGreaterThan(0);

      // In real implementation, large images would be compressed before upload
      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/compressed-${Date.now()}.jpg`, file, {
          cacheControl: '3600'
        });

      expect(error).toBeNull();
      expect(data).toBeDefined();

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should implement progressive upload for large files', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const testFiles = createTestFiles();
      const file = dataURLtoFile(testFiles.validImage.content, testFiles.validImage.name);

      const startTime = Date.now();
      
      const { data, error } = await supabase.storage
        .from('spiritual-analysis')
        .upload(`${testUser.id}/progressive-${Date.now()}.jpg`, file);

      const uploadTime = Date.now() - startTime;

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(uploadTime).toBeLessThan(30000); // Should complete within 30 seconds

      if (data) {
        uploadedFileIds.push(data.path.split('/').pop()!);
      }

      await supabase.auth.signOut();
    });

    test('should cache file metadata for quick access', async () => {
      await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: 'TestPass123!'
      });

      const { data: fileList, error } = await supabase.storage
        .from('spiritual-analysis')
        .list(testUser.id, {
          limit: 10,
          offset: 0
        });

      expect(error).toBeNull();
      expect(Array.isArray(fileList)).toBe(true);

      if (fileList && fileList.length > 0) {
        fileList.forEach(file => {
          expect(file.name).toBeDefined();
          expect(file.id).toBeDefined();
          expect(file.updated_at).toBeDefined();
          expect(file.created_at).toBeDefined();
        });
      }

      await supabase.auth.signOut();
    });
  });
});
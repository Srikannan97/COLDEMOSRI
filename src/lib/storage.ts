// HeartConnect Storage Service
// Comprehensive file upload utilities for storage bucket integration

import { supabase } from './config';
import { v4 as uuidv4 } from 'uuid';

// =====================================================
// Types and Interfaces
// =====================================================

export interface UploadOptions {
  bucket: string;
  folder?: string;
  maxSizeBytes?: number;
  allowedTypes?: string[];
  makePublic?: boolean;
  onProgress?: (progress: number) => void;
}

export interface UploadResult {
  success: boolean;
  filePath?: string;
  publicUrl?: string;
  error?: string;
  metadata?: {
    size: number;
    type: string;
    name: string;
  };
}

export interface StorageQuota {
  bucketName: string;
  fileCount: number;
  totalSizeBytes: number;
  totalSizeMB: number;
}

// =====================================================
// Storage Buckets Configuration
// =====================================================

export const STORAGE_BUCKETS = {
  PROFILE_IMAGES: 'profile-images',
  SPIRITUAL_ANALYSIS: 'spiritual-analysis',
  COMPATIBILITY_DOCUMENTS: 'compatibility-documents',
  ANONYMOUS_SHARES: 'anonymous-shares',
  EDUCATIONAL_CONTENT: 'educational-content',
  SUCCESS_STORIES: 'success-stories'
} as const;

export const BUCKET_CONFIGS = {
  [STORAGE_BUCKETS.PROFILE_IMAGES]: {
    maxSizeBytes: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    isPublic: true
  },
  [STORAGE_BUCKETS.SPIRITUAL_ANALYSIS]: {
    maxSizeBytes: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    isPublic: false
  },
  [STORAGE_BUCKETS.COMPATIBILITY_DOCUMENTS]: {
    maxSizeBytes: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf', 'text/plain', 'application/json'],
    isPublic: false
  },
  [STORAGE_BUCKETS.ANONYMOUS_SHARES]: {
    maxSizeBytes: 20 * 1024 * 1024, // 20MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'audio/mpeg', 'video/mp4', 'video/webm'],
    isPublic: false
  },
  [STORAGE_BUCKETS.EDUCATIONAL_CONTENT]: {
    maxSizeBytes: 50 * 1024 * 1024, // 50MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain', 'audio/mpeg', 'video/mp4', 'video/webm', 'application/zip'],
    isPublic: true
  },
  [STORAGE_BUCKETS.SUCCESS_STORIES]: {
    maxSizeBytes: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg'],
    isPublic: true
  }
};

// =====================================================
// Core Storage Service Class
// =====================================================

class StorageService {
  private generateFilePath(userId: string, filename: string, folder = 'general'): string {
    const timestamp = Date.now();
    const cleanFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `${userId}/${folder}/${timestamp}_${cleanFilename}`;
  }

  private validateFile(file: File, options: UploadOptions): { valid: boolean; error?: string } {
    const bucketConfig = BUCKET_CONFIGS[options.bucket as keyof typeof BUCKET_CONFIGS];
    
    if (!bucketConfig) {
      return { valid: false, error: 'Invalid bucket specified' };
    }

    // Check file size
    const maxSize = options.maxSizeBytes || bucketConfig.maxSizeBytes;
    if (file.size > maxSize) {
      return { 
        valid: false, 
        error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds limit (${(maxSize / 1024 / 1024).toFixed(2)}MB)` 
      };
    }

    // Check file type
    const allowedTypes = options.allowedTypes || bucketConfig.allowedTypes;
    if (!allowedTypes.includes(file.type)) {
      return { 
        valid: false, 
        error: `File type ${file.type} not allowed. Allowed types: ${allowedTypes.join(', ')}` 
      };
    }

    return { valid: true };
  }

  private async validateMagicBytes(file: File): Promise<{ valid: boolean; error?: string }> {
    const MAGIC_BYTES: Record<string, number[]> = {
      'image/jpeg': [0xFF, 0xD8, 0xFF],
      'image/png': [0x89, 0x50, 0x4E, 0x47],
      'image/webp': [0x52, 0x49, 0x46, 0x46],
      'application/pdf': [0x25, 0x50, 0x44, 0x46],
      'audio/mpeg': [0x49, 0x44, 0x33]
    };

    try {
      const buffer = await file.slice(0, 8).arrayBuffer();
      const bytes = new Uint8Array(buffer);

      for (const [mimeType, magic] of Object.entries(MAGIC_BYTES)) {
        if (magic.every((byte, i) => bytes[i] === byte)) {
          // WebP shares RIFF header with other formats, allow mismatch
          if (file.type !== mimeType && mimeType !== 'image/webp') {
            return { valid: false, error: `File content does not match claimed type ${file.type}` };
          }
          return { valid: true };
        }
      }

      // If the claimed type is in our known list but didn't match, reject
      if (MAGIC_BYTES[file.type]) {
        return { valid: false, error: `File content does not match claimed type ${file.type}` };
      }

      return { valid: true };
    } catch {
      return { valid: true }; // Don't block on read errors
    }
  }

  async uploadFile(file: File, userId: string, options: UploadOptions): Promise<UploadResult> {
    try {
      // Validate file metadata
      const validation = this.validateFile(file, options);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      // Validate file content (magic bytes)
      const contentValidation = await this.validateMagicBytes(file);
      if (!contentValidation.valid) {
        return { success: false, error: contentValidation.error };
      }

      // Generate file path
      const filePath = this.generateFilePath(userId, file.name, options.folder);

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          duplex: 'half'
        });

      if (error) {
        console.error('Storage upload error:', error);
        return { success: false, error: `Upload failed: ${error.message}` };
      }

      // Get public URL if bucket is public
      let publicUrl: string | undefined;
      const bucketConfig = BUCKET_CONFIGS[options.bucket as keyof typeof BUCKET_CONFIGS];
      
      if (bucketConfig?.isPublic) {
        const { data: urlData } = supabase.storage
          .from(options.bucket)
          .getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      }

      return {
        success: true,
        filePath: data.path,
        publicUrl,
        metadata: {
          size: file.size,
          type: file.type,
          name: file.name
        }
      };

    } catch (error: any) {
      console.error('Upload error:', error);
      return { success: false, error: `Upload failed: ${error.message}` };
    }
  }

  async deleteFile(bucket: string, filePath: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([filePath]);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getSignedUrl(bucket: string, filePath: string, expiresIn = 3600): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, expiresIn);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, url: data.signedUrl };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getUserStorageUsage(userId: string): Promise<StorageQuota[]> {
    try {
      const { data, error } = await supabase.rpc('calculate_user_storage_usage', {
        user_uuid: userId
      });

      if (error) {
        console.error('Storage usage calculation error:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Storage usage fetch error:', error);
      return [];
    }
  }

  async checkStorageQuota(userId: string, maxMB = 100): Promise<{ withinQuota: boolean; currentUsageMB: number }> {
    try {
      const { data, error } = await supabase.rpc('check_user_storage_quota', {
        user_uuid: userId,
        max_mb: maxMB
      });

      const usage = await this.getUserStorageUsage(userId);
      const totalUsage = usage.reduce((sum, bucket) => sum + bucket.totalSizeMB, 0);

      return {
        withinQuota: data || false,
        currentUsageMB: totalUsage
      };
    } catch (error) {
      console.error('Quota check error:', error);
      return { withinQuota: true, currentUsageMB: 0 };
    }
  }
}

// =====================================================
// Specialized Upload Functions
// =====================================================

export const storageService = new StorageService();

// Profile Image Upload
export const uploadProfileImage = async (file: File, userId: string, onProgress?: (progress: number) => void): Promise<UploadResult> => {
  return storageService.uploadFile(file, userId, {
    bucket: STORAGE_BUCKETS.PROFILE_IMAGES,
    folder: 'profile',
    onProgress
  });
};

// Spiritual Analysis Image Upload
export const uploadSpiritualAnalysisImage = async (
  file: File, 
  userId: string, 
  analysisType: 'palmistry' | 'handwriting' | 'astrology' | 'general',
  onProgress?: (progress: number) => void
): Promise<UploadResult> => {
  return storageService.uploadFile(file, userId, {
    bucket: STORAGE_BUCKETS.SPIRITUAL_ANALYSIS,
    folder: analysisType,
    onProgress
  });
};

// Anonymous File Share Upload
export const uploadAnonymousShare = async (file: File, userId: string, onProgress?: (progress: number) => void): Promise<UploadResult> => {
  return storageService.uploadFile(file, userId, {
    bucket: STORAGE_BUCKETS.ANONYMOUS_SHARES,
    folder: 'shares',
    onProgress
  });
};

// Educational Content Upload (for experts)
export const uploadEducationalContent = async (
  file: File, 
  userId: string, 
  contentType: 'article' | 'video' | 'audio' | 'worksheet' | 'course',
  onProgress?: (progress: number) => void
): Promise<UploadResult> => {
  return storageService.uploadFile(file, userId, {
    bucket: STORAGE_BUCKETS.EDUCATIONAL_CONTENT,
    folder: contentType,
    onProgress
  });
};

// Success Story Media Upload
export const uploadSuccessStoryMedia = async (file: File, userId: string, onProgress?: (progress: number) => void): Promise<UploadResult> => {
  return storageService.uploadFile(file, userId, {
    bucket: STORAGE_BUCKETS.SUCCESS_STORIES,
    folder: 'stories',
    onProgress
  });
};

// =====================================================
// File Management Utilities
// =====================================================

// Get file extension
export const getFileExtension = (filename: string): string => {
  return filename.split('.').pop()?.toLowerCase() || '';
};

// Format file size
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Check if file is image
export const isImageFile = (file: File): boolean => {
  return file.type.startsWith('image/');
};

// Check if file is video
export const isVideoFile = (file: File): boolean => {
  return file.type.startsWith('video/');
};

// Check if file is audio
export const isAudioFile = (file: File): boolean => {
  return file.type.startsWith('audio/');
};

// Generate thumbnail for image (client-side)
export const generateImageThumbnail = (file: File, maxWidth = 300, maxHeight = 300, quality = 0.8): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error('File is not an image'));
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(resolve, 'image/jpeg', quality);
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

// =====================================================
// Integration with Database Operations
// =====================================================

// Update profile with new image URL
export const updateProfileImageInDatabase = async (userId: string, storageResult: UploadResult): Promise<void> => {
  if (!storageResult.success || !storageResult.filePath) {
    throw new Error('Invalid storage result');
  }

  const { error } = await supabase
    .from('individual_user_profiles')
    .update({
      profile_image_storage_path: storageResult.filePath,
      profile_image_url: storageResult.publicUrl,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Database update failed: ${error.message}`);
  }
};

// Update spiritual analysis with image paths
export const updateSpiritualAnalysisImages = async (
  userId: string, 
  analysisType: 'palmistry' | 'handwriting' | 'astrology',
  imagePaths: string[]
): Promise<void> => {
  const columnMap = {
    palmistry: 'palmistry_image_paths',
    handwriting: 'handwriting_sample_paths',
    astrology: 'astrology_chart_paths'
  };

  const { error } = await supabase
    .from('individual_spiritual_insights')
    .upsert({
      user_id: userId,
      [columnMap[analysisType]]: JSON.stringify(imagePaths),
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'user_id'
    });

  if (error) {
    throw new Error(`Database update failed: ${error.message}`);
  }
};

// Create anonymous file share record
export const createAnonymousFileShare = async (
  userId: string,
  storageResult: UploadResult,
  expirationHours = 24,
  downloadLimit = 10
): Promise<string> => {
  if (!storageResult.success || !storageResult.filePath) {
    throw new Error('Invalid storage result');
  }

  const accessToken = uuidv4();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + expirationHours);

  const { data, error } = await supabase
    .from('anonymous_file_shares')
    .insert({
      creator_user_id: userId,
      access_token: accessToken,
      file_path: storageResult.filePath,
      storage_bucket: STORAGE_BUCKETS.ANONYMOUS_SHARES,
      storage_path: storageResult.filePath,
      original_filename: storageResult.metadata?.name,
      file_size_bytes: storageResult.metadata?.size,
      mime_type: storageResult.metadata?.type,
      download_limit: downloadLimit,
      expires_at: expiresAt.toISOString()
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create file share record: ${error.message}`);
  }

  return accessToken;
};

// =====================================================
// Batch Upload Operations
// =====================================================

export const uploadMultipleFiles = async (
  files: File[],
  userId: string,
  bucket: string,
  folder?: string,
  onProgress?: (completedCount: number, totalCount: number) => void
): Promise<UploadResult[]> => {
  const results: UploadResult[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const result = await storageService.uploadFile(file, userId, {
      bucket,
      folder
    });
    
    results.push(result);
    onProgress?.(i + 1, files.length);
  }
  
  return results;
};

// =====================================================
// Error Handling and Retry Logic
// =====================================================

export const uploadWithRetry = async (
  uploadFn: () => Promise<UploadResult>,
  maxRetries = 3,
  delay = 1000
): Promise<UploadResult> => {
  let lastError: string = '';
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await uploadFn();
      if (result.success) {
        return result;
      }
      lastError = result.error || 'Unknown error';
    } catch (error: any) {
      lastError = error.message || 'Upload failed';
    }
    
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  return { success: false, error: `Upload failed after ${maxRetries} attempts: ${lastError}` };
};

export default storageService;
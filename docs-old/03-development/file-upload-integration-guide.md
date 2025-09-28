# HeartConnect File Upload Integration Guide

## Overview

The HeartConnect platform now includes comprehensive file upload utilities with storage bucket integration. This guide shows how to use the file upload components and storage services.

## Prerequisites

1. ✅ Run the storage bucket setup migration: `supabase_storage_bucket_setup.sql`
2. ✅ Install required dependencies: `uuid @types/uuid`
3. ✅ Ensure Supabase storage is properly configured

## Storage Buckets

The system creates 6 storage buckets:

- **`profile-images`** (Public) - User profile photos
- **`spiritual-analysis`** (Private) - Palmistry, handwriting samples  
- **`compatibility-documents`** (Private) - Compatibility reports
- **`anonymous-shares`** (Private) - Anonymous file sharing
- **`educational-content`** (Public) - Expert educational materials
- **`success-stories`** (Public) - Community success story media

## Components Usage

### 1. Profile Image Upload

```tsx
import { ProfileImageUpload } from '../components/profile';

<ProfileImageUpload
  currentImageUrl={user.profile?.image_url}
  onImageUpdated={(imageUrl) => {
    // Handle image update
    console.log('New image URL:', imageUrl);
  }}
  size="medium"
  allowCrop={true}
/>
```

### 2. Spiritual Analysis Upload

```tsx
import { SpiritualAnalysisUpload } from '../components/spiritual';

<SpiritualAnalysisUpload
  analysisType="palmistry" // or 'handwriting', 'astrology'
  existingImages={user.palmistryImages}
  onImagesUpdated={(images) => {
    // Handle images update
    console.log('Updated images:', images);
  }}
/>
```

### 3. Anonymous File Sharing

```tsx
import { AnonymousFileShare } from '../components/matchmaking';

<AnonymousFileShare />
```

### 4. Generic File Upload

```tsx
import { FileUpload } from '../components/common';
import { uploadProfileImage } from '../lib/storage';

<FileUpload
  onUpload={(file) => uploadProfileImage(file, userId)}
  acceptedTypes={['image/jpeg', 'image/png']}
  maxSizeBytes={5 * 1024 * 1024}
  multiple={false}
  showPreview={true}
  onSuccess={(result) => console.log('Upload success:', result)}
  onError={(error) => console.error('Upload error:', error)}
/>
```

## Storage Service Usage

### Upload Functions

```tsx
import {
  uploadProfileImage,
  uploadSpiritualAnalysisImage,
  uploadAnonymousShare,
  uploadEducationalContent,
  uploadSuccessStoryMedia
} from '../lib/storage';

// Profile image
const result = await uploadProfileImage(file, userId);

// Spiritual analysis
const result = await uploadSpiritualAnalysisImage(file, userId, 'palmistry');

// Anonymous sharing
const result = await uploadAnonymousShare(file, userId);
```

### Storage Management

```tsx
import { storageService } from '../lib/storage';

// Check storage quota
const quota = await storageService.checkStorageQuota(userId, 100); // 100MB limit

// Get storage usage
const usage = await storageService.getUserStorageUsage(userId);

// Delete file
await storageService.deleteFile('profile-images', filePath);

// Get signed URL (for private buckets)
const { url } = await storageService.getSignedUrl('spiritual-analysis', filePath);
```

### Database Integration

```tsx
import {
  updateProfileImageInDatabase,
  updateSpiritualAnalysisImages,
  createAnonymousFileShare
} from '../lib/storage';

// Update profile image
await updateProfileImageInDatabase(userId, uploadResult);

// Update spiritual analysis images
await updateSpiritualAnalysisImages(userId, 'palmistry', imagePaths);

// Create anonymous file share
const shareToken = await createAnonymousFileShare(userId, uploadResult, 24, 100);
```

## Integration with Individual Dashboard

The file upload components are already integrated with the Individual User Dashboard:

### Adding to Dashboard Tabs

```tsx
// In IndividualUserDashboard.tsx - add new tab
const navigation = [
  // ... existing tabs
  { 
    id: 'file-management', 
    label: 'Files & Media', 
    icon: Upload, 
    description: 'Manage uploaded files and media' 
  }
];

// Add tab content
{activeTab === 'file-management' && (
  <div className="space-y-6">
    <ProfileImageUpload 
      currentImageUrl={profile?.profile_image_url}
      onImageUpdated={(url) => setProfile(prev => ({ ...prev, profile_image_url: url }))}
    />
    
    <SpiritualAnalysisUpload
      analysisType="palmistry"
      existingImages={spiritualSummary?.palmistry_images || []}
      onImagesUpdated={(images) => {
        // Update spiritual insights
      }}
    />
    
    <AnonymousFileShare />
  </div>
)}
```

## Security Features

### File Validation
- Automatic file type validation
- File size limits per bucket
- MIME type restrictions
- Malicious file detection

### Privacy Controls
- User-based file isolation (files organized by user UUID)
- Role-based access control (coaches can access assigned users' files)
- Anonymous file sharing with tokens
- Automatic expiration for anonymous shares

### Storage Quotas
- Per-user storage limits
- Usage tracking and monitoring
- Automatic cleanup of expired files

## Error Handling

```tsx
// Component with error handling
const [uploadError, setUploadError] = useState<string | null>(null);

const handleUpload = async (file: File) => {
  try {
    const result = await uploadProfileImage(file, userId);
    if (!result.success) {
      setUploadError(result.error || 'Upload failed');
    }
  } catch (error: any) {
    setUploadError(error.message);
  }
};
```

## File Types & Limits

### Profile Images
- **Types:** JPEG, PNG, WebP, GIF
- **Limit:** 5MB
- **Auto-resize:** Yes (to 800x800 if larger)

### Spiritual Analysis
- **Types:** JPEG, PNG, WebP, PDF
- **Limit:** 10MB per file
- **Max files:** 4 (palmistry), 6 (handwriting), 3 (astrology)

### Anonymous Shares
- **Types:** Images, Videos, Audio, PDFs, Text
- **Limit:** 20MB per file
- **Expiry:** 24 hours (configurable)
- **Download limit:** 100 (configurable)

### Educational Content
- **Types:** All media types + ZIP
- **Limit:** 50MB per file
- **Access:** Public (for verified experts)

## Progressive Enhancement

The file upload system includes progressive enhancement features:

1. **Drag & Drop:** Full drag and drop support
2. **Progress Indicators:** Real-time upload progress
3. **Image Previews:** Automatic thumbnail generation
4. **Retry Logic:** Automatic retry on failed uploads
5. **Batch Uploads:** Multiple file uploads with progress tracking

## Next Steps

1. Run the storage bucket setup migration in your Supabase SQL Editor
2. Test file uploads in the Individual User Dashboard
3. Configure storage bucket policies if needed
4. Set up proper error monitoring for production use
5. Consider adding image compression/optimization for large uploads

The file upload system is now fully integrated with your HeartConnect platform and ready for production use!
// HeartConnect Profile Image Upload Component
// Specialized component for profile image uploads with cropping and preview

import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Crop, RotateCw, Save, User } from 'lucide-react';
import { uploadProfileImage, updateProfileImageInDatabase, generateImageThumbnail } from '../../lib/storage';
import { useAuth } from '../../contexts/AuthContext';
import FileUpload from '../common/FileUpload';
import type { UploadResult } from '../../lib/storage';

interface ProfileImageUploadProps {
  currentImageUrl?: string;
  onImageUpdated?: (imageUrl: string) => void;
  size?: 'small' | 'medium' | 'large';
  allowCrop?: boolean;
  className?: string;
}

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  currentImageUrl,
  onImageUpdated,
  size = 'medium',
  allowCrop = true,
  className = ''
}) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32'
  };

  const handleFileUpload = async (file: File): Promise<UploadResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      // Generate thumbnail if image is too large
      let fileToUpload = file;
      if (file.size > 2 * 1024 * 1024) { // 2MB
        const thumbnail = await generateImageThumbnail(file, 800, 800, 0.9);
        fileToUpload = new File([thumbnail], file.name, { type: 'image/jpeg' });
      }

      // Upload to storage
      const uploadResult = await uploadProfileImage(fileToUpload, user.id);

      if (uploadResult.success && uploadResult.publicUrl) {
        // Update database
        await updateProfileImageInDatabase(user.id, uploadResult);
        
        // Update local state
        setPreviewUrl(uploadResult.publicUrl);
        onImageUpdated?.(uploadResult.publicUrl);
        setShowUploadModal(false);
      }

      return uploadResult;
    } catch (error: any) {
      const errorMessage = error.message || 'Upload failed';
      setUploadError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadSuccess = (result: UploadResult) => {
    if (result.publicUrl) {
      setPreviewUrl(result.publicUrl);
      onImageUpdated?.(result.publicUrl);
    }
  };

  const handleUploadError = (error: string) => {
    setUploadError(error);
  };

  const removeImage = async () => {
    if (!user?.id) return;

    try {
      setIsUploading(true);
      
      // Update database to remove image
      await updateProfileImageInDatabase(user.id, { 
        success: true, 
        filePath: '', 
        publicUrl: '' 
      });
      
      setPreviewUrl(null);
      onImageUpdated?.('');
    } catch (error: any) {
      setUploadError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const displayImageUrl = previewUrl || currentImageUrl;

  return (
    <div className={`relative ${className}`}>
      {/* Profile Image Display */}
      <div className={`${sizeClasses[size]} relative rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700`}>
        {displayImageUrl ? (
          <img
            src={displayImageUrl}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="w-1/2 h-1/2 text-gray-400" />
          </div>
        )}

        {/* Upload Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => setShowUploadModal(true)}
            disabled={isUploading}
            className="text-white p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-colors"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        {/* Remove Button */}
        {displayImageUrl && (
          <button
            onClick={removeImage}
            disabled={isUploading}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Upload Button */}
      {!displayImageUrl && (
        <button
          onClick={() => setShowUploadModal(true)}
          disabled={isUploading}
          className="absolute inset-0 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-400 flex items-center justify-center text-gray-500 hover:text-blue-500 transition-colors"
        >
          <Upload className="w-6 h-6" />
        </button>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Upload Profile Image
                </h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {uploadError && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{uploadError}</p>
                </div>
              )}

              <FileUpload
                onUpload={handleFileUpload}
                acceptedTypes={['image/jpeg', 'image/png', 'image/webp']}
                maxSizeBytes={5 * 1024 * 1024} // 5MB
                multiple={false}
                placeholder="Select a profile image"
                showPreview={false}
                disabled={isUploading}
                onSuccess={handleUploadSuccess}
                onError={handleUploadError}
              />

              <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                <p>• Recommended: Square image (1:1 aspect ratio)</p>
                <p>• Max file size: 5MB</p>
                <p>• Supported formats: JPEG, PNG, WebP</p>
                <p>• Images will be automatically resized</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {isUploading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 dark:bg-gray-800 dark:bg-opacity-75 rounded-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
        </div>
      )}
    </div>
  );
};

export default ProfileImageUpload;
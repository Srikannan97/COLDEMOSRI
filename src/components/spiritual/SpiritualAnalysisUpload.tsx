// HeartConnect Spiritual Analysis Upload Component
// Specialized component for palmistry, handwriting, and astrology image uploads

import React, { useState } from 'react';
import { Hand, PenTool, Star, Upload, Image, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadSpiritualAnalysisImage, updateSpiritualAnalysisImages } from '../../lib/storage';
import { useAuth } from '../../contexts/AuthContext';
import FileUpload from '../common/FileUpload';
import type { UploadResult } from '../../lib/storage';

interface SpiritualAnalysisUploadProps {
  analysisType: 'palmistry' | 'handwriting' | 'astrology';
  existingImages?: string[];
  onImagesUpdated?: (images: string[]) => void;
  className?: string;
}

const SpiritualAnalysisUpload: React.FC<SpiritualAnalysisUploadProps> = ({
  analysisType,
  existingImages = [],
  onImagesUpdated,
  className = ''
}) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>(existingImages);
  const [uploadStatus, setUploadStatus] = useState<{
    success: boolean;
    message?: string;
  } | null>(null);

  const analysisConfig = {
    palmistry: {
      icon: Hand,
      title: 'Palmistry Analysis',
      description: 'Upload clear images of your palm(s)',
      instructions: [
        'Take photos in good lighting',
        'Keep your hand flat and fingers spread',
        'Capture both palms if possible',
        'Ensure lines are clearly visible'
      ],
      maxFiles: 4,
      acceptedTypes: ['image/jpeg', 'image/png', 'image/webp']
    },
    handwriting: {
      icon: PenTool,
      title: 'Handwriting Analysis',
      description: 'Upload samples of your handwriting',
      instructions: [
        'Write naturally in your usual style',
        'Use blue or black ink on white paper',
        'Include both cursive and print samples',
        'Write at least 3-4 sentences'
      ],
      maxFiles: 6,
      acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    },
    astrology: {
      icon: Star,
      title: 'Astrological Charts',
      description: 'Upload birth chart or astrological documents',
      instructions: [
        'Birth charts from reliable sources',
        'Include birth date, time, and location',
        'Clear, readable text and symbols',
        'Multiple chart formats accepted'
      ],
      maxFiles: 3,
      acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    }
  };

  const config = analysisConfig[analysisType];

  const handleFileUpload = async (file: File): Promise<UploadResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const result = await uploadSpiritualAnalysisImage(file, user.id, analysisType);
      
      if (result.success && result.filePath) {
        const newImages = [...uploadedImages, result.filePath];
        setUploadedImages(newImages);
        
        // Update database
        await updateSpiritualAnalysisImages(user.id, analysisType, newImages);
        onImagesUpdated?.(newImages);
        
        setUploadStatus({
          success: true,
          message: 'Image uploaded successfully!'
        });
      }

      return result;
    } catch (error: any) {
      const errorMessage = error.message || 'Upload failed';
      setUploadStatus({
        success: false,
        message: errorMessage
      });
      return { success: false, error: errorMessage };
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = async (imagePath: string) => {
    if (!user?.id) return;

    try {
      const newImages = uploadedImages.filter(img => img !== imagePath);
      setUploadedImages(newImages);
      
      // Update database
      await updateSpiritualAnalysisImages(user.id, analysisType, newImages);
      onImagesUpdated?.(newImages);
      
      setUploadStatus({
        success: true,
        message: 'Image removed successfully!'
      });
    } catch (error: any) {
      setUploadStatus({
        success: false,
        message: error.message || 'Failed to remove image'
      });
    }
  };

  const IconComponent = config.icon;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
            <IconComponent className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {config.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {config.description}
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
          Guidelines for best results:
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          {config.instructions.map((instruction, index) => (
            <li key={index} className="flex items-start">
              <span className="mr-2">•</span>
              <span>{instruction}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div className={`p-3 rounded-lg border ${
          uploadStatus.success
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-center">
            {uploadStatus.success ? (
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
            )}
            <span className={`text-sm ${
              uploadStatus.success
                ? 'text-green-700 dark:text-green-300'
                : 'text-red-700 dark:text-red-300'
            }`}>
              {uploadStatus.message}
            </span>
          </div>
        </div>
      )}

      {/* Current Images */}
      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
            Uploaded Images ({uploadedImages.length}/{config.maxFiles})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {uploadedImages.map((imagePath, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
                <button
                  onClick={() => removeImage(imagePath)}
                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Area */}
      {uploadedImages.length < config.maxFiles && (
        <FileUpload
          onUpload={handleFileUpload}
          acceptedTypes={config.acceptedTypes}
          maxSizeBytes={10 * 1024 * 1024} // 10MB
          multiple={false}
          placeholder={`Upload ${analysisType} image (${uploadedImages.length}/${config.maxFiles})`}
          showPreview={false}
          disabled={isUploading}
          className="border-dashed border-2 border-purple-300 dark:border-purple-600 hover:border-purple-400 dark:hover:border-purple-500"
        />
      )}

      {/* Upload Limit Notice */}
      {uploadedImages.length >= config.maxFiles && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
          <p className="text-sm text-amber-700 dark:text-amber-300">
            You've reached the maximum number of images for {config.title.toLowerCase()} ({config.maxFiles}). 
            Remove existing images to upload new ones.
          </p>
        </div>
      )}

      {/* Analysis Status */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              Analysis Status
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {uploadedImages.length > 0 
                ? `${uploadedImages.length} image(s) uploaded - Analysis pending`
                : 'No images uploaded yet'
              }
            </p>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            uploadedImages.length > 0
              ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`}>
            {uploadedImages.length > 0 ? 'Pending' : 'Not Started'}
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
        <p className="font-medium mb-1">Privacy & Security:</p>
        <p>
          Your {analysisType} images are stored securely and are only accessible to you and authorized analysts. 
          Images are encrypted and protected by our privacy policies. You can delete them at any time.
        </p>
      </div>
    </div>
  );
};

export default SpiritualAnalysisUpload;
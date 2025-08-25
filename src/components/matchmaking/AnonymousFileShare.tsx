// HeartConnect Anonymous File Share Component
// Component for sharing files anonymously through pair codes

import React, { useState, useEffect } from 'react';
import { Share2, Download, Clock, Eye, Copy, Link, FileText, Image, Film, Music, File, Trash2 } from 'lucide-react';
import { uploadAnonymousShare, createAnonymousFileShare, storageService } from '../../lib/storage';
import { useAuth } from '../../contexts/AuthContext';
import FileUpload from '../common/FileUpload';
import * as database from '../../lib/database';
import type { UploadResult } from '../../lib/storage';

interface AnonymousFileShareProps {
  className?: string;
}

interface AnonymousShare {
  id: string;
  access_token: string;
  file_path: string;
  original_filename: string;
  file_size_bytes: number;
  mime_type: string;
  download_count: number;
  download_limit: number;
  expires_at: string;
  created_at: string;
}

const AnonymousFileShare: React.FC<AnonymousFileShareProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [shares, setShares] = useState<AnonymousShare[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadStatus, setUploadStatus] = useState<{
    success: boolean;
    message?: string;
    shareToken?: string;
  } | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadUserShares();
    }
  }, [user?.id]);

  const loadUserShares = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const userShares = await database.getUserAnonymousShares(user.id);
      setShares(userShares);
    } catch (error) {
      console.error('Failed to load shares:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="w-5 h-5 text-blue-500" />;
    if (mimeType.startsWith('video/')) return <Film className="w-5 h-5 text-purple-500" />;
    if (mimeType.startsWith('audio/')) return <Music className="w-5 h-5 text-green-500" />;
    if (mimeType.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />;
    return <File className="w-5 h-5 text-gray-500" />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimeRemaining = (expiresAt: string): string => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h`;
    return '<1h';
  };

  const handleFileUpload = async (file: File): Promise<UploadResult> => {
    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    setIsUploading(true);
    setUploadStatus(null);

    try {
      // Upload file to storage
      const uploadResult = await uploadAnonymousShare(file, user.id);
      
      if (uploadResult.success) {
        // Create anonymous share record
        const shareToken = await createAnonymousFileShare(user.id, uploadResult, 24, 100);
        
        setUploadStatus({
          success: true,
          message: 'File uploaded and share link created!',
          shareToken
        });

        // Reload shares
        await loadUserShares();
      }

      return uploadResult;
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

  const copyShareLink = (token: string) => {
    const shareUrl = `${window.location.origin}/share/${token}`;
    navigator.clipboard.writeText(shareUrl);
    // Could add a toast notification here
  };

  const deleteShare = async (shareId: string, filePath: string) => {
    try {
      // Delete from storage
      await storageService.deleteFile('anonymous-shares', filePath);
      
      // Delete from database
      await database.deleteAnonymousShare(shareId);
      
      // Reload shares
      await loadUserShares();
    } catch (error) {
      console.error('Failed to delete share:', error);
    }
  };

  const extendExpiry = async (shareId: string, additionalHours: number) => {
    try {
      await database.extendAnonymousShareExpiry(shareId, additionalHours);
      await loadUserShares();
    } catch (error) {
      console.error('Failed to extend expiry:', error);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
          <Share2 className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Anonymous File Sharing
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Share files anonymously with temporary links
          </p>
        </div>
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div className={`p-4 rounded-lg border ${
          uploadStatus.success
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
        }`}>
          <p className={`text-sm ${
            uploadStatus.success
              ? 'text-green-700 dark:text-green-300'
              : 'text-red-700 dark:text-red-300'
          }`}>
            {uploadStatus.message}
          </p>
          {uploadStatus.success && uploadStatus.shareToken && (
            <div className="mt-3 flex items-center space-x-2">
              <input
                type="text"
                value={`${window.location.origin}/share/${uploadStatus.shareToken}`}
                readOnly
                className="flex-1 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-2 py-1"
              />
              <button
                onClick={() => copyShareLink(uploadStatus.shareToken!)}
                className="text-green-600 hover:text-green-700 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* File Upload */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
          Upload File to Share
        </h4>
        <FileUpload
          onUpload={handleFileUpload}
          acceptedTypes={[
            'image/jpeg', 'image/png', 'image/webp',
            'application/pdf', 'text/plain',
            'audio/mpeg', 'video/mp4', 'video/webm'
          ]}
          maxSizeBytes={20 * 1024 * 1024} // 20MB
          multiple={false}
          placeholder="Select file to share anonymously"
          showPreview={false}
          disabled={isUploading}
        />
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          <p>• Files expire after 24 hours automatically</p>
          <p>• Maximum 100 downloads per file</p>
          <p>• Files are accessible via anonymous links only</p>
          <p>• No personal information is attached to shared files</p>
        </div>
      </div>

      {/* Active Shares */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-md font-medium text-gray-900 dark:text-white">
            Your Anonymous Shares ({shares.length})
          </h4>
        </div>

        {isLoading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Loading shares...</p>
          </div>
        ) : shares.length === 0 ? (
          <div className="p-6 text-center">
            <Share2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No anonymous shares yet. Upload a file to create your first share.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {shares.map((share) => (
              <div key={share.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    {getFileIcon(share.mime_type)}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {share.original_filename}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>{formatFileSize(share.file_size_bytes)}</span>
                        <span className="flex items-center">
                          <Download className="w-3 h-3 mr-1" />
                          {share.download_count}/{share.download_limit}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTimeRemaining(share.expires_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => copyShareLink(share.access_token)}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
                      title="Copy share link"
                    >
                      <Link className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => extendExpiry(share.id, 24)}
                      className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 p-1"
                      title="Extend by 24 hours"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => deleteShare(share.id, share.file_path)}
                      className="text-red-400 hover:text-red-600 dark:hover:text-red-300 p-1"
                      title="Delete share"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Share Link */}
                <div className="mt-3 flex items-center space-x-2 bg-gray-50 dark:bg-gray-700/50 rounded p-2">
                  <input
                    type="text"
                    value={`${window.location.origin}/share/${share.access_token}`}
                    readOnly
                    className="flex-1 text-xs bg-transparent border-none outline-none text-gray-600 dark:text-gray-400"
                  />
                  <button
                    onClick={() => copyShareLink(share.access_token)}
                    className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Usage Guidelines */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
        <h5 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
          Anonymous Sharing Guidelines
        </h5>
        <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Files are completely anonymous - no personal information is attached</li>
          <li>• Share links expire automatically for security</li>
          <li>• Only share appropriate content that complies with our community guidelines</li>
          <li>• Recipients cannot see who shared the file</li>
          <li>• You can manage and delete your shares at any time</li>
        </ul>
      </div>
    </div>
  );
};

export default AnonymousFileShare;
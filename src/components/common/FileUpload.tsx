// HeartConnect File Upload Component
// Reusable file upload component with drag & drop, preview, and progress

import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Image, FileText, Film, Music, File, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { formatFileSize, isImageFile, isVideoFile, isAudioFile, generateImageThumbnail } from '../../lib/storage';
import type { UploadResult } from '../../lib/storage';

interface FileUploadProps {
  onUpload: (file: File) => Promise<UploadResult>;
  acceptedTypes?: string[];
  maxSizeBytes?: number;
  bucket?: string;
  folder?: string;
  multiple?: boolean;
  className?: string;
  placeholder?: string;
  showPreview?: boolean;
  disabled?: boolean;
  onSuccess?: (result: UploadResult) => void;
  onError?: (error: string) => void;
}

interface FilePreview {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  result?: UploadResult;
  error?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  acceptedTypes = [],
  maxSizeBytes,
  multiple = false,
  className = '',
  placeholder = 'Click to upload or drag and drop files',
  showPreview = true,
  disabled = false,
  onSuccess,
  onError
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [files, setFiles] = useState<FilePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getFileIcon = (file: File) => {
    if (isImageFile(file)) return <Image className="h-8 w-8 text-blue-500" />;
    if (isVideoFile(file)) return <Film className="h-8 w-8 text-purple-500" />;
    if (isAudioFile(file)) return <Music className="h-8 w-8 text-green-500" />;
    if (file.type.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    return <File className="h-8 w-8 text-gray-500" />;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'uploading':
        return <Loader className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Check file size
    if (maxSizeBytes && file.size > maxSizeBytes) {
      return {
        valid: false,
        error: `File size (${formatFileSize(file.size)}) exceeds limit (${formatFileSize(maxSizeBytes)})`
      };
    }

    // Check file type
    if (acceptedTypes.length > 0 && !acceptedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} not allowed`
      };
    }

    return { valid: true };
  };

  const generatePreview = async (file: File): Promise<string | undefined> => {
    if (isImageFile(file)) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
    }
    return undefined;
  };

  const uploadFile = async (filePreview: FilePreview) => {
    try {
      // Update status to uploading
      setFiles(prevFiles =>
        prevFiles.map(f =>
          f.id === filePreview.id
            ? { ...f, status: 'uploading' as const, progress: 0 }
            : f
        )
      );

      // Upload the file
      const result = await onUpload(filePreview.file);

      if (result.success) {
        setFiles(prevFiles =>
          prevFiles.map(f =>
            f.id === filePreview.id
              ? { ...f, status: 'success' as const, progress: 100, result }
              : f
          )
        );
        onSuccess?.(result);
      } else {
        setFiles(prevFiles =>
          prevFiles.map(f =>
            f.id === filePreview.id
              ? { ...f, status: 'error' as const, progress: 0, error: result.error }
              : f
          )
        );
        onError?.(result.error || 'Upload failed');
      }
    } catch (error: any) {
      setFiles(prevFiles =>
        prevFiles.map(f =>
          f.id === filePreview.id
            ? { ...f, status: 'error' as const, progress: 0, error: error.message }
            : f
        )
      );
      onError?.(error.message || 'Upload failed');
    }
  };

  const processFiles = async (fileList: FileList | File[]) => {
    const filesToProcess = Array.from(fileList);
    const newFiles: FilePreview[] = [];

    for (const file of filesToProcess) {
      const validation = validateFile(file);
      const fileId = `${Date.now()}-${Math.random()}`;

      if (validation.valid) {
        const preview = await generatePreview(file);
        const filePreview: FilePreview = {
          file,
          id: fileId,
          preview,
          status: 'pending',
          progress: 0
        };

        newFiles.push(filePreview);
      } else {
        const errorPreview: FilePreview = {
          file,
          id: fileId,
          status: 'error',
          progress: 0,
          error: validation.error
        };

        newFiles.push(errorPreview);
        onError?.(validation.error || 'File validation failed');
      }
    }

    if (multiple) {
      setFiles(prevFiles => [...prevFiles, ...newFiles]);
    } else {
      setFiles(newFiles);
    }

    // Auto-upload valid files
    for (const filePreview of newFiles) {
      if (filePreview.status === 'pending') {
        await uploadFile(filePreview);
      }
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      processFiles(droppedFiles);
    }
  }, [disabled]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      processFiles(selectedFiles);
    }
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (fileId: string) => {
    setFiles(prevFiles => prevFiles.filter(f => f.id !== fileId));
  };

  const retryUpload = (fileId: string) => {
    const filePreview = files.find(f => f.id === fileId);
    if (filePreview) {
      uploadFile(filePreview);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 transition-all duration-200
          ${isDragOver 
            ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />

        <div className="text-center">
          <Upload className={`mx-auto h-12 w-12 mb-4 ${isDragOver ? 'text-blue-500' : 'text-gray-400'}`} />
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {placeholder}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {acceptedTypes.length > 0 && `Supported formats: ${acceptedTypes.map(type => type.split('/')[1]).join(', ')}`}
            {maxSizeBytes && ` • Max size: ${formatFileSize(maxSizeBytes)}`}
          </p>
        </div>
      </div>

      {/* File Previews */}
      {showPreview && files.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
            {multiple ? 'Uploaded Files' : 'Upload Status'}
          </h4>
          <div className="space-y-2">
            {files.map((filePreview) => (
              <div
                key={filePreview.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    {/* File Icon or Image Preview */}
                    {filePreview.preview ? (
                      <img
                        src={filePreview.preview}
                        alt="Preview"
                        className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="flex-shrink-0">
                        {getFileIcon(filePreview.file)}
                      </div>
                    )}

                    {/* File Info */}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {filePreview.file.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(filePreview.file.size)}
                      </p>
                      {filePreview.status === 'success' && filePreview.result?.publicUrl && (
                        <a
                          href={filePreview.result.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400"
                        >
                          View file
                        </a>
                      )}
                      {filePreview.error && (
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                          {filePreview.error}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status and Actions */}
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    {getStatusIcon(filePreview.status)}
                    
                    {filePreview.status === 'error' && (
                      <button
                        onClick={() => retryUpload(filePreview.id)}
                        className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 px-2 py-1 rounded border border-blue-200 hover:border-blue-300"
                      >
                        Retry
                      </button>
                    )}
                    
                    <button
                      onClick={() => removeFile(filePreview.id)}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                {filePreview.status === 'uploading' && (
                  <div className="mt-3">
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${filePreview.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
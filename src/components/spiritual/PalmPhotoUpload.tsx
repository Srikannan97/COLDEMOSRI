import React, { useState, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Upload,
  X,
  CheckCircle,
  AlertTriangle,
  Hand,
  ArrowRight,
  ArrowLeft,
  Eye,
  RefreshCw,
  Download,
  Sparkles
} from 'lucide-react';

interface PalmPhoto {
  id: string;
  type: 'left' | 'right';
  file: File;
  preview: string;
  analysisStatus: 'pending' | 'analyzing' | 'completed' | 'failed';
}

const PalmPhotoUpload: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState<'guide' | 'capture' | 'review' | 'upload'>('guide');
  const [palmPhotos, setPalmPhotos] = useState<PalmPhoto[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturingHand, setCapturingHand] = useState<'left' | 'right'>('left');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const coupleId = searchParams.get('couple');
  const partnerLabel = searchParams.get('label');

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: { ideal: 'environment' }, // Prefer back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setIsCapturing(true);
    } catch (error) {
      console.error('Camera access failed:', error);
      alert('Camera access failed. Please ensure you have given permission and try again.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      context?.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `${capturingHand}-palm.jpg`, { type: 'image/jpeg' });
          const preview = URL.createObjectURL(blob);
          
          const newPhoto: PalmPhoto = {
            id: Date.now().toString(),
            type: capturingHand,
            file,
            preview,
            analysisStatus: 'pending'
          };
          
          setPalmPhotos(prev => {
            const filtered = prev.filter(p => p.type !== capturingHand);
            return [...filtered, newPhoto];
          });
        }
      }, 'image/jpeg', 0.9);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, handType: 'left' | 'right') => {
    const file = event.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      const newPhoto: PalmPhoto = {
        id: Date.now().toString(),
        type: handType,
        file,
        preview,
        analysisStatus: 'pending'
      };
      
      setPalmPhotos(prev => {
        const filtered = prev.filter(p => p.type !== handType);
        return [...filtered, newPhoto];
      });
    }
  };

  const removePhoto = (id: string) => {
    setPalmPhotos(prev => prev.filter(p => p.id !== id));
  };

  const handleUploadAndAnalyze = async () => {
    setIsUploading(true);
    try {
      // Upload photos to Supabase Storage
      // Trigger AI analysis via Anthropic API
      // Update analysis status
      
      // Mock upload process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPalmPhotos(prev => prev.map(photo => ({
        ...photo,
        analysisStatus: 'analyzing'
      })));
      
      // Navigate to dashboard or next step
      navigate(`/dashboard?couple=${coupleId}&label=${partnerLabel}`);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  if (currentStep === 'guide') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <Hand className="h-16 w-16 text-teal-600 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Palm Photo Upload
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Upload clear photos of both your palms for AI-powered palmistry analysis
            </p>
          </div>

          {/* Photo Guidelines */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              How to Take Perfect Palm Photos
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">✅ Good Photos</h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span>Use bright, natural lighting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span>Keep your palm flat and fingers slightly spread</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span>Ensure all palm lines are clearly visible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span>Hold camera steady and close enough to see details</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">❌ Avoid These</h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>Blurry or out-of-focus images</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>Too much shadow or poor lighting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>Palm too far from camera</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>Fingers closed or curled</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start gap-4">
                <Sparkles className="h-6 w-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-amber-900 mb-2">
                    AI Analysis Privacy
                  </h4>
                  <p className="text-sm text-amber-800">
                    Your palm photos are securely encrypted and only used for your personal palmistry analysis. 
                    You can delete them at any time from your account settings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setCurrentStep('capture')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Camera className="h-5 w-5" />
              Start Photo Capture
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'capture') {
    return (
      <div className="min-h-screen bg-gray-900">
        {/* Camera Interface */}
        <div className="relative">
          <div className="absolute top-4 left-4 z-20">
            <button
              onClick={() => setCurrentStep('guide')}
              className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>

          <div className="absolute top-4 right-4 z-20">
            <button
              onClick={stopCamera}
              className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Camera View */}
          <div className="relative h-screen">
            {!isCapturing ? (
              <div className="flex items-center justify-center h-full bg-gray-800">
                <button
                  onClick={startCamera}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-lg font-semibold flex items-center gap-2"
                >
                  <Camera className="h-6 w-6" />
                  Start Camera
                </button>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                
                {/* Palm Guidance Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-4 border-white/50 rounded-3xl w-80 h-96 flex items-center justify-center">
                    <div className="text-white text-center">
                      <Hand className="h-12 w-12 mx-auto mb-2" />
                      <p className="text-lg font-semibold">Position Your {capturingHand} Palm</p>
                      <p className="text-sm">Keep steady and ensure lines are visible</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Controls */}
          {isCapturing && (
            <div className="absolute bottom-8 left-0 right-0">
              <div className="flex items-center justify-center gap-8">
                {/* Hand Selector */}
                <div className="flex bg-black/50 rounded-full p-1">
                  <button
                    onClick={() => setCapturingHand('left')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      capturingHand === 'left'
                        ? 'bg-teal-600 text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Left Palm
                  </button>
                  <button
                    onClick={() => setCapturingHand('right')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      capturingHand === 'right'
                        ? 'bg-teal-600 text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    Right Palm
                  </button>
                </div>

                {/* Capture Button */}
                <button
                  onClick={capturePhoto}
                  className="w-16 h-16 bg-white rounded-full border-4 border-gray-300 hover:border-teal-400 transition-colors flex items-center justify-center"
                >
                  <div className="w-12 h-12 bg-white rounded-full border-2 border-gray-400"></div>
                </button>

                {/* Upload Alternative */}
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => handleFileUpload(e, capturingHand)}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <Upload className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Photo Previews */}
              {palmPhotos.length > 0 && (
                <div className="flex justify-center gap-4 mt-6">
                  {palmPhotos.map((photo) => (
                    <div key={photo.id} className="relative">
                      <img
                        src={photo.preview}
                        alt={`${photo.type} palm`}
                        className="w-20 h-24 object-cover rounded-lg border-2 border-white/50"
                      />
                      <button
                        onClick={() => removePhoto(photo.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Continue Button */}
              {palmPhotos.length >= 2 && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={() => {
                      stopCamera();
                      setCurrentStep('review');
                    }}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"
                  >
                    Review Photos
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  if (currentStep === 'review') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <Eye className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Review Your Palm Photos
            </h1>
            <p className="text-gray-600">
              Make sure both photos show clear palm lines for accurate analysis
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {['left', 'right'].map((hand) => {
              const photo = palmPhotos.find(p => p.type === hand);
              return (
                <div key={hand} className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
                    {hand} Palm
                  </h3>
                  
                  {photo ? (
                    <div className="relative">
                      <img
                        src={photo.preview}
                        alt={`${hand} palm`}
                        className="w-full h-80 object-cover rounded-lg"
                      />
                      <div className="flex justify-center gap-2 mt-4">
                        <button
                          onClick={() => removePhoto(photo.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                        >
                          <X className="h-4 w-4" />
                          Remove
                        </button>
                        <button
                          onClick={() => {
                            setCapturingHand(hand as 'left' | 'right');
                            setCurrentStep('capture');
                          }}
                          className="bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Retake
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-80 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Hand className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500 mb-4">No photo captured</p>
                        <button
                          onClick={() => {
                            setCapturingHand(hand as 'left' | 'right');
                            setCurrentStep('capture');
                          }}
                          className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          Take Photo
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => setCurrentStep('capture')}
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4 inline mr-2" />
              Back to Camera
            </button>
            
            <button
              onClick={handleUploadAndAnalyze}
              disabled={palmPhotos.length < 2 || isUploading}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Upload & Analyze
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default PalmPhotoUpload;
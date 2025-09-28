import React, { useRef, useEffect, useState } from 'react';
import { Camera, Target, Loader, CheckCircle, AlertTriangle } from 'lucide-react';

interface HandDetectionCameraProps {
  hand: 'left' | 'right';
  onCapture: (file: File) => void;
  onCancel: () => void;
}

interface HandLandmarks {
  landmarks: Array<{ x: number; y: number; z: number }>;
  handedness: string;
  confidence: number;
}

const HandDetectionCamera: React.FC<HandDetectionCameraProps> = ({
  hand,
  onCapture,
  onCancel
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [handDetected, setHandDetected] = useState(false);
  const [handsModel, setHandsModel] = useState<any>(null);
  const [palmBounds, setPalmBounds] = useState<{x: number, y: number, width: number, height: number} | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');

  // Initialize MediaPipe Hands
  useEffect(() => {
    const initializeHandDetection = async () => {
      try {
        console.log('🤖 Initializing MediaPipe hand detection...');

        // Dynamically import MediaPipe (it's a large library)
        const { Hands } = await import('@mediapipe/hands');
        console.log('✅ MediaPipe Hands loaded successfully');

        const hands = new Hands({
          locateFile: (file: string) => {
            const url = `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            console.log('📁 Loading MediaPipe file:', url);
            return url;
          }
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,  // Use lighter model for better performance
          minDetectionConfidence: 0.3,  // Lower threshold for easier detection
          minTrackingConfidence: 0.3,   // Lower threshold for easier tracking
          selfieMode: false  // Disable selfie mode for back camera
        });

        console.log('⚙️ MediaPipe options set');

        hands.onResults(onHandDetectionResults);
        setHandsModel(hands);

        console.log('🎯 Hand detection model initialized');

        // Start camera
        await startCamera();
      } catch (error) {
        console.error('❌ Failed to initialize hand detection:', error);
        setError('Failed to initialize hand detection. MediaPipe may be blocked or unavailable.');

        // Enable fallback mode and start camera
        console.log('🔄 Enabling fallback mode due to MediaPipe failure');
        setFallbackMode(true);
        await startCamera();
      }
    };

    initializeHandDetection();

    // Enable fallback mode after 10 seconds if no hands detected
    const fallbackTimer = setTimeout(() => {
      if (!handDetected && !fallbackMode) {
        console.log('⏰ No hands detected in 10 seconds, enabling fallback mode');
        setFallbackMode(true);
        setHandDetected(true); // Allow capture in fallback mode
        setDebugInfo('Fallback mode: Position hand in center and capture manually');
      }
    }, 10000);

    return () => {
      clearTimeout(fallbackTimer);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [handDetected, fallbackMode]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setIsLoading(false);
          startHandDetection();
        };
      }
    } catch (error) {
      console.error('Camera access failed:', error);
      setError('Camera access denied. Please enable camera permissions.');
      setIsLoading(false);
    }
  };

  const startHandDetection = () => {
    if (!handsModel || !videoRef.current) {
      console.log('⚠️ Cannot start hand detection:', {
        handsModel: !!handsModel,
        videoRef: !!videoRef.current
      });
      return;
    }

    console.log('🎥 Starting hand detection loop...');

    const detectHands = async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        try {
          await handsModel.send({ image: videoRef.current });
        } catch (error) {
          console.error('❌ Error in hand detection:', error);
        }
      }
      requestAnimationFrame(detectHands);
    };

    detectHands();
  };

  const onHandDetectionResults = (results: any) => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Debug logging
    console.log('Detection results:', {
      hasLandmarks: !!(results.multiHandLandmarks && results.multiHandLandmarks.length > 0),
      landmarkCount: results.multiHandLandmarks?.length || 0,
      handedness: results.multiHandedness?.map((h: any) => h.label) || [],
      requestedHand: hand
    });

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      const handedness = results.multiHandedness[0].label.toLowerCase();

      // For debugging: Accept any hand initially, then check correctness
      console.log(`Detected ${handedness} hand, requested: ${hand}`);

      // Handle MediaPipe hand detection labeling for front-facing camera
      // MediaPipe labels are from the viewer's perspective (mirrored)
      // When user shows their right hand to camera, MediaPipe detects it as "Left"
      // When user shows their left hand to camera, MediaPipe detects it as "Right"
      const isCorrectHand = (hand === 'left' && handedness === 'right') ||
                           (hand === 'right' && handedness === 'left');

      setHandDetected(isCorrectHand);

      if (isCorrectHand) {
        // Calculate palm bounding box
        const palmBounds = calculatePalmBounds(landmarks, canvas.width, canvas.height);
        setPalmBounds(palmBounds);

        // Draw hand detection overlay
        drawHandOverlay(ctx, landmarks, canvas.width, canvas.height, palmBounds);
      } else {
        setHandDetected(false);
        setPalmBounds(null);

        // Draw wrong hand indicator
        ctx.fillStyle = 'rgba(255, 255, 0, 0.3)'; // Yellow for wrong hand
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(
          `Wrong hand detected (${handedness}). Show ${hand} hand`,
          canvas.width / 2,
          canvas.height / 2
        );
      }
    } else {
      setHandDetected(false);
      setPalmBounds(null);

      // Draw "no hand detected" message with debugging info
      ctx.fillStyle = 'rgba(255, 165, 0, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'white';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Position your ${hand} hand in the frame`,
        canvas.width / 2,
        canvas.height / 2 - 20
      );

      // Add debug info
      ctx.font = '16px Arial';
      ctx.fillText(
        'Ensure good lighting and clear background',
        canvas.width / 2,
        canvas.height / 2 + 20
      );
    }
  };

  const calculatePalmBounds = (landmarks: any[], width: number, height: number) => {
    // Key palm landmarks for bounding box
    const palmLandmarkIndices = [0, 1, 2, 5, 9, 13, 17]; // Wrist and key palm points

    let minX = width, minY = height, maxX = 0, maxY = 0;

    palmLandmarkIndices.forEach(index => {
      const landmark = landmarks[index];
      const x = landmark.x * width;
      const y = landmark.y * height;

      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });

    // Add padding for better palm capture
    const padding = 50;
    return {
      x: Math.max(0, minX - padding),
      y: Math.max(0, minY - padding),
      width: Math.min(width, maxX - minX + (padding * 2)),
      height: Math.min(height, maxY - minY + (padding * 2))
    };
  };

  const drawHandOverlay = (
    ctx: CanvasRenderingContext2D,
    landmarks: any[],
    width: number,
    height: number,
    palmBounds: { x: number; y: number; width: number; height: number }
  ) => {
    // Draw palm bounding box
    ctx.strokeStyle = '#10B981'; // Green
    ctx.lineWidth = 3;
    ctx.strokeRect(palmBounds.x, palmBounds.y, palmBounds.width, palmBounds.height);

    // Draw palm area highlight
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.fillRect(palmBounds.x, palmBounds.y, palmBounds.width, palmBounds.height);

    // Draw confidence indicator
    ctx.fillStyle = '#10B981';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('✓ Palm detected', palmBounds.x, palmBounds.y - 10);
  };

  const captureOptimizedPalmPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const captureCanvas = document.createElement('canvas');
    const ctx = captureCanvas.getContext('2d');

    if (!ctx) return;

    if (fallbackMode || !palmBounds) {
      // Fallback mode: capture center region of video
      const centerX = video.videoWidth * 0.2;
      const centerY = video.videoHeight * 0.2;
      const width = video.videoWidth * 0.6;
      const height = video.videoHeight * 0.6;

      captureCanvas.width = width;
      captureCanvas.height = height;

      ctx.drawImage(
        video,
        centerX, centerY, width, height,
        0, 0, width, height
      );

      console.log('📸 Captured in fallback mode');
    } else {
      // Normal mode: use detected palm bounds
      captureCanvas.width = palmBounds.width;
      captureCanvas.height = palmBounds.height;

      ctx.drawImage(
        video,
        palmBounds.x, palmBounds.y, palmBounds.width, palmBounds.height,
        0, 0, palmBounds.width, palmBounds.height
      );

      // Apply background masking if hand landmarks are available
      if (handsModel && !fallbackMode) {
        applyBackgroundMask(ctx, captureCanvas.width, captureCanvas.height);
      }

      console.log('📸 Captured with AI detection');
    }

    // Convert to blob and create file
    captureCanvas.toBlob((blob) => {
      if (blob) {
        const mode = fallbackMode ? 'manual' : 'ai-detected';
        const file = new File([blob], `${hand}-palm-${mode}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
      }
    }, 'image/jpeg', 0.95);
  };

  const applyBackgroundMask = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Simple background blur/fade for now
    // In a more advanced implementation, we could use hand segmentation
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Apply subtle background blur effect around edges
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % width;
      const y = Math.floor(i / 4 / width);

      // Calculate distance from center (rough hand masking)
      const centerX = width / 2;
      const centerY = height / 2;
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
      const maxDistance = Math.min(width, height) / 2;

      if (distance > maxDistance * 0.7) {
        // Fade out background
        const fadeAmount = (distance - maxDistance * 0.7) / (maxDistance * 0.3);
        data[i] = data[i] * (1 - fadeAmount * 0.5);     // R
        data[i + 1] = data[i + 1] * (1 - fadeAmount * 0.5); // G
        data[i + 2] = data[i + 2] * (1 - fadeAmount * 0.5); // B
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Camera Error</h3>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <button
              onClick={onCancel}
              className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Use File Upload Instead
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-center gap-2">
            <Target className="h-5 w-5 text-teal-600" />
            Smart Palm Capture - {hand === 'left' ? 'Left' : 'Right'} Hand
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            AI will detect and extract your palm automatically
          </p>
        </div>

        <div className="relative bg-black rounded-lg overflow-hidden mb-4">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <Loader className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p>Initializing AI hand detection...</p>
              </div>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-80 object-cover"
          />

          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Detection status indicator */}
          <div className="absolute top-4 left-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
              handDetected
                ? (fallbackMode ? 'bg-blue-500 text-white' : 'bg-green-500 text-white')
                : 'bg-yellow-500 text-white'
            }`}>
              {handDetected ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  {fallbackMode ? 'Manual Mode' : 'Palm Ready'}
                </>
              ) : (
                <>
                  <Target className="h-4 w-4" />
                  Show {hand} hand
                </>
              )}
            </div>
          </div>

          {/* Debug info */}
          {debugInfo && (
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-blue-500 text-white px-3 py-2 rounded-lg text-sm">
                {debugInfo}
              </div>
            </div>
          )}

          {/* Fallback mode center guide */}
          {fallbackMode && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border-2 border-blue-500 border-dashed rounded-lg w-64 h-48 bg-blue-500 bg-opacity-10">
                <div className="flex items-center justify-center h-full text-blue-500 font-medium">
                  Position hand here
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={captureOptimizedPalmPhoto}
            disabled={!handDetected && !fallbackMode}
            className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Camera className="h-4 w-4" />
            {fallbackMode ? 'Capture Manual' : 'Capture Palm'}
          </button>
        </div>

        <div className="mt-4 text-xs text-gray-500 text-center">
          {fallbackMode ? (
            <p>🔄 Manual mode active. Position your {hand} hand in the dashed area and capture when ready.</p>
          ) : (
            <p>💡 Position your {hand} hand clearly in the frame. AI will automatically detect and crop your palm.</p>
          )}
          {error && (
            <p className="text-red-500 mt-1">⚠️ {error}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HandDetectionCamera;
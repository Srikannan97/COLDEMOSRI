import React, { useState, useCallback, useRef } from 'react';
import { Hand, Upload, Camera, CheckCircle, AlertCircle, Loader, Image, FileText, Star } from 'lucide-react';
import { palmistryAnalysisService } from '../../services/palmistryAnalysis';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';

interface HandPhoto {
  file: File;
  preview: string;
  handType: 'left' | 'right';
}

interface QuestionnaireData {
  handShape: 'square' | 'rectangular' | 'pointed' | 'mixed';
  fingerLength: 'short' | 'medium' | 'long';
  palmLines: {
    lifeLine: 'clear' | 'faint' | 'broken' | 'deep';
    heartLine: 'clear' | 'faint' | 'broken' | 'deep';
    headLine: 'clear' | 'faint' | 'broken' | 'deep';
    fateLine: 'clear' | 'faint' | 'broken' | 'absent';
  };
  palmColor: 'pale' | 'pink' | 'red' | 'yellow';
  palmTexture: 'soft' | 'firm' | 'hard' | 'rough';
  dominantHand: 'left' | 'right';
  specialMarks: {
    mounts: string[];
    specialLines: string[];
    marks: string[];
  };
}

interface FormErrors {
  handPhotos?: string;
  questionnaire?: string;
}

export const PalmistryAnalysisForm: React.FC = () => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [handPhotos, setHandPhotos] = useState<HandPhoto[]>([]);
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireData>({
    handShape: 'square',
    fingerLength: 'medium',
    palmLines: {
      lifeLine: 'clear',
      heartLine: 'clear',
      headLine: 'clear',
      fateLine: 'clear'
    },
    palmColor: 'pink',
    palmTexture: 'firm',
    dominantHand: 'right',
    specialMarks: {
      mounts: [],
      specialLines: [],
      marks: []
    }
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'processing' | 'completed' | 'error'>('idle');

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (handPhotos.length === 0) {
      newErrors.handPhotos = 'Please upload at least one hand photo';
    } else if (handPhotos.length > 4) {
      newErrors.handPhotos = 'Maximum 4 hand photos allowed';
    }

    // Validate that we have both hands if multiple photos
    if (handPhotos.length > 1) {
      const hasLeft = handPhotos.some(photo => photo.handType === 'left');
      const hasRight = handPhotos.some(photo => photo.handType === 'right');
      if (!hasLeft || !hasRight) {
        newErrors.handPhotos = 'Please upload photos of both left and right hands';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [handPhotos]);

  const handleFileUpload = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload only image files');
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('Image size should be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
        const newPhoto: HandPhoto = {
          file,
          preview,
          handType: handPhotos.length === 0 ? 'right' : 'left' // Default logic
        };
        
        setHandPhotos(prev => {
          if (prev.length >= 4) {
            toast.error('Maximum 4 photos allowed');
            return prev;
          }
          return [...prev, newPhoto];
        });
      };
      reader.readAsDataURL(file);
    });
  }, [handPhotos.length]);

  const handleRemovePhoto = useCallback((index: number) => {
    setHandPhotos(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleHandTypeChange = useCallback((index: number, handType: 'left' | 'right') => {
    setHandPhotos(prev => prev.map((photo, i) => 
      i === index ? { ...photo, handType } : photo
    ));
  }, []);

  const handleQuestionnaireChange = useCallback((field: string, value: any) => {
    setQuestionnaire(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleSpecialMarkChange = useCallback((category: keyof QuestionnaireData['specialMarks'], values: string[]) => {
    setQuestionnaire(prev => ({
      ...prev,
      specialMarks: {
        ...prev.specialMarks,
        [category]: values
      }
    }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please log in to submit palmistry analysis');
      return;
    }

    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    setStatus('submitting');

    try {
      const result = await palmistryAnalysisService.submitForAnalysis({
        userId: user.id,
        handPhotos: handPhotos.map(photo => ({
          file: photo.file,
          handType: photo.handType
        })),
        questionnaireData: questionnaire
      });

      setAnalysisId(result.analysisId);
      setStatus('processing');
      
      toast.success('Palmistry analysis submitted! Processing in background...');
      
      // Poll for status updates
      const pollInterval = setInterval(async () => {
        try {
          const statusResult = await palmistryAnalysisService.getAnalysisStatus(result.analysisId);
          
          if (statusResult.status === 'completed') {
            setStatus('completed');
            toast.success('Palmistry analysis completed!');
            clearInterval(pollInterval);
          } else if (statusResult.status === 'failed') {
            setStatus('error');
            toast.error('Analysis failed. Please try again.');
            clearInterval(pollInterval);
          }
        } catch (error) {
          console.error('Error polling status:', error);
        }
      }, 5000);

      // Clear polling after 5 minutes max
      setTimeout(() => clearInterval(pollInterval), 300000);

    } catch (error) {
      console.error('Error submitting analysis:', error);
      setStatus('error');
      toast.error('Failed to submit analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setHandPhotos([]);
    setQuestionnaire({
      handShape: 'square',
      fingerLength: 'medium',
      palmLines: {
        lifeLine: 'clear',
        heartLine: 'clear',
        headLine: 'clear',
        fateLine: 'clear'
      },
      palmColor: 'pink',
      palmTexture: 'firm',
      dominantHand: 'right',
      specialMarks: {
        mounts: [],
        specialLines: [],
        marks: []
      }
    });
    setErrors({});
    setStatus('idle');
    setAnalysisId(null);
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'submitting':
      case 'processing':
        return <Loader className="h-5 w-5 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Hand className="h-5 w-5 text-purple-500" />;
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'submitting':
        return 'Uploading your palm photos and questionnaire...';
      case 'processing':
        return 'AI is analyzing your palm features and lines...';
      case 'completed':
        return 'Analysis complete! Check your dashboard for results.';
      case 'error':
        return 'Analysis failed. Please try again.';
      default:
        return 'Upload palm photos and answer questions for comprehensive palm reading';
    }
  };

  const mountOptions = [
    'Jupiter (Index)', 'Saturn (Middle)', 'Apollo (Ring)', 'Mercury (Pinky)',
    'Venus (Thumb)', 'Luna (Outer)', 'Mars Positive', 'Mars Negative'
  ];

  const specialLineOptions = [
    'Marriage Line', 'Travel Line', 'Money Line', 'Health Line',
    'Intuition Line', 'Ring of Solomon', 'Ring of Saturn', 'Girdle of Venus'
  ];

  const markOptions = [
    'Star', 'Cross', 'Triangle', 'Square', 'Circle', 'Island', 'Dot', 'Grille'
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-8 text-white">
          <div className="flex items-center space-x-3">
            {getStatusIcon()}
            <div>
              <h1 className="text-2xl font-bold">Palmistry Analysis</h1>
              <p className="text-amber-100 mt-1">{getStatusMessage()}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-6">
          {status !== 'completed' ? (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Hand Photos Upload Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Camera className="h-5 w-5 text-amber-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Palm Photos</h2>
                </div>
                
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-amber-500 transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Upload clear photos of your palm(s)</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Best results: Good lighting, open palm, all lines visible (Max 4 photos, 10MB each)
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                    disabled={isLoading}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Choose Photos
                  </button>
                </div>

                {/* Photo Preview Grid */}
                {handPhotos.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {handPhotos.map((photo, index) => (
                      <div key={index} className="relative bg-gray-50 rounded-lg p-4">
                        <img
                          src={photo.preview}
                          alt={`Palm photo ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <div className="mt-3 flex items-center justify-between">
                          <select
                            value={photo.handType}
                            onChange={(e) => handleHandTypeChange(index, e.target.value as 'left' | 'right')}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                            disabled={isLoading}
                          >
                            <option value="left">Left Hand</option>
                            <option value="right">Right Hand</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(index)}
                            className="text-red-600 hover:text-red-800 text-sm"
                            disabled={isLoading}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {errors.handPhotos && (
                  <p className="text-red-500 text-sm flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.handPhotos}</span>
                  </p>
                )}
              </div>

              {/* Questionnaire Section */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-amber-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Palm Reading Questionnaire</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Hand Shape */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hand Shape
                    </label>
                    <select
                      value={questionnaire.handShape}
                      onChange={(e) => handleQuestionnaireChange('handShape', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading}
                    >
                      <option value="square">Square (Practical, stable)</option>
                      <option value="rectangular">Rectangular (Intellectual, thoughtful)</option>
                      <option value="pointed">Pointed (Creative, sensitive)</option>
                      <option value="mixed">Mixed (Versatile, adaptable)</option>
                    </select>
                  </div>

                  {/* Finger Length */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Finger Length (relative to palm)
                    </label>
                    <select
                      value={questionnaire.fingerLength}
                      onChange={(e) => handleQuestionnaireChange('fingerLength', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading}
                    >
                      <option value="short">Short (Action-oriented)</option>
                      <option value="medium">Medium (Balanced approach)</option>
                      <option value="long">Long (Detail-oriented, analytical)</option>
                    </select>
                  </div>

                  {/* Palm Color */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Palm Color
                    </label>
                    <select
                      value={questionnaire.palmColor}
                      onChange={(e) => handleQuestionnaireChange('palmColor', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading}
                    >
                      <option value="pale">Pale (Introspective, sensitive)</option>
                      <option value="pink">Pink (Healthy, optimistic)</option>
                      <option value="red">Red (Energetic, passionate)</option>
                      <option value="yellow">Yellow (Intellectual, cautious)</option>
                    </select>
                  </div>

                  {/* Palm Texture */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Palm Texture
                    </label>
                    <select
                      value={questionnaire.palmTexture}
                      onChange={(e) => handleQuestionnaireChange('palmTexture', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading}
                    >
                      <option value="soft">Soft (Sensitive, refined)</option>
                      <option value="firm">Firm (Balanced, practical)</option>
                      <option value="hard">Hard (Strong-willed, determined)</option>
                      <option value="rough">Rough (Active, physical work)</option>
                    </select>
                  </div>

                  {/* Dominant Hand */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dominant Hand
                    </label>
                    <select
                      value={questionnaire.dominantHand}
                      onChange={(e) => handleQuestionnaireChange('dominantHand', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                      disabled={isLoading}
                    >
                      <option value="right">Right Hand</option>
                      <option value="left">Left Hand</option>
                    </select>
                  </div>
                </div>

                {/* Palm Lines */}
                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">Major Palm Lines Visibility</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(questionnaire.palmLines).map(([lineType, visibility]) => (
                      <div key={lineType}>
                        <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                          {lineType.replace(/([A-Z])/g, ' $1').trim()} Line
                        </label>
                        <select
                          value={visibility}
                          onChange={(e) => handleQuestionnaireChange('palmLines', {
                            ...questionnaire.palmLines,
                            [lineType]: e.target.value
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                          disabled={isLoading}
                        >
                          <option value="clear">Clear & Distinct</option>
                          <option value="faint">Faint but Visible</option>
                          <option value="broken">Broken/Fragmented</option>
                          {lineType === 'fateLine' && <option value="absent">Not Visible</option>}
                          {lineType !== 'fateLine' && <option value="deep">Very Deep</option>}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Special Marks */}
                <div className="space-y-4">
                  <h3 className="text-md font-medium text-gray-900">Special Features (if visible)</h3>
                  
                  {/* Mounts */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prominent Mounts
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {mountOptions.map(mount => (
                        <label key={mount} className="flex items-center text-sm">
                          <input
                            type="checkbox"
                            checked={questionnaire.specialMarks.mounts.includes(mount)}
                            onChange={(e) => {
                              const newMounts = e.target.checked
                                ? [...questionnaire.specialMarks.mounts, mount]
                                : questionnaire.specialMarks.mounts.filter(m => m !== mount);
                              handleSpecialMarkChange('mounts', newMounts);
                            }}
                            className="mr-2 text-amber-600 focus:ring-amber-500"
                            disabled={isLoading}
                          />
                          {mount}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Special Lines */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Lines
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {specialLineOptions.map(line => (
                        <label key={line} className="flex items-center text-sm">
                          <input
                            type="checkbox"
                            checked={questionnaire.specialMarks.specialLines.includes(line)}
                            onChange={(e) => {
                              const newLines = e.target.checked
                                ? [...questionnaire.specialMarks.specialLines, line]
                                : questionnaire.specialMarks.specialLines.filter(l => l !== line);
                              handleSpecialMarkChange('specialLines', newLines);
                            }}
                            className="mr-2 text-amber-600 focus:ring-amber-500"
                            disabled={isLoading}
                          />
                          {line}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Marks */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Marks
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {markOptions.map(mark => (
                        <label key={mark} className="flex items-center text-sm">
                          <input
                            type="checkbox"
                            checked={questionnaire.specialMarks.marks.includes(mark)}
                            onChange={(e) => {
                              const newMarks = e.target.checked
                                ? [...questionnaire.specialMarks.marks, mark]
                                : questionnaire.specialMarks.marks.filter(m => m !== mark);
                              handleSpecialMarkChange('marks', newMarks);
                            }}
                            className="mr-2 text-amber-600 focus:ring-amber-500"
                            disabled={isLoading}
                          />
                          {mark}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={isLoading || status === 'processing'}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Hand className="h-4 w-4" />
                      <span>Start Palm Reading</span>
                    </>
                  )}
                </button>
                
                {status !== 'idle' && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* Success State */
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Palm Reading Complete!</h2>
              <p className="text-gray-600 mb-6">
                Your palmistry analysis has been completed and is available in your dashboard.
              </p>
              <div className="flex space-x-4 justify-center">
                <button
                  onClick={() => window.location.href = '/dashboard'}
                  className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 transition-all duration-200"
                >
                  View Results
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                >
                  New Reading
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Status Card */}
      {analysisId && status === 'processing' && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Loader className="h-5 w-5 animate-spin text-amber-500" />
            <div>
              <h3 className="text-amber-900 font-medium">Palm Analysis in Progress</h3>
              <p className="text-amber-700 text-sm">
                Analysis ID: {analysisId}
              </p>
              <p className="text-amber-600 text-xs mt-1">
                This process typically takes 3-6 minutes. You can safely close this page.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Instructions Card */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <Star className="h-5 w-5 text-blue-500 mt-0.5" />
          <div>
            <h3 className="text-blue-900 font-medium mb-2">Tips for Best Results</h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Take photos in good natural light</li>
              <li>• Keep your palm flat and fingers slightly apart</li>
              <li>• Capture all major lines clearly (Life, Heart, Head, Fate)</li>
              <li>• Include both palms if possible for comprehensive reading</li>
              <li>• Answer questionnaire honestly for accurate interpretation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PalmistryAnalysisForm;
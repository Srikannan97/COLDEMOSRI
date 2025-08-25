import React, { useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Star, BookOpen, Download } from 'lucide-react';

interface Workshop {
  id: string;
  title: string;
  expert_name: string;
  expert_credentials: string;
  recording_url: string;
  materials_url?: string;
  duration_minutes: number;
  scheduled_at: string;
  description: string;
  rating: number;
  review_count: number;
}

interface WorkshopViewerProps {
  workshop: Workshop;
  onClose: () => void;
}

export default function WorkshopViewer({ workshop, onClose }: WorkshopViewerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState('');

  const handleRatingSubmit = async () => {
    // TODO: Implement rating submission
    console.log('Rating submitted:', { rating: userRating, review: userReview });
    setShowReviewForm(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gray-50">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 mb-1">{workshop.title}</h2>
            <p className="text-gray-600">
              {workshop.expert_name} • {formatDate(workshop.scheduled_at)}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {workshop.materials_url && (
              <a
                href={workshop.materials_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Materials
              </a>
            )}
            
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-2"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Video Player */}
          <div className="flex-1 flex flex-col bg-black">
            <div className="flex-1 flex items-center justify-center relative">
              {/* Placeholder for video player - in a real implementation, you'd use a proper video player */}
              <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Play className="h-8 w-8 ml-1" />
                  </div>
                  <p className="text-lg">Workshop Recording</p>
                  <p className="text-gray-400">{workshop.duration_minutes} minutes</p>
                </div>
              </div>

              {/* Video Controls */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center hover:bg-opacity-30 transition-colors"
                    >
                      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-1" />}
                    </button>
                    
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-white hover:bg-opacity-20 rounded transition-colors"
                    >
                      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </button>

                    <span className="text-sm">00:00 / {Math.floor(workshop.duration_minutes / 60)}:{(workshop.duration_minutes % 60).toString().padStart(2, '0')}</span>
                  </div>

                  <button className="w-8 h-8 flex items-center justify-center hover:bg-white hover:bg-opacity-20 rounded transition-colors">
                    <Maximize className="h-5 w-5" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-white bg-opacity-20 rounded-full h-1 mt-4">
                  <div className="bg-blue-500 h-1 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 bg-gray-50 border-l overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Expert Info */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">About the Expert</h3>
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                    {workshop.expert_name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{workshop.expert_name}</p>
                    <p className="text-sm text-gray-600">{workshop.expert_credentials}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Workshop Description</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{workshop.description}</p>
              </div>

              {/* Rating */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">Community Rating</h3>
                  {!showReviewForm && (
                    <button
                      onClick={() => setShowReviewForm(true)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Rate this workshop
                    </button>
                  )}
                </div>
                
                {workshop.rating > 0 && (
                  <div className="flex items-center mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(workshop.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">
                      {workshop.rating.toFixed(1)} ({workshop.review_count} reviews)
                    </span>
                  </div>
                )}

                {/* Review Form */}
                {showReviewForm && (
                  <div className="border rounded-lg p-4 bg-white">
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">Your Rating</p>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setUserRating(star)}
                            className={`h-6 w-6 ${
                              star <= userRating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            } hover:text-yellow-400 transition-colors`}
                          >
                            <Star className="h-full w-full" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">Your Review (Optional)</p>
                      <textarea
                        value={userReview}
                        onChange={(e) => setUserReview(e.target.value)}
                        placeholder="Share your thoughts about this workshop..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        maxLength={500}
                      />
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setShowReviewForm(false)}
                        className="px-3 py-1 text-gray-600 text-sm hover:text-gray-800"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleRatingSubmit}
                        disabled={userRating === 0}
                        className="px-4 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Materials */}
              {workshop.materials_url && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Workshop Materials</h3>
                  <a
                    href={workshop.materials_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <BookOpen className="h-5 w-5 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Workshop Resources</p>
                      <p className="text-xs text-gray-600">Slides, exercises, and additional materials</p>
                    </div>
                  </a>
                </div>
              )}

              {/* Related Workshops */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Related Workshops</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">More workshops from {workshop.expert_name} and related topics coming soon!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
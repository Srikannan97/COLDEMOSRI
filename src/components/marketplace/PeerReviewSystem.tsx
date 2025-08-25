import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Award, 
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  Lightbulb,
  Target,
  TrendingUp,
  Globe,
  Shield
} from 'lucide-react';
import { 
  createResourceReview, 
  getResourceReviews, 
  createQualityAssessment,
  getResourceById 
} from '../../lib/marketplace/marketplace-database';
import type { 
  ResourceReview, 
  QualityAssessment, 
  MarketplaceResource,
  QualityCriterion
} from '../../types/database';

interface PeerReviewSystemProps {
  resourceId: string;
  currentUserId: string;
  userRole: 'user' | 'peer' | 'expert' | 'coach';
}

export const PeerReviewSystem: React.FC<PeerReviewSystemProps> = ({
  resourceId,
  currentUserId,
  userRole
}) => {
  const [resource, setResource] = useState<MarketplaceResource | null>(null);
  const [reviews, setReviews] = useState<ResourceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Review form state
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    effectiveness_rating: 0,
    ease_of_use_rating: 0,
    value_for_money_rating: 0,
    cultural_sensitivity_rating: 0,
    review_text: '',
    pros: [''],
    cons: [''],
    recommended_improvements: [''],
    use_case_context: ''
  });

  // Quality assessment state for experts
  const [qualityAssessment, setQualityAssessment] = useState({
    criteria: [
      { criterion: 'Content Accuracy', weight: 25, score: 0, notes: '' },
      { criterion: 'Practical Applicability', weight: 20, score: 0, notes: '' },
      { criterion: 'Cultural Sensitivity', weight: 15, score: 0, notes: '' },
      { criterion: 'Innovation Value', weight: 15, score: 0, notes: '' },
      { criterion: 'Presentation Quality', weight: 10, score: 0, notes: '' },
      { criterion: 'Supporting Evidence', weight: 15, score: 0, notes: '' }
    ],
    recommendations: [''],
    feedback: '',
    approval_status: 'approved' as 'approved' | 'needs_revision' | 'rejected'
  });

  useEffect(() => {
    loadResourceData();
  }, [resourceId]);

  const loadResourceData = async () => {
    try {
      setLoading(true);
      const [resourceData, reviewsData] = await Promise.all([
        getResourceById(resourceId),
        getResourceReviews(resourceId, 20)
      ]);
      
      setResource(resourceData);
      setReviews(reviewsData);
    } catch (error) {
      console.error('Error loading resource data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async () => {
    try {
      setSubmitting(true);
      
      // Calculate overall rating as average of all ratings
      const ratings = [
        reviewForm.effectiveness_rating,
        reviewForm.ease_of_use_rating,
        reviewForm.value_for_money_rating,
        reviewForm.cultural_sensitivity_rating
      ];
      const overallRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

      const reviewData: Partial<ResourceReview> = {
        resource_id: resourceId,
        reviewer_id: currentUserId,
        reviewer_type: userRole,
        rating: overallRating,
        effectiveness_rating: reviewForm.effectiveness_rating,
        ease_of_use_rating: reviewForm.ease_of_use_rating,
        value_for_money_rating: reviewForm.value_for_money_rating,
        cultural_sensitivity_rating: reviewForm.cultural_sensitivity_rating,
        review_text: reviewForm.review_text,
        pros: reviewForm.pros.filter(p => p.trim()),
        cons: reviewForm.cons.filter(c => c.trim()),
        recommended_improvements: reviewForm.recommended_improvements.filter(r => r.trim()),
        use_case_context: reviewForm.use_case_context,
        verified_purchase: false, // Would check against purchase records
        helpful_votes: 0
      };

      await createResourceReview(reviewData);
      await loadResourceData(); // Refresh reviews
      
      // Reset form
      setReviewForm({
        rating: 0,
        effectiveness_rating: 0,
        ease_of_use_rating: 0,
        value_for_money_rating: 0,
        cultural_sensitivity_rating: 0,
        review_text: '',
        pros: [''],
        cons: [''],
        recommended_improvements: [''],
        use_case_context: ''
      });
      
      alert('Review submitted successfully!');
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Error submitting review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQualityAssessmentSubmit = async () => {
    try {
      setSubmitting(true);
      
      // Calculate overall score from weighted criteria
      const totalWeight = qualityAssessment.criteria.reduce((sum, c) => sum + c.weight, 0);
      const overallScore = qualityAssessment.criteria.reduce(
        (sum, c) => sum + (c.score * c.weight / totalWeight), 
        0
      );

      const assessmentData: Partial<QualityAssessment> = {
        resource_id: resourceId,
        assessor_id: currentUserId,
        assessor_type: userRole === 'expert' ? 'expert' : 'peer',
        assessment_criteria: qualityAssessment.criteria,
        overall_score: overallScore,
        recommendations: qualityAssessment.recommendations.filter(r => r.trim()),
        approval_status: qualityAssessment.approval_status,
        feedback: qualityAssessment.feedback,
        assessment_date: new Date().toISOString()
      };

      await createQualityAssessment(assessmentData);
      alert('Quality assessment submitted successfully!');
    } catch (error) {
      console.error('Error submitting quality assessment:', error);
      alert('Error submitting quality assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateReviewField = (field: keyof typeof reviewForm, value: any) => {
    setReviewForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateArrayField = (field: 'pros' | 'cons' | 'recommended_improvements', index: number, value: string) => {
    setReviewForm(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'pros' | 'cons' | 'recommended_improvements') => {
    setReviewForm(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field: 'pros' | 'cons' | 'recommended_improvements', index: number) => {
    setReviewForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const updateQualityCriterion = (index: number, field: keyof QualityCriterion, value: any) => {
    setQualityAssessment(prev => ({
      ...prev,
      criteria: prev.criteria.map((criterion, i) => 
        i === index ? { ...criterion, [field]: value } : criterion
      )
    }));
  };

  const getReviewerBadge = (reviewerType: string) => {
    switch (reviewerType) {
      case 'expert':
        return <Award className="h-4 w-4 text-yellow-500" />;
      case 'coach':
        return <Shield className="h-4 w-4 text-blue-500" />;
      case 'peer':
        return <User className="h-4 w-4 text-green-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRatingStars = (rating: number, interactive = false, onChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating 
                ? 'text-yellow-400 fill-current' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive && onChange ? () => onChange(star) : undefined}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center p-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600">Resource not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Resource Summary */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-lg flex items-center justify-center">
              <Star className="h-8 w-8 text-blue-600" />
            </div>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{resource.title}</h1>
              <p className="text-gray-600 mb-4">{resource.description}</p>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="font-medium">{resource.effectiveness_rating.toFixed(1)}</span>
                  <span className="text-gray-500">({reviews.length} reviews)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-gray-600">{resource.download_count} downloads</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-purple-500" />
                  <span className="text-sm text-gray-600">
                    {resource.cultural_adaptations.length} cultural adaptations
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="reviews" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="write-review">Write Review</TabsTrigger>
          {userRole === 'expert' && (
            <TabsTrigger value="quality-assessment">Quality Assessment</TabsTrigger>
          )}
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-6">
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                  <p className="text-gray-600">Be the first to review this resource!</p>
                </CardContent>
              </Card>
            ) : (
              reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-2">
                        {getReviewerBadge(review.reviewer_type)}
                        <span className="text-sm font-medium capitalize">
                          {review.reviewer_type}
                        </span>
                      </div>
                      
                      <div className="flex-1">
                        {/* Rating */}
                        <div className="flex items-center gap-4 mb-3">
                          {getRatingStars(review.rating)}
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                          {review.verified_purchase && (
                            <span className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="h-3 w-3" />
                              Verified Purchase
                            </span>
                          )}
                        </div>

                        {/* Detailed Ratings */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-gray-500">Effectiveness</span>
                            {getRatingStars(review.effectiveness_rating)}
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Ease of Use</span>
                            {getRatingStars(review.ease_of_use_rating)}
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Value</span>
                            {getRatingStars(review.value_for_money_rating)}
                          </div>
                          <div>
                            <span className="text-xs text-gray-500">Cultural Sensitivity</span>
                            {getRatingStars(review.cultural_sensitivity_rating)}
                          </div>
                        </div>

                        {/* Review Text */}
                        {review.review_text && (
                          <p className="text-gray-700 mb-4">{review.review_text}</p>
                        )}

                        {/* Use Case Context */}
                        {review.use_case_context && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Use Case:</h4>
                            <p className="text-sm text-gray-600">{review.use_case_context}</p>
                          </div>
                        )}

                        {/* Pros and Cons */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          {review.pros.length > 0 && (
                            <div>
                              <h4 className="flex items-center gap-2 text-sm font-medium text-green-800 mb-2">
                                <ThumbsUp className="h-3 w-3" />
                                Pros
                              </h4>
                              <ul className="text-sm text-green-700 space-y-1">
                                {review.pros.map((pro, index) => (
                                  <li key={index}>• {pro}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {review.cons.length > 0 && (
                            <div>
                              <h4 className="flex items-center gap-2 text-sm font-medium text-red-800 mb-2">
                                <ThumbsDown className="h-3 w-3" />
                                Cons
                              </h4>
                              <ul className="text-sm text-red-700 space-y-1">
                                {review.cons.map((con, index) => (
                                  <li key={index}>• {con}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Recommendations */}
                        {review.recommended_improvements.length > 0 && (
                          <div className="mb-4">
                            <h4 className="flex items-center gap-2 text-sm font-medium text-blue-800 mb-2">
                              <Lightbulb className="h-3 w-3" />
                              Suggested Improvements
                            </h4>
                            <ul className="text-sm text-blue-700 space-y-1">
                              {review.recommended_improvements.map((improvement, index) => (
                                <li key={index}>• {improvement}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Helpful Votes */}
                        <div className="flex items-center gap-4">
                          <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600">
                            <ThumbsUp className="h-3 w-3" />
                            Helpful ({review.helpful_votes})
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Write Review Tab */}
        <TabsContent value="write-review" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Write a Review</CardTitle>
              <p className="text-gray-600">
                Share your experience with this resource to help others make informed decisions.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Rating Categories */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Effectiveness
                  </label>
                  {getRatingStars(
                    reviewForm.effectiveness_rating, 
                    true, 
                    (rating) => updateReviewField('effectiveness_rating', rating)
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ease of Use
                  </label>
                  {getRatingStars(
                    reviewForm.ease_of_use_rating, 
                    true, 
                    (rating) => updateReviewField('ease_of_use_rating', rating)
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Value for Money
                  </label>
                  {getRatingStars(
                    reviewForm.value_for_money_rating, 
                    true, 
                    (rating) => updateReviewField('value_for_money_rating', rating)
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cultural Sensitivity
                  </label>
                  {getRatingStars(
                    reviewForm.cultural_sensitivity_rating, 
                    true, 
                    (rating) => updateReviewField('cultural_sensitivity_rating', rating)
                  )}
                </div>
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Detailed Review
                </label>
                <textarea
                  rows={4}
                  placeholder="Share your detailed thoughts about this resource..."
                  value={reviewForm.review_text}
                  onChange={(e) => updateReviewField('review_text', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Use Case Context */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Use Case Context
                </label>
                <Input
                  type="text"
                  placeholder="Describe how and where you used this resource..."
                  value={reviewForm.use_case_context}
                  onChange={(e) => updateReviewField('use_case_context', e.target.value)}
                />
              </div>

              {/* Pros */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What did you like? (Pros)
                </label>
                {reviewForm.pros.map((pro, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      type="text"
                      placeholder="Add a positive aspect..."
                      value={pro}
                      onChange={(e) => updateArrayField('pros', index, e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={() => removeArrayItem('pros', index)}
                      className="bg-red-600 hover:bg-red-700"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() => addArrayItem('pros')}
                  className="bg-green-600 hover:bg-green-700 w-full"
                  size="sm"
                >
                  Add Pro
                </Button>
              </div>

              {/* Cons */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What could be improved? (Cons)
                </label>
                {reviewForm.cons.map((con, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      type="text"
                      placeholder="Add an area for improvement..."
                      value={con}
                      onChange={(e) => updateArrayField('cons', index, e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={() => removeArrayItem('cons', index)}
                      className="bg-red-600 hover:bg-red-700"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() => addArrayItem('cons')}
                  className="bg-orange-600 hover:bg-orange-700 w-full"
                  size="sm"
                >
                  Add Con
                </Button>
              </div>

              {/* Submit Review */}
              <div className="flex justify-end">
                <Button
                  onClick={handleReviewSubmit}
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quality Assessment Tab (Expert only) */}
        {userRole === 'expert' && (
          <TabsContent value="quality-assessment" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Expert Quality Assessment
                </CardTitle>
                <p className="text-gray-600">
                  Provide a detailed quality assessment using standardized criteria.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Assessment Criteria */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Assessment Criteria</h3>
                  
                  {qualityAssessment.criteria.map((criterion, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{criterion.criterion}</h4>
                        <span className="text-sm text-gray-500">Weight: {criterion.weight}%</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Score (1-10)</label>
                          <Input
                            type="number"
                            min="1"
                            max="10"
                            value={criterion.score}
                            onChange={(e) => updateQualityCriterion(index, 'score', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Notes</label>
                          <Input
                            type="text"
                            placeholder="Assessment notes..."
                            value={criterion.notes}
                            onChange={(e) => updateQualityCriterion(index, 'notes', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Overall Feedback */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Overall Assessment Feedback
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Provide detailed feedback on the resource quality..."
                    value={qualityAssessment.feedback}
                    onChange={(e) => setQualityAssessment(prev => ({ ...prev, feedback: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Approval Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Approval Status
                  </label>
                  <div className="flex gap-4">
                    {[
                      { value: 'approved', label: 'Approved', color: 'green' },
                      { value: 'needs_revision', label: 'Needs Revision', color: 'yellow' },
                      { value: 'rejected', label: 'Rejected', color: 'red' }
                    ].map((status) => (
                      <label key={status.value} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="approval_status"
                          value={status.value}
                          checked={qualityAssessment.approval_status === status.value}
                          onChange={(e) => setQualityAssessment(prev => ({ 
                            ...prev, 
                            approval_status: e.target.value as any 
                          }))}
                          className={`text-${status.color}-600`}
                        />
                        <span className={`text-${status.color}-700`}>{status.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={handleQualityAssessmentSubmit}
                    disabled={submitting}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {submitting ? 'Submitting...' : 'Submit Assessment'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-4 text-center">
                <Star className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{resource.effectiveness_rating.toFixed(1)}</div>
                <div className="text-sm text-gray-600">Average Rating</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <MessageSquare className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{reviews.length}</div>
                <div className="text-sm text-gray-600">Total Reviews</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-8 w-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{resource.quality_score.toFixed(0)}%</div>
                <div className="text-sm text-gray-600">Quality Score</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
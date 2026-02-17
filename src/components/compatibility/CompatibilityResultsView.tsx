/**
 * CompatibilityResultsView
 * Displays compatibility results between the current user and a specific partner.
 * Shows overall score, dimension breakdowns, strengths, challenges, and AI guidance.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import * as database from '../../lib/database';
import {
  calculateAndSaveCompatibility,
  type CompatibilityResult
} from '../../lib/compatibility-engine';
import {
  Heart, ArrowLeft, TrendingUp, AlertTriangle, CheckCircle,
  Target, MessageCircle, Loader, RefreshCw, BarChart3
} from 'lucide-react';

const CompatibilityResultsView: React.FC = () => {
  const { partnerId } = useParams<{ partnerId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [partner, setPartner] = useState<database.CompatibilityPartner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id && partnerId) {
      loadResults();
    }
  }, [user?.id, partnerId]);

  const loadResults = async () => {
    if (!user?.id || !partnerId) return;
    setIsLoading(true);
    setError(null);

    try {
      // Get partner info
      const partners = await database.getCompatibilityPartners(user.id);
      const found = partners.find(p => p.partnerId === partnerId);
      setPartner(found || null);

      // If we have stored results, use them
      if (found?.details?.dimensions && found.compatibilityScore !== null) {
        setResult({
          overallScore: found.compatibilityScore,
          dimensions: found.details.dimensions,
          strengths: found.details.strengths || [],
          challenges: found.details.challenges || [],
          guidance: found.details.guidance || null,
          calculatedAt: found.details.calculatedAt || found.createdAt
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCalculate = async () => {
    if (!user?.id || !partnerId) return;
    setIsCalculating(true);
    setError(null);

    try {
      const calcResult = await calculateAndSaveCompatibility(user.id, partnerId);
      setResult(calcResult);
    } catch (err: any) {
      setError(`Calculation failed: ${err.message}`);
    } finally {
      setIsCalculating(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 55) return 'text-amber-600';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 75) return 'bg-green-50 border-green-200';
    if (score >= 55) return 'bg-amber-50 border-amber-200';
    return 'bg-red-50 border-red-200';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading compatibility results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/individual/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Compatibility with {partner?.partnerName || 'Partner'}
            </h1>
            <p className="text-gray-600 text-sm">
              {partner?.partnerEmail || ''}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {!result ? (
          /* No results yet — offer to calculate */
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <Heart className="h-16 w-16 text-teal-600 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Ready to Check Compatibility?
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Both you and {partner?.partnerName || 'your partner'} need to have completed at least one assessment
              for the most accurate results. The more assessments you both complete, the better the analysis.
            </p>
            <button
              onClick={handleCalculate}
              disabled={isCalculating}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
            >
              {isCalculating ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <BarChart3 className="h-5 w-5" />
                  Calculate Compatibility
                </>
              )}
            </button>
          </div>
        ) : (
          /* Show results */
          <div className="space-y-6">
            {/* Overall Score */}
            <div className={`rounded-2xl shadow-lg p-8 border ${getScoreBg(result.overallScore)}`}>
              <div className="text-center">
                <div className={`text-6xl font-bold mb-2 ${getScoreColor(result.overallScore)}`}>
                  {result.overallScore}%
                </div>
                <p className="text-lg text-gray-700 font-medium">
                  Overall Compatibility Score
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Calculated {new Date(result.calculatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Dimension Breakdown */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-teal-600" />
                Dimension Breakdown
              </h3>
              <div className="space-y-4">
                {Object.entries(result.dimensions).map(([dim, data]) => (
                  <div key={dim} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 capitalize">{dim}</span>
                      {data.available ? (
                        <span className={`text-sm font-bold ${getScoreColor(data.score)}`}>
                          {data.score}%
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Not available</span>
                      )}
                    </div>
                    {data.available && (
                      <>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              data.score >= 75 ? 'bg-green-500' : data.score >= 55 ? 'bg-amber-500' : 'bg-red-400'
                            }`}
                            style={{ width: `${data.score}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">{data.details}</p>
                      </>
                    )}
                    {!data.available && (
                      <p className="text-xs text-gray-400">{data.details}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Challenges */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Strengths
                </h3>
                {result.strengths.length > 0 ? (
                  <ul className="space-y-3">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">Complete more assessments to reveal strengths.</p>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5 text-amber-600" />
                  Areas to Navigate
                </h3>
                {result.challenges.length > 0 ? (
                  <ul className="space-y-3">
                    {result.challenges.map((c, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">No major challenges identified.</p>
                )}
              </div>
            </div>

            {/* AI Guidance */}
            {result.guidance && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-purple-600" />
                  Relationship Guidance
                </h3>

                <div className="space-y-6">
                  {result.guidance.overallOutlook && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-gray-800">{result.guidance.overallOutlook}</p>
                    </div>
                  )}

                  {result.guidance.actionItems && result.guidance.actionItems.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Action Plan</h4>
                      <ol className="space-y-2">
                        {result.guidance.actionItems.map((item, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-3">
                            <span className="bg-teal-100 text-teal-800 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                              {i + 1}
                            </span>
                            {item}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {result.guidance.communicationTips && result.guidance.communicationTips.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Communication Tips</h4>
                      <ul className="space-y-2">
                        {result.guidance.communicationTips.map((tip, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                            <MessageCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Recalculate */}
            <div className="text-center">
              <button
                onClick={handleCalculate}
                disabled={isCalculating}
                className="text-teal-600 hover:text-teal-700 text-sm font-medium flex items-center gap-2 mx-auto"
              >
                <RefreshCw className={`h-4 w-4 ${isCalculating ? 'animate-spin' : ''}`} />
                Recalculate with latest assessments
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompatibilityResultsView;

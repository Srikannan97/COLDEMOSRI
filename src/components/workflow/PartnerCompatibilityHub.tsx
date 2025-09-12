import React, { useState, useEffect } from 'react';
import {
  Heart,
  Users,
  QrCode,
  Copy,
  Check,
  Share,
  TrendingUp,
  Star,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader,
  Plus,
  Eye,
  EyeOff,
  BarChart3,
  Zap,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import * as database from '../../lib/database';
import type { PartnerCompatibilityMatch } from '../../types/workflow';
import type { IndividualUserProfile, IndividualPrivacySettings } from '../../types/database';

interface PartnerCompatibilityHubProps {
  userId: string;
  profile: IndividualUserProfile | null;
  privacySettings: IndividualPrivacySettings | null;
}

const PartnerCompatibilityHub: React.FC<PartnerCompatibilityHubProps> = ({
  userId,
  profile,
  privacySettings
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [partnerMatches, setPartnerMatches] = useState<PartnerCompatibilityMatch[]>([]);
  const [availableCodes, setAvailableCodes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newCodeData, setNewCodeData] = useState<any>(null);
  const [showCodeForm, setShowCodeForm] = useState(false);

  useEffect(() => {
    if (userId) {
      loadPartnerCompatibilityData();
      setupRealtimeUpdates();
    }
  }, [userId]);

  const loadPartnerCompatibilityData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Load partner matches and available codes
      const [matchesData, codesData] = await Promise.all([
        loadPartnerMatches(),
        database.getUserPairCodes(userId)
      ]);

      setPartnerMatches(matchesData);
      setAvailableCodes(codesData);

    } catch (error: any) {
      console.error('Error loading partner compatibility data:', error);
      setError('Failed to load compatibility data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPartnerMatches = async (): Promise<PartnerCompatibilityMatch[]> => {
    // Mock implementation - replace with actual database query
    const { data, error } = await supabase
      .from('partner_compatibility_matches')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Partner matches table might not exist yet, using mock data');
      return [];
    }

    return data || [];
  };

  const setupRealtimeUpdates = () => {
    const channel = supabase
      .channel(`partner_compatibility_${userId}`)
      .on('broadcast', { event: 'partner_request' }, (payload) => {
        console.log('Partner request received:', payload);
        loadPartnerCompatibilityData();
      })
      .on('broadcast', { event: 'compatibility_ready' }, (payload) => {
        console.log('Compatibility analysis ready:', payload);
        loadPartnerCompatibilityData();
      })
      .subscribe();

    return () => channel.unsubscribe();
  };

  const generateNewPairCode = async () => {
    try {
      const newCode = await database.generatePairCode(userId, {
        allow_multiple_uses: false,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        privacy_level: 'standard'
      });
      
      setNewCodeData(newCode);
      await loadPartnerCompatibilityData();
      setShowCodeForm(false);
    } catch (error: any) {
      console.error('Error generating pair code:', error);
      setError('Failed to generate pair code. Please try again.');
    }
  };

  const copyPairCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  const sharePairCode = async (code: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'HeartConnect Pair Code',
          text: `Connect with me on HeartConnect using this code: ${code}`,
          url: `${window.location.origin}/connect?code=${code}`
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      copyPairCode(code);
    }
  };

  const getCompatibilityScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getCompatibilityLevel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Partner Matches</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active connections</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {partnerMatches.length}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <QrCode className="w-8 h-8 text-purple-600" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Available Codes</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Ready to share</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {availableCodes.length}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-8 h-8 text-green-600" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Avg. Compatibility</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Overall score</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {partnerMatches.length > 0 
              ? Math.round(partnerMatches.reduce((sum, match) => sum + match.compatibility_score, 0) / partnerMatches.length)
              : 0
            }%
          </div>
        </div>
      </div>

      {/* Recent Partner Matches */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Partner Matches</h3>
        </div>
        <div className="p-6">
          {partnerMatches.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 mb-2">No partner matches yet</p>
              <p className="text-sm text-gray-400">Share your pair codes to start getting compatibility results</p>
            </div>
          ) : (
            <div className="space-y-4">
              {partnerMatches.slice(0, 3).map((match) => (
                <div key={match.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">Match #{match.id.slice(-6)}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(match.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getCompatibilityScoreColor(match.compatibility_score)}`}>
                      {match.compatibility_score}% {getCompatibilityLevel(match.compatibility_score)}
                    </div>
                    {match.analysis_status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : match.analysis_status === 'processing' ? (
                      <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                    ) : (
                      <Clock className="w-5 h-5 text-yellow-600" />
                    )}
                  </div>
                </div>
              ))}
              {partnerMatches.length > 3 && (
                <button
                  onClick={() => setActiveTab('matches')}
                  className="w-full p-3 text-center text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  View All {partnerMatches.length} Matches
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setShowCodeForm(true)}
          className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <Plus className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Generate New Code</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Create a fresh pair code to share with potential matches</p>
        </button>

        <button
          onClick={() => setActiveTab('matches')}
          className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-xl hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 text-left group"
        >
          <div className="flex items-center justify-between mb-3">
            <BarChart3 className="w-8 h-8 text-purple-600 group-hover:scale-110 transition-transform" />
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">View All Matches</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">Browse detailed compatibility results with all partners</p>
        </button>
      </div>
    </div>
  );

  const renderMatchesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Partner Compatibility Matches</h3>
        <button
          onClick={loadPartnerCompatibilityData}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {partnerMatches.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Partner Matches Yet</h4>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Share your pair codes with potential partners to start seeing compatibility results here.
          </p>
          <button
            onClick={() => setActiveTab('codes')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Generate Pair Code
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {partnerMatches.map((match) => (
            <div key={match.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Match #{match.id.slice(-6)}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Connected on {formatDate(match.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`px-4 py-2 rounded-full text-sm font-medium ${getCompatibilityScoreColor(match.compatibility_score)}`}>
                    {match.compatibility_score}% Compatibility
                  </div>
                  {match.analysis_status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : match.analysis_status === 'processing' ? (
                    <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-600" />
                  )}
                </div>
              </div>

              {/* Compatibility Breakdown */}
              {match.compatibility_breakdown && (
                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-3">Compatibility Breakdown</h5>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {Object.entries(match.compatibility_breakdown).map(([category, score]) => (
                      <div key={category} className="text-center">
                        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 capitalize">
                          {category}
                        </div>
                        <div className={`text-lg font-bold ${score >= 70 ? 'text-green-600' : score >= 50 ? 'text-blue-600' : 'text-yellow-600'}`}>
                          {score}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths and Challenges */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {match.strengths.length > 0 && (
                  <div>
                    <h5 className="font-medium text-green-700 dark:text-green-400 mb-2">Strengths</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      {match.strengths.slice(0, 3).map((strength, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {match.challenges.length > 0 && (
                  <div>
                    <h5 className="font-medium text-orange-700 dark:text-orange-400 mb-2">Areas to Work On</h5>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      {match.challenges.slice(0, 3).map((challenge, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <AlertTriangle className="w-3 h-3 text-orange-600 flex-shrink-0 mt-0.5" />
                          {challenge}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors">
                  <MessageSquare className="w-4 h-4" />
                  Start Conversation
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors">
                  <Share className="w-4 h-4" />
                  Share Results
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCodesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Your Pair Codes</h3>
        <button
          onClick={generateNewPairCode}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Generate New Code
        </button>
      </div>

      {availableCodes.length === 0 ? (
        <div className="text-center py-12">
          <QrCode className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Active Pair Codes</h4>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Generate pair codes to share with potential partners and start building compatibility matches.
          </p>
          <button
            onClick={generateNewPairCode}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Generate Your First Code
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableCodes.map((code) => (
            <div key={code.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
              <div className="text-center mb-4">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-3">
                  <div className="text-2xl font-mono font-bold text-gray-900 dark:text-white tracking-wider">
                    {code.pair_code}
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {code.uses_remaining > 0 
                    ? `${code.uses_remaining} uses remaining`
                    : 'Single use code'
                  }
                </p>
                {code.expires_at && (
                  <p className="text-xs text-gray-500">
                    Expires {formatDate(code.expires_at)}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => copyPairCode(code.pair_code)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                >
                  {copiedCode === code.pair_code ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  onClick={() => sharePairCode(code.pair_code)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Share className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-3 text-gray-600">Loading partner compatibility data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Failed to Load Data</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={loadPartnerCompatibilityData}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const navigation = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'matches', label: 'Partner Matches', icon: Users },
    { id: 'codes', label: 'Pair Codes', icon: QrCode }
  ];

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'matches' && renderMatchesTab()}
      {activeTab === 'codes' && renderCodesTab()}
    </div>
  );
};

export default PartnerCompatibilityHub;
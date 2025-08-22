import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  Heart, 
  Users,
  Clock,
  CheckCircle,
  Target,
  Loader,
  Award,
  TrendingDown
} from 'lucide-react';
import * as database from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';

interface MonitoringDashboardProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
}

interface DomainScore {
  domain: string;
  partner_label: 'A' | 'B';
  score_0_100: number;
}

interface RiskIndex {
  risk_index_0_100: number;
}

const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({ coupleId, partnerLabel }) => {
  const { user } = useAuth();
  const [domainScores, setDomainScores] = useState<DomainScore[]>([]);
  const [riskIndex, setRiskIndex] = useState<RiskIndex | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [myConsents, setMyConsents] = useState<any>(null);
  const [partnerConsents, setPartnerConsents] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalysisData();
  }, [coupleId]);

  const loadConsents = async (memberUserIds: string[]) => {
    try {
      if (!user) return;
      const mine = await database.getConsents(coupleId, user.id);
      setMyConsents(mine || {});
      const partnerId = memberUserIds.find(id => id !== user.id);
      if (partnerId) {
        const theirs = await database.getConsents(coupleId, partnerId);
        setPartnerConsents(theirs || {});
      }
    } catch (e) {
      // non-fatal
    }
  };

  const loadAnalysisData = async () => {
    try {
      setIsLoading(true);
      
      const [scoresData, riskData, analysisData, members] = await Promise.all([
        database.getPartnerDomainScores(coupleId),
        database.getCoupleRiskIndex(coupleId),
        database.getCoupleAnalysis(coupleId),
        database.supabase.from('couple_members').select('user_id').eq('couple_id', coupleId)
      ]);

      setDomainScores(scoresData || []);
      setRiskIndex(riskData);
      setAnalysis(analysisData);
      const ids = (members.data || []).map((m: any) => m.user_id);
      await loadConsents(ids);

    } catch (error: any) {
      console.error('Failed to load analysis data:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your relationship insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Unable to Load Analysis</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <button
          onClick={loadAnalysisData}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Group scores by domain
  const domainData = domainScores.reduce((acc, score) => {
    if (!acc[score.domain]) {
      acc[score.domain] = {};
    }
    acc[score.domain][score.partner_label] = score.score_0_100;
    return acc;
  }, {} as Record<string, Record<string, number>>);

  const domains = Object.keys(domainData);
  const canSeePartner = (myConsents?.share_with_partner && partnerConsents?.share_with_partner) || false;
  const hasCompleteData = domains.length > 0 && riskIndex && canSeePartner;

  // Personal-only snapshot when partner sharing is off
  const myOverallScore = domains.length > 0
    ? domains.reduce((sum, d) => sum + ((domainData[d][partnerLabel] || 0)), 0) / domains.length
    : 0;

  if (!hasCompleteData) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Analysis Pending</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {riskIndex ? 'Partner privacy settings prevent showing combined analysis. Ask your partner to enable share with partner in consents.' : 'Your relationship analysis will be available once both partners complete their assessments.'}
          </p>
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-4 py-2 rounded-lg">
            <Clock className="h-4 w-4" />
            {riskIndex ? 'Partner sharing disabled' : 'Waiting for partner completion'}
          </div>
          {domains.length > 0 && (
            <div className="mt-8 text-left">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Your Personal Snapshot</h4>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-800">
                  <div className="flex items-center justify-between mb-4">
                    <Heart className="h-8 w-8 text-teal-600" />
                    <span className="text-2xl font-bold text-teal-700 dark:text-teal-400">{Math.round(myOverallScore)}%</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Your Overall</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Average across domains</p>
                </div>
              </div>
              <div className="mt-6 space-y-6">
                {domains.map((domain) => {
                  const myScore = domainData[domain][partnerLabel] || 0;
                  return (
                    <div key={domain}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400 capitalize">{domain.replace('_', ' ')}</span>
                        <span className="font-medium text-gray-900 dark:text-white">{Math.round(myScore)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-teal-600 h-2 rounded-full transition-all duration-300" style={{ width: `${myScore}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const overallScore = domains.reduce((sum, domain) => {
    const scores = domainData[domain];
    return sum + (scores.A + scores.B) / 2;
  }, 0) / domains.length;

  const getRiskLevel = (risk: number) => {
    if (risk < 20) return { level: 'Low', color: 'text-green-600 bg-green-50 dark:bg-green-900/20', icon: CheckCircle };
    if (risk < 50) return { level: 'Moderate', color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', icon: Clock };
    return { level: 'High', color: 'text-red-600 bg-red-50 dark:bg-red-900/20', icon: AlertTriangle };
  };

  const riskLevel = getRiskLevel(riskIndex.risk_index_0_100);

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-800">
          <div className="flex items-center justify-between mb-4">
            <Heart className="h-8 w-8 text-teal-600" />
            <span className="text-2xl font-bold text-teal-700 dark:text-teal-400">{Math.round(overallScore)}%</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Overall Compatibility</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Combined relationship score</p>
        </div>

        <div className={`rounded-2xl p-6 border ${riskLevel.color.includes('green') ? 'border-green-200 dark:border-green-800' : riskLevel.color.includes('amber') ? 'border-amber-200 dark:border-amber-800' : 'border-red-200 dark:border-red-800'} ${riskLevel.color}`}>
          <div className="flex items-center justify-between mb-4">
            <riskLevel.icon className={`h-8 w-8 ${riskLevel.color.split(' ')[0]}`} />
            <span className={`text-2xl font-bold ${riskLevel.color.split(' ')[0]}`}>
              {Math.round(riskIndex.risk_index_0_100)}
            </span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Risk Level: {riskLevel.level}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Relationship stability indicator</p>
        </div>

        <div className="bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-900/20 dark:to-rose-800/20 rounded-2xl p-6 border border-rose-200 dark:border-rose-800">
          <div className="flex items-center justify-between mb-4">
            <Users className="h-8 w-8 text-rose-600" />
            <span className="text-2xl font-bold text-rose-700 dark:text-rose-400">{domains.length}</span>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Domains Assessed</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Areas of relationship analyzed</p>
        </div>
      </div>

      {/* Domain Comparison Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="h-6 w-6 text-teal-600" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Domain Comparison</h3>
        </div>

        <div className="space-y-6">
          {domains.map((domain) => {
            const scores = domainData[domain];
            const myScore = scores[partnerLabel] || 0;
            const partnerScore = scores[partnerLabel === 'A' ? 'B' : 'A'] || 0;
            const gap = Math.abs(myScore - partnerScore);

            return (
              <div key={domain} className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium text-gray-900 dark:text-white capitalize">
                    {domain.replace('_', ' ')}
                  </h4>
                  {canSeePartner && (
                    <span className={`text-sm px-2 py-1 rounded-full ${
                      gap <= 10 ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
                      gap <= 20 ? 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' :
                      'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                    }`}>
                      {gap} point gap
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">You (Partner {partnerLabel})</span>
                      <span className="font-medium text-gray-900 dark:text-white">{Math.round(myScore)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${myScore}%` }}
                      ></div>
                    </div>
                  </div>

                  {canSeePartner ? (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Partner {partnerLabel === 'A' ? 'B' : 'A'}</span>
                        <span className="font-medium text-gray-900 dark:text-white">{Math.round(partnerScore)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-rose-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${partnerScore}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">Partner scores hidden by privacy</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insights Summary */}
      {analysis && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-teal-600" />
            Relationship Insights
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Award className="h-5 w-5 text-green-600" />
                Strengths
              </h4>
              <div className="space-y-2">
                {analysis.strengths?.map((strength: string, index: number) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-green-800 dark:text-green-300">{strength}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-amber-600" />
                Growth Areas
              </h4>
              <div className="space-y-2">
                {analysis.growth_areas?.map((area: string, index: number) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <Target className="h-4 w-4 text-amber-600 flex-shrink-0" />
                    <span className="text-sm text-amber-800 dark:text-amber-300">{area}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {analysis.recommendations && (
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Key Recommendations</h4>
              <p className="text-sm text-blue-800 dark:text-blue-300 leading-relaxed">{analysis.recommendations}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MonitoringDashboard;

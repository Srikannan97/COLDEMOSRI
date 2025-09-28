import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader,
  Search,
  Filter,
  MoreHorizontal,
  Play,
  X,
  User,
  Calendar,
  Brain,
  Star,
  Hash,
  PenTool,
  Eye,
  Settings
} from 'lucide-react';
import { supabase } from '../../lib/database';
import { AIAnalysisService } from '../../services/aiAnalysisService';
import { analysisManager } from '../../lib/workflow/AgenticAnalysisManager';

interface UserAnalysisStatus {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  analysis_type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress_percentage: number;
  started_at: string;
  completed_at?: string;
  error_message?: string;
  retry_count: number;
  last_updated: string;
}

interface AdminAnalysisManagementProps {
  className?: string;
}

export default function AdminAnalysisManagement({ className }: AdminAnalysisManagementProps) {
  const [userAnalyses, setUserAnalyses] = useState<UserAnalysisStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [analysisTypeFilter, setAnalysisTypeFilter] = useState('all');
  const [retriggeringAnalysis, setRetriggeringAnalysis] = useState<string | null>(null);

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' }
  ];

  const analysisTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'astrology', label: 'Astrology' },
    { value: 'palmistry', label: 'Palmistry' },
    { value: 'numerology', label: 'Numerology' },
    { value: 'handwriting', label: 'Handwriting' },
    { value: 'psychological', label: 'Psychological' }
  ];

  useEffect(() => {
    loadUserAnalyses();
  }, []);

  const loadUserAnalyses = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all analysis workflow statuses with user information
      const { data: analysisData, error: analysisError } = await supabase
        .from('analysis_workflow_status')
        .select(`
          *,
          user_profiles!analysis_workflow_status_user_id_fkey (
            email,
            first_name,
            last_name
          )
        `)
        .order('updated_at', { ascending: false });

      if (analysisError) throw analysisError;

      // Transform data to include user information
      const transformedData: UserAnalysisStatus[] = (analysisData || []).map((analysis: any) => ({
        id: analysis.id,
        user_id: analysis.user_id,
        user_email: analysis.user_profiles?.email || 'Unknown',
        user_name: `${analysis.user_profiles?.first_name || ''} ${analysis.user_profiles?.last_name || ''}`.trim() || 'Unknown User',
        analysis_type: analysis.analysis_type,
        status: analysis.status,
        progress_percentage: analysis.progress_percentage || 0,
        started_at: analysis.started_at,
        completed_at: analysis.completed_at,
        error_message: analysis.error_message,
        retry_count: analysis.retry_count || 0,
        last_updated: analysis.updated_at
      }));

      setUserAnalyses(transformedData);
    } catch (err) {
      console.error('Error loading user analyses:', err);
      setError(err instanceof Error ? err.message : 'Failed to load user analyses');
    } finally {
      setLoading(false);
    }
  };

  const handleRetriggerAnalysis = async (analysisId: string, userId: string, analysisType: string) => {
    try {
      setRetriggeringAnalysis(analysisId);
      setError(null);

      // Get user's spiritual data for the analysis type
      const userData = await getUserSpiritualData(userId, analysisType);

      if (!userData) {
        throw new Error(`No ${analysisType} data found for user`);
      }

      // Reset analysis status to pending
      const { error: updateError } = await supabase
        .from('analysis_workflow_status')
        .update({
          status: 'pending',
          progress_percentage: 0,
          error_message: null,
          retry_count: supabase.sql`retry_count + 1`,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId);

      if (updateError) throw updateError;

      // Retrigger the analysis based on type
      const aiService = AIAnalysisService.getInstance();

      switch (analysisType) {
        case 'astrology':
          await aiService.startAstrologyAnalysis(userId, userData);
          break;
        case 'palmistry':
          await aiService.startPalmistryAnalysis(userId, userData);
          break;
        case 'numerology':
          await aiService.startNumerologyAnalysis(userId, userData);
          break;
        case 'handwriting':
          await aiService.startHandwritingAnalysis(userId, userData);
          break;
        default:
          throw new Error(`Unsupported analysis type: ${analysisType}`);
      }

      // Reload the analyses to show updated status
      await loadUserAnalyses();

    } catch (err) {
      console.error('Error retriggering analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to retrigger analysis');
    } finally {
      setRetriggeringAnalysis(null);
    }
  };

  const getUserSpiritualData = async (userId: string, analysisType: string) => {
    try {
      switch (analysisType) {
        case 'astrology': {
          const { data, error } = await supabase
            .from('astro_analysis')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) throw error;

          return {
            birthDate: data.birth_date,
            birthTime: data.birth_time,
            birthLocation: data.birth_location,
            timeAccuracy: data.time_accuracy,
            interests: data.interests || [],
            relationshipQuestions: data.relationship_questions || ''
          };
        }

        case 'palmistry': {
          const { data, error } = await supabase
            .from('palmistry_analysis')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) throw error;

          return {
            dominantHand: data.dominant_hand,
            images: {
              leftPalm: data.left_palm_image_url,
              rightPalm: data.right_palm_image_url
            },
            experienceLevel: data.experience_level,
            interests: data.interests || [],
            relationshipCuriosity: data.relationship_curiosity || ''
          };
        }

        case 'numerology': {
          const { data, error } = await supabase
            .from('user_spiritual_profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) throw error;

          return {
            birthDate: data.birth_date,
            fullBirthName: data.full_birth_name,
            currentName: data.current_name,
            relationshipChallenges: data.relationship_challenges || ''
          };
        }

        case 'handwriting': {
          const { data, error } = await supabase
            .from('user_spiritual_profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) throw error;

          return {
            writingSamples: data.writing_samples || {},
            preferredHand: data.preferred_hand || 'right',
            writingStyle: data.writing_style || 'normal',
            writingSpeed: data.writing_speed || 'medium',
            pressureLevel: data.pressure_level || 'medium'
          };
        }

        default:
          return null;
      }
    } catch (error) {
      console.error(`Error getting ${analysisType} data:`, error);
      return null;
    }
  };

  const getAnalysisIcon = (analysisType: string) => {
    switch (analysisType) {
      case 'astrology': return Star;
      case 'palmistry': return () => <div className="text-lg">🖐️</div>;
      case 'numerology': return Hash;
      case 'handwriting': return PenTool;
      case 'psychological': return Brain;
      default: return Settings;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'processing': return <Loader className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-50 text-green-800 border-green-200';
      case 'failed': return 'bg-red-50 text-red-800 border-red-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const filteredAnalyses = userAnalyses.filter(analysis => {
    const matchesSearch =
      analysis.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.analysis_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || analysis.status === statusFilter;
    const matchesType = analysisTypeFilter === 'all' || analysis.analysis_type === analysisTypeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const failedAnalysesCount = userAnalyses.filter(a => a.status === 'failed').length;
  const processingAnalysesCount = userAnalyses.filter(a => a.status === 'processing').length;
  const completedAnalysesCount = userAnalyses.filter(a => a.status === 'completed').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-3 text-gray-600">Loading analysis data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analysis Management</h2>
          <p className="text-gray-600 dark:text-gray-400">Monitor and manage user spiritual analyses</p>
        </div>
        <button
          onClick={loadUserAnalyses}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{userAnalyses.length}</p>
            </div>
            <Settings className="w-8 h-8 text-gray-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Processing</p>
              <p className="text-2xl font-bold text-blue-600">{processingAnalysesCount}</p>
            </div>
            <Loader className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Failed</p>
              <p className="text-2xl font-bold text-red-600">{failedAnalysesCount}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-green-600">{completedAnalysesCount}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="text-red-800">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="ml-auto p-1 hover:bg-red-100 rounded"
          >
            <X className="w-4 h-4 text-red-600" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user or analysis type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>

          {/* Analysis Type Filter */}
          <select
            value={analysisTypeFilter}
            onChange={(e) => setAnalysisTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {analysisTypes.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analysis List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Analysis Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Started
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Retries
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAnalyses.map((analysis) => {
                const IconComponent = getAnalysisIcon(analysis.analysis_type);

                return (
                  <tr key={analysis.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="w-8 h-8 text-gray-400 bg-gray-100 rounded-full p-1.5" />
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {analysis.user_name}
                          </div>
                          <div className="text-sm text-gray-500">{analysis.user_email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {typeof IconComponent === 'function' && IconComponent.name ? (
                          <IconComponent.name === 'div' ? <IconComponent /> : React.createElement(IconComponent, { className: 'w-5 h-5 text-gray-600 mr-2' })
                        ) : (
                          React.createElement(IconComponent as any, { className: 'w-5 h-5 text-gray-600 mr-2' })
                        )}
                        <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                          {analysis.analysis_type}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(analysis.status)}
                        <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(analysis.status)}`}>
                          {analysis.status.charAt(0).toUpperCase() + analysis.status.slice(1)}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${analysis.progress_percentage}%` }}
                          />
                        </div>
                        <span className="ml-2 text-sm text-gray-600">{analysis.progress_percentage}%</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(analysis.started_at).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                        {analysis.retry_count}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      {analysis.status === 'failed' && (
                        <button
                          onClick={() => handleRetriggerAnalysis(analysis.id, analysis.user_id, analysis.analysis_type)}
                          disabled={retriggeringAnalysis === analysis.id}
                          className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {retriggeringAnalysis === analysis.id ? (
                            <Loader className="w-3 h-3 animate-spin mr-1" />
                          ) : (
                            <Play className="w-3 h-3 mr-1" />
                          )}
                          Retry
                        </button>
                      )}

                      {analysis.error_message && (
                        <button
                          className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200"
                          title={analysis.error_message}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          Error
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredAnalyses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No analyses found matching your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
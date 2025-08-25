import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Copy,
  Share,
  Users,
  Clock,
  Check,
  X,
  RefreshCw,
  Plus,
  Eye,
  EyeOff,
  Settings,
  Calendar,
  Heart,
  AlertCircle,
  Info,
  Loader,
  ExternalLink,
  Shield,
  Zap
} from 'lucide-react';
import * as database from '../../lib/database';
import type { 
  IndividualUserProfile,
  IndividualPrivacySettings
} from '../../types/database';

export interface PairCodeManagementCenterProps {
  userId: string;
  profile: IndividualUserProfile | null;
  privacySettings: IndividualPrivacySettings | null;
}

interface PairCode {
  id: string;
  code: string;
  created_at: string;
  expires_at: string;
  is_active: boolean;
  usage_count: number;
  usage_limit: number;
  code_type: string;
  metadata: {
    description?: string;
    privacy_settings: {
      share_personal_info: boolean;
      share_spiritual_insights: boolean;
      allow_direct_message: boolean;
    };
  };
}

const PairCodeManagementCenter: React.FC<PairCodeManagementCenterProps> = ({
  userId,
  profile,
  privacySettings
}) => {
  const [activeCodes, setActiveCodes] = useState<PairCode[]>([]);
  const [expiredCodes, setExpiredCodes] = useState<PairCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [selectedCode, setSelectedCode] = useState<PairCode | null>(null);
  const [showQRCode, setShowQRCode] = useState<string | null>(null);

  // Form states for new code generation
  const [newCodeConfig, setNewCodeConfig] = useState({
    description: '',
    maxUses: 1,
    validityHours: 24,
    sharePersonalInfo: false,
    shareSpiritualInsights: false,
    allowDirectMessage: true
  });

  useEffect(() => {
    loadPairCodes();
  }, [userId]);

  const loadPairCodes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { active, expired } = await database.getUserPairCodes(userId);
      
      // Convert database response to component format
      const activeCodesFormatted: PairCode[] = active.map(code => ({
        id: code.id,
        code: code.code,
        created_at: code.created_at,
        expires_at: code.expires_at,
        is_active: code.is_active,
        usage_count: code.usage_count,
        usage_limit: code.usage_limit,
        code_type: code.code_type,
        metadata: code.metadata
      }));

      const expiredCodesFormatted: PairCode[] = expired.map(code => ({
        id: code.id,
        code: code.code,
        created_at: code.created_at,
        expires_at: code.expires_at,
        is_active: code.is_active,
        usage_count: code.usage_count,
        usage_limit: code.usage_limit,
        code_type: code.code_type,
        metadata: code.metadata
      }));

      setActiveCodes(activeCodesFormatted);
      setExpiredCodes(expiredCodesFormatted);

    } catch (error: any) {
      console.error('Error loading pair codes:', error);
      setError('Failed to load pair codes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePairCode = async () => {
    try {
      setIsGenerating(true);
      setError(null);

      const config = {
        description: newCodeConfig.description,
        maxUses: newCodeConfig.maxUses,
        validityHours: newCodeConfig.validityHours,
        sharePersonalInfo: newCodeConfig.sharePersonalInfo,
        shareSpiritualInsights: newCodeConfig.shareSpiritualInsights,
        allowDirectMessage: newCodeConfig.allowDirectMessage,
        codeType: 'matchmaking' as const
      };

      const newCodeData = await database.generatePairCode(userId, config);
      
      const newCode: PairCode = {
        id: newCodeData.id,
        code: newCodeData.code,
        created_at: newCodeData.created_at,
        expires_at: newCodeData.expires_at,
        is_active: newCodeData.is_active,
        usage_count: newCodeData.usage_count,
        usage_limit: newCodeData.usage_limit,
        code_type: newCodeData.code_type,
        metadata: newCodeData.metadata
      };

      setActiveCodes(prev => [newCode, ...prev]);
      
      // Reset form
      setNewCodeConfig({
        description: '',
        maxUses: 1,
        validityHours: 24,
        sharePersonalInfo: false,
        shareSpiritualInsights: false,
        allowDirectMessage: true
      });

    } catch (error: any) {
      console.error('Error generating pair code:', error);
      setError('Failed to generate pair code. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const deactivateCode = async (codeId: string) => {
    try {
      await database.deactivatePairCode(userId, codeId);
      
      // Move the deactivated code from active to expired list
      setActiveCodes(prev => {
        const deactivatedCode = prev.find(code => code.id === codeId);
        if (deactivatedCode) {
          const updatedCode = { ...deactivatedCode, is_active: false };
          setExpiredCodes(prevExpired => [updatedCode, ...prevExpired]);
          return prev.filter(code => code.id !== codeId);
        }
        return prev;
      });
    } catch (error: any) {
      console.error('Error deactivating code:', error);
      setError('Failed to deactivate code. Please try again.');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Simple feedback - you could replace with toast notification
      const button = document.activeElement as HTMLButtonElement;
      const originalTitle = button.title;
      button.title = 'Copied!';
      setTimeout(() => {
        button.title = originalTitle;
      }, 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      setError('Failed to copy code to clipboard.');
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  const renderCodeCard = (code: PairCode) => (
    <div key={code.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${code.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
          <div>
            <h4 className="font-mono text-lg font-semibold text-gray-900 dark:text-white">
              {code.code}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {code.metadata?.description || 'No description'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => copyToClipboard(code.code)}
            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
            title="Copy code"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowQRCode(showQRCode === code.id ? null : code.id)}
            className="p-2 text-gray-600 hover:text-purple-600 transition-colors"
            title="Show QR Code"
          >
            <QrCode className="h-4 w-4" />
          </button>
          {code.is_active && (
            <button
              onClick={() => deactivateCode(code.id)}
              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
              title="Deactivate code"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{code.usage_limit - code.usage_count}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Uses Left</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{code.usage_count}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Used</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-purple-600">{code.usage_limit}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Total Limit</p>
        </div>
        <div className="text-center">
          <p className={`text-sm font-medium ${code.is_active ? 'text-green-600' : 'text-red-600'}`}>
            {code.is_active ? getTimeRemaining(code.expires_at) : 'Expired'}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Status</p>
        </div>
      </div>

      {showQRCode === code.id && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
          <div className="w-32 h-32 bg-white mx-auto mb-3 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
            <QrCode className="h-16 w-16 text-gray-400" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            QR Code for easy sharing (Feature coming soon)
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => copyToClipboard(`${window.location.origin}/connect/${code.code}`)}
              className="px-3 py-1 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded text-sm"
            >
              Copy Link
            </button>
            <button
              onClick={() => copyToClipboard(`Join me on HeartConnect using code: ${code.code}`)}
              className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded text-sm"
            >
              Copy Message
            </button>
          </div>
        </div>
      )}

      {/* Privacy Settings Display */}
      {code.metadata?.privacy_settings && (
        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Privacy Settings</h5>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1">
              {code.metadata.privacy_settings.share_personal_info ? 
                <Check className="h-3 w-3 text-green-600" /> : 
                <X className="h-3 w-3 text-red-600" />
              }
              <span className="text-gray-600 dark:text-gray-400">Personal Info</span>
            </div>
            <div className="flex items-center gap-1">
              {code.metadata.privacy_settings.share_spiritual_insights ? 
                <Check className="h-3 w-3 text-green-600" /> : 
                <X className="h-3 w-3 text-red-600" />
              }
              <span className="text-gray-600 dark:text-gray-400">Spiritual Insights</span>
            </div>
            <div className="flex items-center gap-1">
              {code.metadata.privacy_settings.allow_direct_message ? 
                <Check className="h-3 w-3 text-green-600" /> : 
                <X className="h-3 w-3 text-red-600" />
              }
              <span className="text-gray-600 dark:text-gray-400">Direct Messaging</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                {code.code_type}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderNewCodeForm = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
          <Plus className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Generate New Pair Code</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Create a secure code for connecting with potential matches</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description (optional)
          </label>
          <input
            type="text"
            value={newCodeConfig.description}
            onChange={(e) => setNewCodeConfig(prev => ({ ...prev, description: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            placeholder="e.g., Coffee meetup, Event connection..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Maximum Uses
            </label>
            <select
              value={newCodeConfig.maxUses}
              onChange={(e) => setNewCodeConfig(prev => ({ ...prev, maxUses: parseInt(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            >
              <option value={1}>1 time use</option>
              <option value={3}>3 times</option>
              <option value={5}>5 times</option>
              <option value={10}>10 times</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Valid for
            </label>
            <select
              value={newCodeConfig.validityHours}
              onChange={(e) => setNewCodeConfig(prev => ({ ...prev, validityHours: parseInt(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            >
              <option value={1}>1 hour</option>
              <option value={6}>6 hours</option>
              <option value={24}>24 hours</option>
              <option value={72}>3 days</option>
              <option value={168}>1 week</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Privacy Settings</h4>
          
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={newCodeConfig.sharePersonalInfo}
              onChange={(e) => setNewCodeConfig(prev => ({ ...prev, sharePersonalInfo: e.target.checked }))}
              className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Share basic profile information (name, photo, location)
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={newCodeConfig.shareSpiritualInsights}
              onChange={(e) => setNewCodeConfig(prev => ({ ...prev, shareSpiritualInsights: e.target.checked }))}
              className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Share spiritual insights summary
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={newCodeConfig.allowDirectMessage}
              onChange={(e) => setNewCodeConfig(prev => ({ ...prev, allowDirectMessage: e.target.checked }))}
              className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Allow direct messaging upon connection
            </span>
          </label>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={generatePairCode}
            disabled={isGenerating}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Generate Code
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading pair codes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <QrCode className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pair Code Management</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Generate and manage codes for connecting with potential matches
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Secure & Private</span>
          </div>
        </div>

        {/* Privacy Notice */}
        {profile && profile.profile_completeness_score < 80 && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-900 dark:text-amber-300 mb-1">
                  Complete Your Profile for Better Connections
                </h4>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  Pair codes work best when your profile is at least 80% complete. 
                  <button className="underline ml-1 hover:text-amber-900" onClick={() => window.open('/profile', '_blank')}>
                    Complete your profile now
                  </button>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Generate New Code */}
      {renderNewCodeForm()}

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === 'active'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Zap className="h-4 w-4" />
            Active Codes ({activeCodes.length})
          </button>
          <button
            onClick={() => setActiveTab('expired')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === 'expired'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Clock className="h-4 w-4" />
            History ({expiredCodes.length})
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'active' && (
            <div className="space-y-4">
              {activeCodes.length > 0 ? (
                activeCodes.map(renderCodeCard)
              ) : (
                <div className="text-center py-8">
                  <QrCode className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Active Codes</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Generate your first pair code to start connecting with potential matches.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'expired' && (
            <div className="space-y-4">
              {expiredCodes.length > 0 ? (
                expiredCodes.map(renderCodeCard)
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Expired Codes</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your expired and used codes will appear here.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">How Pair Codes Work</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">Generate</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Create a unique code with your preferred privacy settings</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">Share</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Share the code via text, QR code, or in person</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">3</div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">Connect</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">They use your code to initiate a secure connection</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PairCodeManagementCenter;
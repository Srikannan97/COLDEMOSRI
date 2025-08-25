import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Eye, 
  EyeOff, 
  Download, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Info,
  Lock,
  Unlock,
  UserX,
  Activity
} from 'lucide-react';
import { MatchmakingSecurity } from '@/lib/matchmaking-security';

interface PrivacySettings {
  profile_visibility: 'hidden' | 'anonymous' | 'limited' | 'full';
  data_sharing_level: 'none' | 'basic' | 'full' | 'custom';
  communication_preferences: 'no_contact' | 'anonymous_only' | 'full';
  spiritual_sharing: 'private' | 'anonymous_analysis_only' | 'shareable';
  discovery_settings: 'undiscoverable' | 'anonymous_only' | 'discoverable';
  location_privacy: 'hidden' | 'city_only' | 'approximate' | 'exact';
  photo_sharing: 'none' | 'anonymous' | 'identifiable';
}

interface ComplianceReport {
  compliant: boolean;
  user_id: string;
  privacy_level: string;
  data_sharing_level: string;
  active_compatibility_results: number;
  active_anonymous_references: number;
  discovery_settings: string;
  communication_preferences: string;
  last_updated: string;
  checks: {
    privacy_settings_configured: boolean;
    data_retention_compliant: boolean;
    anonymous_references_managed: boolean;
  };
}

interface AuditActivity {
  operation_type: string;
  table_name: string;
  created_at: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
}

export const PrivacyDashboard: React.FC = () => {
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings | null>(null);
  const [complianceReport, setComplianceReport] = useState<ComplianceReport | null>(null);
  const [recentActivity, setRecentActivity] = useState<AuditActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    loadPrivacyData();
  }, []);

  const loadPrivacyData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const dashboard = await MatchmakingSecurity.getPrivacyDashboard();
      setPrivacySettings(dashboard.privacy_settings);
      setComplianceReport(dashboard.compliance_report);
      setRecentActivity(dashboard.recent_activity);
    } catch (error) {
      console.error('Failed to load privacy data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load privacy data');
    } finally {
      setLoading(false);
    }
  };

  const updatePrivacySetting = async (key: keyof PrivacySettings, value: string) => {
    if (!privacySettings) return;

    try {
      setUpdating(true);
      const updates = { [key]: value };
      
      await MatchmakingSecurity.updatePrivacySettings(updates);
      
      setPrivacySettings(prev => prev ? { ...prev, [key]: value } : null);
      
      // Reload compliance report
      const newReport = await MatchmakingSecurity.validatePrivacyCompliance();
      setComplianceReport(newReport);
    } catch (error) {
      console.error('Failed to update privacy setting:', error);
      setError(error instanceof Error ? error.message : 'Failed to update setting');
    } finally {
      setUpdating(false);
    }
  };

  const exportUserData = async () => {
    try {
      setUpdating(true);
      const exportData = await MatchmakingSecurity.exportUserData();
      
      // Download as JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `heartconnect-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setShowExportDialog(false);
    } catch (error) {
      console.error('Failed to export data:', error);
      setError(error instanceof Error ? error.message : 'Failed to export data');
    } finally {
      setUpdating(false);
    }
  };

  const anonymizeUserData = async () => {
    try {
      setUpdating(true);
      await MatchmakingSecurity.anonymizeUserData();
      
      // Reload data after anonymization
      await loadPrivacyData();
      setShowDeleteDialog(false);
      
      alert('Your data has been successfully anonymized. Some features may no longer be available.');
    } catch (error) {
      console.error('Failed to anonymize data:', error);
      setError(error instanceof Error ? error.message : 'Failed to anonymize data');
    } finally {
      setUpdating(false);
    }
  };

  const getPrivacyLevelBadge = (level: string) => {
    const levels = {
      'hidden': { color: 'bg-red-500', label: 'Hidden', icon: EyeOff },
      'anonymous': { color: 'bg-yellow-500', label: 'Anonymous', icon: UserX },
      'limited': { color: 'bg-blue-500', label: 'Limited', icon: Lock },
      'full': { color: 'bg-green-500', label: 'Full', icon: Unlock }
    };
    
    const config = levels[level as keyof typeof levels] || levels.limited;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} text-white`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600';
      case 'error': return 'text-red-500';
      case 'warning': return 'text-yellow-500';
      case 'info': return 'text-blue-500';
      default: return 'text-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        <span className="ml-2">Loading privacy dashboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Shield className="w-8 h-8 mr-3 text-purple-600" />
            Privacy & Security Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your privacy settings and data security preferences
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={() => setShowExportDialog(true)}
            variant="outline"
            className="flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
          <Button
            onClick={() => setShowDeleteDialog(true)}
            variant="outline"
            className="flex items-center text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Data
          </Button>
        </div>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Compliance Overview */}
      {complianceReport && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              {complianceReport.compliant ? (
                <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 mr-2 text-yellow-600" />
              )}
              Privacy Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {getPrivacyLevelBadge(complianceReport.privacy_level)}
                </div>
                <div className="text-sm text-gray-500 mt-1">Privacy Level</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {complianceReport.active_compatibility_results}
                </div>
                <div className="text-sm text-gray-500 mt-1">Active Results</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {complianceReport.active_anonymous_references}
                </div>
                <div className="text-sm text-gray-500 mt-1">Anonymous Refs</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${complianceReport.compliant ? 'text-green-600' : 'text-yellow-600'}`}>
                  {complianceReport.compliant ? 'Compliant' : 'Review'}
                </div>
                <div className="text-sm text-gray-500 mt-1">Status</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lock className="w-5 h-5 mr-2" />
              Privacy Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {privacySettings && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Profile Visibility</label>
                  <select
                    value={privacySettings.profile_visibility}
                    onChange={(e) => updatePrivacySetting('profile_visibility', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="hidden">Hidden - Not discoverable</option>
                    <option value="anonymous">Anonymous - Basic info only</option>
                    <option value="limited">Limited - Selected details</option>
                    <option value="full">Full - All information visible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Data Sharing Level</label>
                  <select
                    value={privacySettings.data_sharing_level}
                    onChange={(e) => updatePrivacySetting('data_sharing_level', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="none">None - No data sharing</option>
                    <option value="basic">Basic - Essential data only</option>
                    <option value="full">Full - All data for matching</option>
                    <option value="custom">Custom - User-defined rules</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Communication Preferences</label>
                  <select
                    value={privacySettings.communication_preferences}
                    onChange={(e) => updatePrivacySetting('communication_preferences', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="no_contact">No Contact - Disabled</option>
                    <option value="anonymous_only">Anonymous Only</option>
                    <option value="full">Full - All communication</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Discovery Settings</label>
                  <select
                    value={privacySettings.discovery_settings}
                    onChange={(e) => updatePrivacySetting('discovery_settings', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="undiscoverable">Undiscoverable</option>
                    <option value="anonymous_only">Anonymous Only</option>
                    <option value="discoverable">Discoverable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location Privacy</label>
                  <select
                    value={privacySettings.location_privacy}
                    onChange={(e) => updatePrivacySetting('location_privacy', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="hidden">Hidden - No location</option>
                    <option value="city_only">City Only</option>
                    <option value="approximate">Approximate Area</option>
                    <option value="exact">Exact Location</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Photo Sharing</label>
                  <select
                    value={privacySettings.photo_sharing}
                    onChange={(e) => updatePrivacySetting('photo_sharing', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="none">None - No photos</option>
                    <option value="anonymous">Anonymous - Blurred/masked</option>
                    <option value="identifiable">Identifiable - Clear photos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Spiritual Data Sharing</label>
                  <select
                    value={privacySettings.spiritual_sharing}
                    onChange={(e) => updatePrivacySetting('spiritual_sharing', e.target.value)}
                    disabled={updating}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="private">Private - Personal use only</option>
                    <option value="anonymous_analysis_only">Anonymous Analysis Only</option>
                    <option value="shareable">Shareable - With matched partners</option>
                  </select>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentActivity.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  <Info className="w-8 h-8 mx-auto mb-2" />
                  No recent activity
                </div>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{activity.operation_type}</span>
                        <Badge variant="outline" className="text-xs">
                          {activity.table_name}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(activity.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className={`font-medium ${getSeverityColor(activity.severity)}`}>
                      {activity.severity}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Data Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Export Your Data</h3>
            <p className="text-gray-600 mb-6">
              This will download all your personal data in JSON format. This includes your profile, 
              preferences, privacy settings, and recent activity logs.
            </p>
            <div className="flex space-x-3">
              <Button onClick={exportUserData} disabled={updating} className="flex-1">
                {updating ? 'Exporting...' : 'Export Data'}
              </Button>
              <Button 
                onClick={() => setShowExportDialog(false)} 
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Data Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4 text-red-600">Delete Your Data</h3>
            <p className="text-gray-600 mb-4">
              This will permanently anonymize all your personal data. This action cannot be undone.
            </p>
            <p className="text-red-600 font-medium mb-6">
              ⚠️ After anonymization, you will lose access to your matches, messages, and personalized recommendations.
            </p>
            <div className="flex space-x-3">
              <Button 
                onClick={anonymizeUserData} 
                disabled={updating}
                variant="outline"
                className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
              >
                {updating ? 'Processing...' : 'Confirm Delete'}
              </Button>
              <Button 
                onClick={() => setShowDeleteDialog(false)} 
                className="flex-1"
              >
                Keep My Data
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
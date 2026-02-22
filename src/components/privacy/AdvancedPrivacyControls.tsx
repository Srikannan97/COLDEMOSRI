/**
 * Advanced Privacy Controls Component
 * Phase 3: Granular privacy permissions with GDPR/CCPA compliance
 * 
 * Features:
 * - 15+ granular permission controls
 * - Data retention management
 * - Real-time audit logs
 * - Export and deletion tools
 * - Privacy dashboard
 */

import React, { useState, useEffect } from 'react'
import { Shield, Eye, Download, Trash2, Clock, AlertTriangle, Check, Settings, User, Heart, Brain, Sparkles, Share2, Bell, Map, Camera, Mic, Activity } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface PrivacyPermission {
  id: string
  category: 'data_collection' | 'data_usage' | 'sharing' | 'marketing' | 'analytics'
  name: string
  description: string
  icon: React.ReactNode
  enabled: boolean
  required: boolean
  dataTypes: string[]
  retentionPeriod?: number // days
  lastModified: Date
}

interface DataRetentionPolicy {
  id: string
  dataType: string
  retentionDays: number
  autoDelete: boolean
  userConfigurable: boolean
  description: string
}

interface AuditLogEntry {
  id: string
  timestamp: Date
  action: 'data_access' | 'permission_change' | 'data_export' | 'data_deletion' | 'sharing_event'
  description: string
  actor: string
  ipAddress?: string
  location?: string
  metadata?: Record<string, any>
}

interface PrivacyMetrics {
  totalDataPoints: number
  dataSharedCount: number
  permissionsChanged: number
  dataExported: number
  lastPrivacyReview: Date
  privacyScore: number
}

const AdvancedPrivacyControls: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'permissions' | 'retention' | 'audit' | 'export' | 'dashboard'>('permissions')
  const [permissions, setPermissions] = useState<PrivacyPermission[]>([])
  const [retentionPolicies, setRetentionPolicies] = useState<DataRetentionPolicy[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([])
  const [privacyMetrics, setPrivacyMetrics] = useState<PrivacyMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<string | null>(null)

  // Initialize default permissions
  useEffect(() => {
    const defaultPermissions: PrivacyPermission[] = [
      {
        id: 'basic_profile',
        category: 'data_collection',
        name: 'Basic Profile Data',
        description: 'Name, email, age, and relationship status for account functionality',
        icon: <User className="w-5 h-5" />,
        enabled: true,
        required: true,
        dataTypes: ['name', 'email', 'age', 'relationship_status'],
        lastModified: new Date()
      },
      {
        id: 'psychological_assessment',
        category: 'data_collection',
        name: 'Psychological Assessment Data',
        description: 'Responses to relationship and personality questionnaires',
        icon: <Brain className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['assessment_responses', 'personality_scores', 'relationship_metrics'],
        retentionPeriod: 1095, // 3 years
        lastModified: new Date()
      },
      {
        id: 'spiritual_insights',
        category: 'data_collection',
        name: 'Spiritual Insight Data',
        description: 'Palmistry photos, birth chart data, numerology information',
        icon: <Sparkles className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['palmistry_photos', 'birth_data', 'numerology_data', 'handwriting_samples'],
        retentionPeriod: 730, // 2 years
        lastModified: new Date()
      },
      {
        id: 'relationship_data',
        category: 'data_collection',
        name: 'Relationship Interaction Data',
        description: 'Messages, shared activities, and milestone tracking',
        icon: <Heart className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['messages', 'shared_activities', 'milestones', 'conflict_resolution'],
        retentionPeriod: 365, // 1 year
        lastModified: new Date()
      },
      {
        id: 'location_data',
        category: 'data_collection',
        name: 'Location Data',
        description: 'Geographic location for cultural context and local features',
        icon: <Map className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['current_location', 'birth_location', 'travel_history'],
        retentionPeriod: 90, // 3 months
        lastModified: new Date()
      },
      {
        id: 'voice_data',
        category: 'data_collection',
        name: 'Voice Analysis Data',
        description: 'Voice recordings for emotional and relationship analysis',
        icon: <Mic className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['voice_recordings', 'emotional_analysis', 'speech_patterns'],
        retentionPeriod: 180, // 6 months
        lastModified: new Date()
      },
      {
        id: 'biometric_data',
        category: 'data_collection',
        name: 'Health & Biometric Data',
        description: 'Heart rate, sleep patterns, and wellness metrics from wearable devices',
        icon: <Activity className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['heart_rate', 'sleep_data', 'activity_levels', 'stress_indicators'],
        retentionPeriod: 365, // 1 year
        lastModified: new Date()
      },
      {
        id: 'photo_data',
        category: 'data_collection',
        name: 'Photo & Visual Data',
        description: 'Profile photos, palmistry images, and handwriting samples',
        icon: <Camera className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['profile_photos', 'palmistry_images', 'handwriting_samples', 'couple_photos'],
        retentionPeriod: 730, // 2 years
        lastModified: new Date()
      },
      {
        id: 'prediction_insights',
        category: 'data_usage',
        name: 'AI Prediction Generation',
        description: 'Use your data to generate personalized future predictions',
        icon: <Brain className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['all_personal_data'],
        lastModified: new Date()
      },
      {
        id: 'personalization',
        category: 'data_usage',
        name: 'Experience Personalisation',
        description: 'Customise interface and recommendations based on your preferences',
        icon: <Settings className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['usage_patterns', 'preferences', 'interaction_history'],
        lastModified: new Date()
      },
      {
        id: 'coach_sharing',
        category: 'sharing',
        name: 'Coach Data Sharing',
        description: 'Share relevant data with assigned relationship coaches',
        icon: <Share2 className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['assessment_data', 'progress_metrics', 'communication_patterns'],
        lastModified: new Date()
      },
      {
        id: 'partner_sharing',
        category: 'sharing',
        name: 'Partner Data Sharing',
        description: 'Share insights and progress with your relationship partner',
        icon: <Heart className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['compatibility_scores', 'shared_goals', 'milestone_progress'],
        lastModified: new Date()
      },
      {
        id: 'anonymous_research',
        category: 'sharing',
        name: 'Anonymous Research Contribution',
        description: 'Contribute anonymized data to improve relationship science',
        icon: <Sparkles className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['anonymized_assessment_data', 'outcome_metrics', 'usage_statistics'],
        lastModified: new Date()
      },
      {
        id: 'marketing_notifications',
        category: 'marketing',
        name: 'Marketing Communications',
        description: 'Receive newsletters, feature updates, and promotional content',
        icon: <Bell className="w-5 h-5" />,
        enabled: false,
        required: false,
        dataTypes: ['email_address', 'usage_preferences', 'feature_interests'],
        lastModified: new Date()
      },
      {
        id: 'usage_analytics',
        category: 'analytics',
        name: 'Usage Analytics',
        description: 'Anonymous usage statistics to improve app performance and features',
        icon: <Eye className="w-5 h-5" />,
        enabled: true,
        required: false,
        dataTypes: ['page_views', 'feature_usage', 'performance_metrics'],
        lastModified: new Date()
      }
    ]

    const defaultRetentionPolicies: DataRetentionPolicy[] = [
      {
        id: 'assessment_data',
        dataType: 'Psychological Assessment Responses',
        retentionDays: 1095, // 3 years
        autoDelete: true,
        userConfigurable: true,
        description: 'Assessment responses are kept for 3 years to track relationship progress, then automatically deleted.'
      },
      {
        id: 'spiritual_data',
        dataType: 'Spiritual Insight Data',
        retentionDays: 730, // 2 years
        autoDelete: true,
        userConfigurable: true,
        description: 'Spiritual analysis data is retained for 2 years for ongoing insights, then automatically deleted.'
      },
      {
        id: 'voice_recordings',
        dataType: 'Voice Recordings',
        retentionDays: 180, // 6 months
        autoDelete: true,
        userConfigurable: true,
        description: 'Voice recordings are kept for 6 months for analysis, then automatically deleted for privacy.'
      },
      {
        id: 'location_data',
        dataType: 'Location Data',
        retentionDays: 90, // 3 months
        autoDelete: true,
        userConfigurable: true,
        description: 'Location data is kept for 3 months for cultural context, then automatically deleted.'
      },
      {
        id: 'biometric_data',
        dataType: 'Health & Biometric Data',
        retentionDays: 365, // 1 year
        autoDelete: true,
        userConfigurable: true,
        description: 'Health data is retained for 1 year for trend analysis, then automatically deleted.'
      }
    ]

    const mockAuditLogs: AuditLogEntry[] = [
      {
        id: '1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        action: 'permission_change',
        description: 'Enabled voice analysis data collection',
        actor: 'User',
        ipAddress: '192.168.1.100'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        action: 'data_access',
        description: 'Coach accessed relationship assessment data',
        actor: 'Coach John Smith',
        ipAddress: '10.0.1.50'
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
        action: 'data_export',
        description: 'User exported personal data in JSON format',
        actor: 'User',
        ipAddress: '192.168.1.100'
      },
      {
        id: '4',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
        action: 'sharing_event',
        description: 'Compatibility scores shared with partner',
        actor: 'System',
        metadata: { 'shared_data_types': ['compatibility_scores', 'relationship_insights'] }
      }
    ]

    const mockPrivacyMetrics: PrivacyMetrics = {
      totalDataPoints: 1247,
      dataSharedCount: 23,
      permissionsChanged: 8,
      dataExported: 2,
      lastPrivacyReview: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
      privacyScore: 87
    }

    setPermissions(defaultPermissions)
    setRetentionPolicies(defaultRetentionPolicies)
    setAuditLogs(mockAuditLogs)
    setPrivacyMetrics(mockPrivacyMetrics)
    setIsLoading(false)
  }, [])

  const handlePermissionToggle = (permissionId: string) => {
    setPermissions(prev => 
      prev.map(permission => 
        permission.id === permissionId && !permission.required
          ? { ...permission, enabled: !permission.enabled, lastModified: new Date() }
          : permission
      )
    )

    // Add audit log entry
    const permission = permissions.find(p => p.id === permissionId)
    if (permission) {
      const newLogEntry: AuditLogEntry = {
        id: Date.now().toString(),
        timestamp: new Date(),
        action: 'permission_change',
        description: `${permission.enabled ? 'Disabled' : 'Enabled'} ${permission.name}`,
        actor: 'User',
        ipAddress: '192.168.1.100'
      }
      setAuditLogs(prev => [newLogEntry, ...prev])
    }
  }

  const handleRetentionUpdate = (policyId: string, newRetentionDays: number) => {
    setRetentionPolicies(prev =>
      prev.map(policy =>
        policy.id === policyId
          ? { ...policy, retentionDays: newRetentionDays }
          : policy
      )
    )
  }

  const handleDataExport = (format: 'json' | 'csv' | 'xml') => {
    // Implement data export logic
    console.log(`Exporting data in ${format} format`)
    
    const newLogEntry: AuditLogEntry = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: 'data_export',
      description: `User exported personal data in ${format.toUpperCase()} format`,
      actor: 'User',
      ipAddress: '192.168.1.100'
    }
    setAuditLogs(prev => [newLogEntry, ...prev])
  }

  const handleDataDeletion = (dataType: string) => {
    if (showDeleteConfirmation === dataType) {
      // Implement data deletion logic
      console.log(`Deleting ${dataType} data`)
      
      const newLogEntry: AuditLogEntry = {
        id: Date.now().toString(),
        timestamp: new Date(),
        action: 'data_deletion',
        description: `User deleted ${dataType} data`,
        actor: 'User',
        ipAddress: '192.168.1.100'
      }
      setAuditLogs(prev => [newLogEntry, ...prev])
      setShowDeleteConfirmation(null)
    } else {
      setShowDeleteConfirmation(dataType)
    }
  }

  const filteredPermissions = permissions.filter(permission =>
    permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    permission.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getPrivacyScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      data_collection: 'bg-blue-100 text-blue-800',
      data_usage: 'bg-purple-100 text-purple-800',
      sharing: 'bg-yellow-100 text-yellow-800',
      marketing: 'bg-red-100 text-red-800',
      analytics: 'bg-green-100 text-green-800'
    }
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Shield className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Privacy & Data Controls</h1>
              <p className="text-gray-600">Manage your data privacy with granular controls</p>
            </div>
          </div>
          {privacyMetrics && (
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900">
                <span className={getPrivacyScoreColor(privacyMetrics.privacyScore)}>
                  {privacyMetrics.privacyScore}
                </span>
                <span className="text-lg text-gray-500">/100</span>
              </div>
              <p className="text-sm text-gray-600">Privacy Score</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <nav className="flex space-x-8 px-6 py-4 border-b border-gray-200">
          {[
            { id: 'permissions', label: 'Permissions', icon: Shield },
            { id: 'retention', label: 'Data Retention', icon: Clock },
            { id: 'audit', label: 'Audit Log', icon: Eye },
            { id: 'export', label: 'Export & Delete', icon: Download },
            { id: 'dashboard', label: 'Privacy Dashboard', icon: Settings }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* Permissions Tab */}
            {activeTab === 'permissions' && (
              <motion.div
                key="permissions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Search */}
                <div className="flex items-center space-x-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Search permissions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div className="text-sm text-gray-500">
                    {filteredPermissions.length} of {permissions.length} permissions
                  </div>
                </div>

                {/* Permissions List */}
                <div className="space-y-4">
                  {filteredPermissions.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          {permission.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{permission.name}</h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(permission.category)}`}>
                              {permission.category.replace('_', ' ')}
                            </span>
                            {permission.required && (
                              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{permission.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>Data types: {permission.dataTypes.join(', ')}</span>
                            {permission.retentionPeriod && (
                              <span>Retention: {Math.floor(permission.retentionPeriod / 30)} months</span>
                            )}
                            <span>Modified: {permission.lastModified.toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => handlePermissionToggle(permission.id)}
                          disabled={permission.required}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            permission.enabled
                              ? 'bg-purple-600'
                              : 'bg-gray-200'
                          } ${permission.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              permission.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Data Retention Tab */}
            {activeTab === 'retention' && (
              <motion.div
                key="retention"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-blue-900">Data Retention Policies</h3>
                      <p className="text-sm text-blue-700 mt-1">
                        Configure how long different types of data are kept. Data will be automatically deleted after the retention period expires.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {retentionPolicies.map((policy) => (
                    <div
                      key={policy.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{policy.dataType}</h3>
                        <p className="text-sm text-gray-600 mt-1">{policy.description}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            policy.autoDelete ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {policy.autoDelete ? 'Auto-delete enabled' : 'Manual deletion only'}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            policy.userConfigurable ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {policy.userConfigurable ? 'User configurable' : 'System managed'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {policy.userConfigurable ? (
                          <select
                            value={policy.retentionDays}
                            onChange={(e) => handleRetentionUpdate(policy.id, parseInt(e.target.value))}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          >
                            <option value={30}>1 month</option>
                            <option value={90}>3 months</option>
                            <option value={180}>6 months</option>
                            <option value={365}>1 year</option>
                            <option value={730}>2 years</option>
                            <option value={1095}>3 years</option>
                            <option value={1825}>5 years</option>
                          </select>
                        ) : (
                          <span className="px-3 py-2 text-sm text-gray-600">
                            {Math.floor(policy.retentionDays / 30)} months
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Audit Log Tab */}
            {activeTab === 'audit' && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Privacy Activity Log</h3>
                  <span className="text-sm text-gray-500">{auditLogs.length} total entries</span>
                </div>

                <div className="space-y-3">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className={`p-2 rounded-lg ${
                        log.action === 'permission_change' ? 'bg-blue-100' :
                        log.action === 'data_access' ? 'bg-yellow-100' :
                        log.action === 'data_export' ? 'bg-green-100' :
                        log.action === 'data_deletion' ? 'bg-red-100' :
                        'bg-purple-100'
                      }`}>
                        {log.action === 'permission_change' && <Settings className="w-4 h-4 text-blue-600" />}
                        {log.action === 'data_access' && <Eye className="w-4 h-4 text-yellow-600" />}
                        {log.action === 'data_export' && <Download className="w-4 h-4 text-green-600" />}
                        {log.action === 'data_deletion' && <Trash2 className="w-4 h-4 text-red-600" />}
                        {log.action === 'sharing_event' && <Share2 className="w-4 h-4 text-purple-600" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{log.description}</p>
                        <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          <span>{log.timestamp.toLocaleString()}</span>
                          <span>Actor: {log.actor}</span>
                          {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                        </div>
                        {log.metadata && (
                          <div className="mt-2 text-xs text-gray-600">
                            <details>
                              <summary className="cursor-pointer hover:text-gray-800">View details</summary>
                              <pre className="mt-1 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                                {JSON.stringify(log.metadata, null, 2)}
                              </pre>
                            </details>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Export & Delete Tab */}
            {activeTab === 'export' && (
              <motion.div
                key="export"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Data Export Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Export Your Data</h3>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <Download className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-900">Data Portability Rights</h4>
                        <p className="text-sm text-green-700 mt-1">
                          You have the right to export all your personal data in a portable format.
                          This includes all your assessments, predictions, and profile information.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { format: 'json', name: 'JSON Format', description: 'Machine-readable format ideal for developers' },
                      { format: 'csv', name: 'CSV Format', description: 'Spreadsheet-compatible format for data analysis' },
                      { format: 'xml', name: 'XML Format', description: 'Structured format for data exchange' }
                    ].map(({ format, name, description }) => (
                      <div key={format} className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900">{name}</h4>
                        <p className="text-sm text-gray-600 mt-1 mb-3">{description}</p>
                        <button
                          onClick={() => handleDataExport(format as any)}
                          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                        >
                          Export as {format.toUpperCase()}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Deletion Section */}
                <div className="space-y-4 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Delete Your Data</h3>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-red-900">Data Deletion Rights</h4>
                        <p className="text-sm text-red-700 mt-1">
                          You can request deletion of specific types of data or your entire account.
                          This action cannot be undone, so please consider exporting your data first.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { type: 'spiritual_data', name: 'Spiritual Insights', description: 'Delete palmistry, astrology, and numerology data' },
                      { type: 'assessment_data', name: 'Assessment Data', description: 'Delete psychological assessment responses' },
                      { type: 'voice_data', name: 'Voice Recordings', description: 'Delete all voice analysis data' },
                      { type: 'photo_data', name: 'Photos & Images', description: 'Delete profile photos and palmistry images' },
                      { type: 'all_data', name: 'Complete Account', description: 'Delete all data and close account permanently' }
                    ].map(({ type, name, description }) => (
                      <div key={type} className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900">{name}</h4>
                        <p className="text-sm text-gray-600 mt-1 mb-3">{description}</p>
                        <button
                          onClick={() => handleDataDeletion(type)}
                          className={`w-full px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                            showDeleteConfirmation === type
                              ? 'bg-red-600 text-white hover:bg-red-700'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {showDeleteConfirmation === type ? 'Click to Confirm Deletion' : 'Request Deletion'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Privacy Dashboard Tab */}
            {activeTab === 'dashboard' && privacyMetrics && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-semibold text-gray-900">Privacy Overview</h3>

                {/* Privacy Score */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Your Privacy Score</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Based on your privacy settings and data sharing preferences
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-4xl font-bold ${getPrivacyScoreColor(privacyMetrics.privacyScore)}`}>
                        {privacyMetrics.privacyScore}
                      </div>
                      <div className="text-sm text-gray-500">out of 100</div>
                    </div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Data Points Collected',
                      value: privacyMetrics.totalDataPoints.toLocaleString(),
                      icon: User,
                      color: 'text-blue-600 bg-blue-100'
                    },
                    {
                      label: 'Times Data Shared',
                      value: privacyMetrics.dataSharedCount.toString(),
                      icon: Share2,
                      color: 'text-yellow-600 bg-yellow-100'
                    },
                    {
                      label: 'Permission Changes',
                      value: privacyMetrics.permissionsChanged.toString(),
                      icon: Settings,
                      color: 'text-purple-600 bg-purple-100'
                    },
                    {
                      label: 'Data Exports',
                      value: privacyMetrics.dataExported.toString(),
                      icon: Download,
                      color: 'text-green-600 bg-green-100'
                    }
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold text-gray-900">{value}</div>
                          <div className="text-sm text-gray-600">{label}</div>
                        </div>
                        <div className={`p-2 rounded-lg ${color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recommendations */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-900">Privacy Recommendations</h4>
                      <ul className="text-sm text-yellow-800 mt-2 space-y-1">
                        <li>• Consider reviewing your data retention settings for voice recordings</li>
                        <li>• Your last privacy review was {Math.floor((Date.now() - privacyMetrics.lastPrivacyReview.getTime()) / (1000 * 60 * 60 * 24))} days ago</li>
                        <li>• Enable two-factor authentication for additional security</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default AdvancedPrivacyControls
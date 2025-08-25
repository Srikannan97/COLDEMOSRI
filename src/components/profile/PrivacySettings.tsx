import React, { useState, useEffect } from 'react';
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Users,
  UserCheck,
  Globe,
  Heart,
  Star,
  Hand,
  Hash,
  PenTool,
  Camera,
  FileText,
  Mail,
  Bell,
  Settings,
  Info,
  AlertTriangle,
  Check,
  Loader
} from 'lucide-react';

interface PrivacySettingsProps {
  settings: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

interface PrivacyData {
  // Profile Visibility
  profile_visibility: 'public' | 'members_only' | 'matches_only' | 'private';
  show_last_active: boolean;
  show_distance: boolean;
  show_age_exactly: boolean; // vs age range
  
  // Data Sharing Consents
  share_with_partner: boolean;
  share_with_coach: boolean;
  allow_raw_text: boolean;
  share_media_with_coach: boolean;
  
  // Spiritual Insights Sharing
  allow_palmistry: boolean;
  allow_astrology: boolean;
  allow_numerology: boolean;
  allow_handwriting: boolean;
  spiritual_insights_visibility: 'private' | 'partner_only' | 'coach_partner' | 'full_access';
  
  // Communication Preferences
  message_privacy: 'anyone' | 'matches_only' | 'verified_only';
  allow_contact_info_sharing: boolean;
  auto_share_contact_after_days: number;
  
  // Notification Preferences
  email_notifications: {
    new_matches: boolean;
    messages: boolean;
    profile_views: boolean;
    coach_updates: boolean;
    system_updates: boolean;
  };
  
  // Data Control
  data_retention_preference: 'indefinite' | '1_year' | '6_months' | '3_months';
  allow_analytics: boolean;
  allow_marketing: boolean;
  third_party_sharing: boolean;
  
  // Advanced Privacy
  block_screenshot: boolean;
  watermark_photos: boolean;
  require_verification: boolean;
  location_precision: 'exact' | 'city' | 'region' | 'hidden';
}

const PrivacySettings: React.FC<PrivacySettingsProps> = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState<PrivacyData>({
    profile_visibility: 'members_only',
    show_last_active: true,
    show_distance: true,
    show_age_exactly: false,
    share_with_partner: true,
    share_with_coach: false,
    allow_raw_text: true,
    share_media_with_coach: false,
    allow_palmistry: false,
    allow_astrology: false,
    allow_numerology: false,
    allow_handwriting: false,
    spiritual_insights_visibility: 'partner_only',
    message_privacy: 'matches_only',
    allow_contact_info_sharing: false,
    auto_share_contact_after_days: 30,
    email_notifications: {
      new_matches: true,
      messages: true,
      profile_views: false,
      coach_updates: true,
      system_updates: true
    },
    data_retention_preference: 'indefinite',
    allow_analytics: true,
    allow_marketing: false,
    third_party_sharing: false,
    block_screenshot: false,
    watermark_photos: false,
    require_verification: false,
    location_precision: 'city'
  });

  const [activeSection, setActiveSection] = useState('visibility');
  const [hasChanges, setHasChanges] = useState(false);
  const [showDataWarning, setShowDataWarning] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        profile_visibility: settings.profile_visibility || 'members_only',
        show_last_active: settings.show_last_active ?? true,
        show_distance: settings.show_distance ?? true,
        show_age_exactly: settings.show_age_exactly ?? false,
        share_with_partner: settings.share_with_partner ?? true,
        share_with_coach: settings.share_with_coach ?? false,
        allow_raw_text: settings.allow_raw_text ?? true,
        share_media_with_coach: settings.share_media_with_coach ?? false,
        allow_palmistry: settings.allow_palmistry ?? false,
        allow_astrology: settings.allow_astrology ?? false,
        allow_numerology: settings.allow_numerology ?? false,
        allow_handwriting: settings.allow_handwriting ?? false,
        spiritual_insights_visibility: settings.spiritual_insights_visibility || 'partner_only',
        message_privacy: settings.message_privacy || 'matches_only',
        allow_contact_info_sharing: settings.allow_contact_info_sharing ?? false,
        auto_share_contact_after_days: settings.auto_share_contact_after_days ?? 30,
        email_notifications: settings.email_notifications || {
          new_matches: true,
          messages: true,
          profile_views: false,
          coach_updates: true,
          system_updates: true
        },
        data_retention_preference: settings.data_retention_preference || 'indefinite',
        allow_analytics: settings.allow_analytics ?? true,
        allow_marketing: settings.allow_marketing ?? false,
        third_party_sharing: settings.third_party_sharing ?? false,
        block_screenshot: settings.block_screenshot ?? false,
        watermark_photos: settings.watermark_photos ?? false,
        require_verification: settings.require_verification ?? false,
        location_precision: settings.location_precision || 'city'
      });
      setHasChanges(false);
    }
  }, [settings]);

  const handleInputChange = (field: keyof PrivacyData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    
    // Show warning for sensitive data changes
    if (['third_party_sharing', 'allow_marketing', 'data_retention_preference'].includes(field)) {
      setShowDataWarning(true);
      setTimeout(() => setShowDataWarning(false), 5000);
    }
  };

  const handleNestedChange = (parent: keyof PrivacyData, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...(prev[parent] as any), [field]: value }
    }));
    setHasChanges(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ privacy_settings: formData });
    setHasChanges(false);
  };

  const sections = [
    { id: 'visibility', label: 'Profile Visibility', icon: Eye },
    { id: 'sharing', label: 'Data Sharing', icon: Users },
    { id: 'spiritual', label: 'Spiritual Insights', icon: Star },
    { id: 'communication', label: 'Communication', icon: Mail },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'advanced', label: 'Advanced Privacy', icon: Settings }
  ];

  const ToggleSwitch = ({ 
    label, 
    description, 
    checked, 
    onChange, 
    warning = false 
  }: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    warning?: boolean;
  }) => (
    <div className={`p-4 rounded-lg border ${warning ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <label className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
            {warning && <AlertTriangle className="h-4 w-4 text-amber-600" />}
            {label}
          </label>
          {description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
            checked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="text-center">
        <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Privacy & Data Settings
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Control how your information is shared and used within HeartConnect
        </p>
      </div>

      {/* Data Warning */}
      {showDataWarning && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <p className="text-amber-800 dark:text-amber-200 text-sm font-medium">
              Privacy setting updated - changes take effect immediately
            </p>
          </div>
        </div>
      )}

      {/* Section Navigation */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
        <div className="flex flex-wrap gap-2">
          {sections.map((section) => {
            const IconComponent = section.icon;
            const isActive = activeSection === section.id;
            
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                {section.label}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Profile Visibility Section */}
        {activeSection === 'visibility' && (
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Eye className="h-5 w-5 text-blue-600" />
                Profile Visibility Settings
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Who can see your profile?
                  </label>
                  <select
                    value={formData.profile_visibility}
                    onChange={(e) => handleInputChange('profile_visibility', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="public">Public - Anyone can view</option>
                    <option value="members_only">Members Only - Registered users</option>
                    <option value="matches_only">Matches Only - Only people you match with</option>
                    <option value="private">Private - Only you and coaches</option>
                  </select>
                </div>

                <ToggleSwitch
                  label="Show Last Active Status"
                  description="Let others see when you were last online"
                  checked={formData.show_last_active}
                  onChange={(checked) => handleInputChange('show_last_active', checked)}
                />

                <ToggleSwitch
                  label="Show Distance"
                  description="Display approximate distance to other users"
                  checked={formData.show_distance}
                  onChange={(checked) => handleInputChange('show_distance', checked)}
                />

                <ToggleSwitch
                  label="Show Exact Age"
                  description="Show your exact age instead of age range"
                  checked={formData.show_age_exactly}
                  onChange={(checked) => handleInputChange('show_age_exactly', checked)}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Location Precision
                  </label>
                  <select
                    value={formData.location_precision}
                    onChange={(e) => handleInputChange('location_precision', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="exact">Exact Location</option>
                    <option value="city">City Level</option>
                    <option value="region">Region/State Level</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data Sharing Section */}
        {activeSection === 'sharing' && (
          <div className="space-y-6">
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                Data Sharing Consents
              </h3>

              <div className="space-y-4">
                <ToggleSwitch
                  label="Share Assessment Results with Partner"
                  description="Allow your partner to see your relationship assessment results"
                  checked={formData.share_with_partner}
                  onChange={(checked) => handleInputChange('share_with_partner', checked)}
                />

                <ToggleSwitch
                  label="Share Data with Assigned Coach"
                  description="Give your coach access to assessment data for personalized guidance"
                  checked={formData.share_with_coach}
                  onChange={(checked) => handleInputChange('share_with_coach', checked)}
                />

                <ToggleSwitch
                  label="Allow Raw Text Analysis"
                  description="Enable AI analysis of your written responses for deeper insights"
                  checked={formData.allow_raw_text}
                  onChange={(checked) => handleInputChange('allow_raw_text', checked)}
                />

                <ToggleSwitch
                  label="Share Photos/Media with Coach"
                  description="Allow coaches to see uploaded photos for spiritual insights analysis"
                  checked={formData.share_media_with_coach}
                  onChange={(checked) => handleInputChange('share_media_with_coach', checked)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Spiritual Insights Section */}
        {activeSection === 'spiritual' && (
          <div className="space-y-6">
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-purple-600" />
                Spiritual Insights Privacy
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <Hand className="h-6 w-6 text-amber-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">Palmistry</span>
                        <button
                          type="button"
                          onClick={() => handleInputChange('allow_palmistry', !formData.allow_palmistry)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            formData.allow_palmistry ? 'bg-amber-600' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-lg transition-transform ${
                              formData.allow_palmistry ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <Star className="h-6 w-6 text-blue-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">Astrology</span>
                        <button
                          type="button"
                          onClick={() => handleInputChange('allow_astrology', !formData.allow_astrology)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            formData.allow_astrology ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-lg transition-transform ${
                              formData.allow_astrology ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                    <Hash className="h-6 w-6 text-teal-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">Numerology</span>
                        <button
                          type="button"
                          onClick={() => handleInputChange('allow_numerology', !formData.allow_numerology)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            formData.allow_numerology ? 'bg-teal-600' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-lg transition-transform ${
                              formData.allow_numerology ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                    <PenTool className="h-6 w-6 text-indigo-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">Handwriting</span>
                        <button
                          type="button"
                          onClick={() => handleInputChange('allow_handwriting', !formData.allow_handwriting)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            formData.allow_handwriting ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-lg transition-transform ${
                              formData.allow_handwriting ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Spiritual Insights Visibility
                  </label>
                  <select
                    value={formData.spiritual_insights_visibility}
                    onChange={(e) => handleInputChange('spiritual_insights_visibility', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="private">Private - Only visible to you</option>
                    <option value="partner_only">Partner Only - Share with matched partners</option>
                    <option value="coach_partner">Coach & Partner - Share with coach and partners</option>
                    <option value="full_access">Full Access - Visible in matchmaking algorithm</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Communication Section */}
        {activeSection === 'communication' && (
          <div className="space-y-6">
            <div className="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-rose-600" />
                Communication Privacy
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Who can message you?
                  </label>
                  <select
                    value={formData.message_privacy}
                    onChange={(e) => handleInputChange('message_privacy', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="anyone">Anyone on the platform</option>
                    <option value="matches_only">Matches only</option>
                    <option value="verified_only">Verified users only</option>
                  </select>
                </div>

                <ToggleSwitch
                  label="Allow Contact Info Sharing"
                  description="Let matches share phone/email after connecting"
                  checked={formData.allow_contact_info_sharing}
                  onChange={(checked) => handleInputChange('allow_contact_info_sharing', checked)}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Auto-share contact info after: {formData.auto_share_contact_after_days} days
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="90"
                    value={formData.auto_share_contact_after_days}
                    onChange={(e) => handleInputChange('auto_share_contact_after_days', Number(e.target.value))}
                    className="w-full"
                    disabled={!formData.allow_contact_info_sharing}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1 day</span>
                    <span>90 days</span>
                  </div>
                </div>

                <ToggleSwitch
                  label="Require Identity Verification"
                  description="Only show your profile to verified users"
                  checked={formData.require_verification}
                  onChange={(checked) => handleInputChange('require_verification', checked)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Notifications Section */}
        {activeSection === 'notifications' && (
          <div className="space-y-6">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Bell className="h-5 w-5 text-yellow-600" />
                Email Notification Preferences
              </h3>

              <div className="space-y-4">
                <ToggleSwitch
                  label="New Matches"
                  description="Get notified when you have a new match"
                  checked={formData.email_notifications.new_matches}
                  onChange={(checked) => handleNestedChange('email_notifications', 'new_matches', checked)}
                />

                <ToggleSwitch
                  label="Messages"
                  description="Get notified when you receive new messages"
                  checked={formData.email_notifications.messages}
                  onChange={(checked) => handleNestedChange('email_notifications', 'messages', checked)}
                />

                <ToggleSwitch
                  label="Profile Views"
                  description="Get notified when someone views your profile"
                  checked={formData.email_notifications.profile_views}
                  onChange={(checked) => handleNestedChange('email_notifications', 'profile_views', checked)}
                />

                <ToggleSwitch
                  label="Coach Updates"
                  description="Get notified about updates from your assigned coach"
                  checked={formData.email_notifications.coach_updates}
                  onChange={(checked) => handleNestedChange('email_notifications', 'coach_updates', checked)}
                />

                <ToggleSwitch
                  label="System Updates"
                  description="Get notified about important system updates and features"
                  checked={formData.email_notifications.system_updates}
                  onChange={(checked) => handleNestedChange('email_notifications', 'system_updates', checked)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Advanced Privacy Section */}
        {activeSection === 'advanced' && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Settings className="h-5 w-5 text-gray-600" />
                Advanced Privacy Controls
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Data Retention Preference
                  </label>
                  <select
                    value={formData.data_retention_preference}
                    onChange={(e) => handleInputChange('data_retention_preference', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 dark:bg-gray-600 dark:text-white"
                  >
                    <option value="indefinite">Keep indefinitely</option>
                    <option value="1_year">Delete after 1 year</option>
                    <option value="6_months">Delete after 6 months</option>
                    <option value="3_months">Delete after 3 months</option>
                  </select>
                </div>

                <ToggleSwitch
                  label="Allow Analytics"
                  description="Help improve the platform by sharing anonymous usage data"
                  checked={formData.allow_analytics}
                  onChange={(checked) => handleInputChange('allow_analytics', checked)}
                />

                <ToggleSwitch
                  label="Marketing Communications"
                  description="Receive promotional emails about HeartConnect features and events"
                  checked={formData.allow_marketing}
                  onChange={(checked) => handleInputChange('allow_marketing', checked)}
                  warning={true}
                />

                <ToggleSwitch
                  label="Third-party Data Sharing"
                  description="Share anonymized data with research institutions and partners"
                  checked={formData.third_party_sharing}
                  onChange={(checked) => handleInputChange('third_party_sharing', checked)}
                  warning={true}
                />

                <ToggleSwitch
                  label="Block Screenshots"
                  description="Attempt to prevent screenshots of your profile (not foolproof)"
                  checked={formData.block_screenshot}
                  onChange={(checked) => handleInputChange('block_screenshot', checked)}
                />

                <ToggleSwitch
                  label="Watermark Photos"
                  description="Add subtle watermarks to your uploaded photos"
                  checked={formData.watermark_photos}
                  onChange={(checked) => handleInputChange('watermark_photos', checked)}
                />
              </div>
            </div>

            {/* Privacy Notice */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-1">
                    Your Privacy Rights
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    You have the right to access, correct, or delete your personal data at any time. 
                    For more information about how we protect your privacy, please review our{' '}
                    <a href="/privacy" className="underline hover:no-underline">Privacy Policy</a>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {hasChanges && 'You have unsaved privacy changes'}
          </div>
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save Privacy Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PrivacySettings;
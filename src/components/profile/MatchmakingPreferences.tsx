import React, { useState, useEffect } from 'react';
import {
  Heart,
  Star,
  Users,
  MapPin,
  Calendar,
  Search,
  Filter,
  Sliders,
  Hand,
  Hash,
  PenTool,
  Shield,
  Target,
  Info,
  Check,
  Loader,
  AlertCircle
} from 'lucide-react';

interface MatchmakingPreferencesProps {
  preferences: any;
  spiritualPreferences: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

interface PreferenceData {
  // Basic Demographics
  age_range: { min: number; max: number };
  gender_preference: string[];
  location_range_miles: number;
  distance_preference: string;
  
  // Relationship Goals
  relationship_type: string;
  timeline_expectations: string;
  family_plans: string;
  children_preference: string;
  
  // Lifestyle Compatibility
  lifestyle_importance: {
    education: number;
    occupation: number;
    income: number;
    religion: number;
    political_views: number;
    exercise_habits: number;
    social_habits: number;
    communication_style: number;
  };
  
  // Deal Breakers
  deal_breakers: string[];
  
  // Spiritual Insights Preferences
  spiritual_insights: {
    palmistry_weight: number;
    astrology_weight: number;
    numerology_weight: number;
    handwriting_weight: number;
    compatibility_threshold: number;
  };
  
  // Advanced Preferences
  personality_traits: string[];
  values_importance: string[];
  hobbies_match_importance: number;
  cultural_background_importance: number;
}

const MatchmakingPreferences: React.FC<MatchmakingPreferencesProps> = ({
  preferences,
  spiritualPreferences,
  onSave,
  saving
}) => {
  const [formData, setFormData] = useState<PreferenceData>({
    age_range: { min: 25, max: 35 },
    gender_preference: [],
    location_range_miles: 50,
    distance_preference: 'flexible',
    relationship_type: '',
    timeline_expectations: '',
    family_plans: '',
    children_preference: '',
    lifestyle_importance: {
      education: 3,
      occupation: 2,
      income: 2,
      religion: 3,
      political_views: 2,
      exercise_habits: 2,
      social_habits: 3,
      communication_style: 5
    },
    deal_breakers: [],
    spiritual_insights: {
      palmistry_weight: 3,
      astrology_weight: 3,
      numerology_weight: 3,
      handwriting_weight: 3,
      compatibility_threshold: 70
    },
    personality_traits: [],
    values_importance: [],
    hobbies_match_importance: 3,
    cultural_background_importance: 2
  });

  const [activeSection, setActiveSection] = useState('demographics');
  const [hasChanges, setHasChanges] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (preferences || spiritualPreferences) {
      setFormData({
        age_range: preferences?.age_range || { min: 25, max: 35 },
        gender_preference: preferences?.gender_preference || [],
        location_range_miles: preferences?.location_range_miles || 50,
        distance_preference: preferences?.distance_preference || 'flexible',
        relationship_type: preferences?.relationship_type || '',
        timeline_expectations: preferences?.timeline_expectations || '',
        family_plans: preferences?.family_plans || '',
        children_preference: preferences?.children_preference || '',
        lifestyle_importance: preferences?.lifestyle_importance || {
          education: 3,
          occupation: 2,
          income: 2,
          religion: 3,
          political_views: 2,
          exercise_habits: 2,
          social_habits: 3,
          communication_style: 5
        },
        deal_breakers: preferences?.deal_breakers || [],
        spiritual_insights: spiritualPreferences?.spiritual_insights || {
          palmistry_weight: 3,
          astrology_weight: 3,
          numerology_weight: 3,
          handwriting_weight: 3,
          compatibility_threshold: 70
        },
        personality_traits: preferences?.personality_traits || [],
        values_importance: preferences?.values_importance || [],
        hobbies_match_importance: preferences?.hobbies_match_importance || 3,
        cultural_background_importance: preferences?.cultural_background_importance || 2
      });
      setHasChanges(false);
    }
  }, [preferences, spiritualPreferences]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    
    // Clear errors
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNestedChange = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...prev[parent as keyof PreferenceData], [field]: value }
    }));
    setHasChanges(true);
  };

  const handleArrayToggle = (field: string, value: string) => {
    const currentArray = formData[field as keyof PreferenceData] as string[];
    const updated = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    setFormData(prev => ({ ...prev, [field]: updated }));
    setHasChanges(true);
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (formData.age_range.min >= formData.age_range.max) {
      newErrors.age_range = 'Minimum age must be less than maximum age';
    }

    if (formData.gender_preference.length === 0) {
      newErrors.gender_preference = 'Please select at least one gender preference';
    }

    if (!formData.relationship_type) {
      newErrors.relationship_type = 'Please specify what type of relationship you\'re looking for';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    await onSave({
      matchmaking_preferences: formData,
      spiritual_preferences: {
        spiritual_insights: formData.spiritual_insights
      }
    });
    setHasChanges(false);
  };

  const sections = [
    { id: 'demographics', label: 'Demographics', icon: Users },
    { id: 'relationship', label: 'Relationship Goals', icon: Heart },
    { id: 'lifestyle', label: 'Lifestyle Match', icon: Target },
    { id: 'spiritual', label: 'Spiritual Insights', icon: Star },
    { id: 'advanced', label: 'Advanced', icon: Sliders }
  ];

  const genderOptions = [
    { value: 'man', label: 'Men' },
    { value: 'woman', label: 'Women' },
    { value: 'non-binary', label: 'Non-binary people' }
  ];

  const relationshipTypes = [
    'Long-term committed relationship',
    'Marriage',
    'Dating with potential for something serious',
    'Companionship',
    'Not sure yet, open to see what develops'
  ];

  const timelineOptions = [
    'No rush, when it feels right',
    'Within the next year',
    'Within 2-3 years',
    'Within 5 years',
    'As soon as possible with the right person'
  ];

  const familyPlanOptions = [
    'Definitely want children',
    'Probably want children',
    'Not sure about children',
    'Probably don\'t want children',
    'Definitely don\'t want children',
    'Already have children'
  ];

  const childrenPreferences = [
    'Want children with partner',
    'Open to step-children',
    'No children preference',
    'No children at all'
  ];

  const personalityTraits = [
    'Adventurous', 'Creative', 'Intellectual', 'Humorous', 'Compassionate',
    'Ambitious', 'Laid-back', 'Social', 'Independent', 'Family-oriented',
    'Spiritual', 'Athletic', 'Artistic', 'Career-focused', 'Nurturing'
  ];

  const values = [
    'Honesty', 'Loyalty', 'Communication', 'Respect', 'Trust',
    'Growth', 'Adventure', 'Stability', 'Passion', 'Balance',
    'Family', 'Career success', 'Financial security', 'Health', 'Faith'
  ];

  const dealBreakerOptions = [
    'Smoking', 'Heavy drinking', 'Drug use', 'Dishonesty',
    'Infidelity', 'Lack of ambition', 'Poor communication',
    'Different life goals', 'Financial irresponsibility',
    'Lack of emotional intelligence', 'Disrespectful behavior'
  ];

  const ImportanceSlider = ({ label, value, onChange, description }: {
    label: string;
    value: number;
    onChange: (value: number) => void;
    description?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <span className={`text-xs px-2 py-1 rounded ${
          value <= 2 ? 'bg-gray-100 text-gray-600' :
          value <= 3 ? 'bg-yellow-100 text-yellow-600' :
          value <= 4 ? 'bg-orange-100 text-orange-600' :
          'bg-red-100 text-red-600'
        }`}>
          {['Not Important', 'Slightly Important', 'Moderately Important', 'Very Important', 'Extremely Important'][value - 1]}
        </span>
      </div>
      <input
        type="range"
        min="1"
        max="5"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
      />
      {description && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="text-center">
        <Heart className="h-12 w-12 text-purple-600 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Matchmaking Preferences
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Help us find your ideal match by setting your preferences and priorities
        </p>
      </div>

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
                    ? 'bg-purple-600 text-white'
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
        {/* Demographics Section */}
        {activeSection === 'demographics' && (
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Basic Demographics
              </h3>

              {/* Age Range */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Age Range: {formData.age_range.min} - {formData.age_range.max} years old
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <label className="text-xs text-gray-500">Minimum Age</label>
                      <input
                        type="range"
                        min="18"
                        max="80"
                        value={formData.age_range.min}
                        onChange={(e) => handleNestedChange('age_range', 'min', Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-gray-500">Maximum Age</label>
                      <input
                        type="range"
                        min="18"
                        max="80"
                        value={formData.age_range.max}
                        onChange={(e) => handleNestedChange('age_range', 'max', Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>
                  {errors.age_range && (
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.age_range}</p>
                  )}
                </div>

                {/* Gender Preference */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    I'm interested in meeting: *
                  </label>
                  <div className="space-y-2">
                    {genderOptions.map((option) => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.gender_preference.includes(option.value)}
                          onChange={() => handleArrayToggle('gender_preference', option.value)}
                          className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.gender_preference && (
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.gender_preference}</p>
                  )}
                </div>

                {/* Location Preferences */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Distance: Within {formData.location_range_miles} miles
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="500"
                    value={formData.location_range_miles}
                    onChange={(e) => handleInputChange('location_range_miles', Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Distance Flexibility
                  </label>
                  <select
                    value={formData.distance_preference}
                    onChange={(e) => handleInputChange('distance_preference', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="strict">Strict - must be within range</option>
                    <option value="flexible">Flexible - open to exceptions for great matches</option>
                    <option value="very-flexible">Very flexible - distance isn't important</option>
                    <option value="relocate">Open to relocating for the right person</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Relationship Goals Section */}
        {activeSection === 'relationship' && (
          <div className="space-y-6">
            <div className="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-600" />
                Relationship Goals
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    I'm looking for: *
                  </label>
                  <select
                    value={formData.relationship_type}
                    onChange={(e) => handleInputChange('relationship_type', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-gray-700 dark:text-white ${
                      errors.relationship_type ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <option value="">Select relationship type</option>
                    {relationshipTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  {errors.relationship_type && (
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.relationship_type}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Timeline Expectations
                  </label>
                  <select
                    value={formData.timeline_expectations}
                    onChange={(e) => handleInputChange('timeline_expectations', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Select timeline</option>
                    {timelineOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Family Plans
                  </label>
                  <select
                    value={formData.family_plans}
                    onChange={(e) => handleInputChange('family_plans', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Select family plans</option>
                    {familyPlanOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Children Preference
                  </label>
                  <select
                    value={formData.children_preference}
                    onChange={(e) => handleInputChange('children_preference', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Select preference</option>
                    {childrenPreferences.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lifestyle Compatibility Section */}
        {activeSection === 'lifestyle' && (
          <div className="space-y-6">
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-green-600" />
                Lifestyle Compatibility Importance
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Rate how important each factor is when matching with potential partners
              </p>

              <div className="space-y-4">
                <ImportanceSlider
                  label="Education Level"
                  value={formData.lifestyle_importance.education}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'education', value)}
                />
                <ImportanceSlider
                  label="Occupation/Career"
                  value={formData.lifestyle_importance.occupation}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'occupation', value)}
                />
                <ImportanceSlider
                  label="Income Level"
                  value={formData.lifestyle_importance.income}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'income', value)}
                />
                <ImportanceSlider
                  label="Religious Beliefs"
                  value={formData.lifestyle_importance.religion}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'religion', value)}
                />
                <ImportanceSlider
                  label="Political Views"
                  value={formData.lifestyle_importance.political_views}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'political_views', value)}
                />
                <ImportanceSlider
                  label="Exercise/Health Habits"
                  value={formData.lifestyle_importance.exercise_habits}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'exercise_habits', value)}
                />
                <ImportanceSlider
                  label="Social Habits"
                  value={formData.lifestyle_importance.social_habits}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'social_habits', value)}
                />
                <ImportanceSlider
                  label="Communication Style"
                  value={formData.lifestyle_importance.communication_style}
                  onChange={(value) => handleNestedChange('lifestyle_importance', 'communication_style', value)}
                  description="How well you communicate and resolve conflicts together"
                />
              </div>
            </div>

            {/* Deal Breakers */}
            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-600" />
                Deal Breakers
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Select factors that would be absolute deal breakers for you
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {dealBreakerOptions.map((option) => (
                  <label key={option} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.deal_breakers.includes(option)}
                      onChange={() => handleArrayToggle('deal_breakers', option)}
                      className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {option}
                    </span>
                  </label>
                ))}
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
                Spiritual Insights Weighting
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Customise how much weight each spiritual insight carries in your compatibility matching
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <Hand className="h-6 w-6 text-amber-600" />
                  <div className="flex-1">
                    <ImportanceSlider
                      label="Palmistry Analysis"
                      value={formData.spiritual_insights.palmistry_weight}
                      onChange={(value) => handleNestedChange('spiritual_insights', 'palmistry_weight', value)}
                      description="Hand reading for personality and compatibility traits"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Star className="h-6 w-6 text-blue-600" />
                  <div className="flex-1">
                    <ImportanceSlider
                      label="Astrology Compatibility"
                      value={formData.spiritual_insights.astrology_weight}
                      onChange={(value) => handleNestedChange('spiritual_insights', 'astrology_weight', value)}
                      description="Birth chart analysis and planetary compatibility"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                  <Hash className="h-6 w-6 text-teal-600" />
                  <div className="flex-1">
                    <ImportanceSlider
                      label="Numerology Matching"
                      value={formData.spiritual_insights.numerology_weight}
                      onChange={(value) => handleNestedChange('spiritual_insights', 'numerology_weight', value)}
                      description="Life path numbers and name compatibility"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <PenTool className="h-6 w-6 text-indigo-600" />
                  <div className="flex-1">
                    <ImportanceSlider
                      label="Handwriting Analysis"
                      value={formData.spiritual_insights.handwriting_weight}
                      onChange={(value) => handleNestedChange('spiritual_insights', 'handwriting_weight', value)}
                      description="Communication style and emotional patterns"
                    />
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Minimum Compatibility Threshold: {formData.spiritual_insights.compatibility_threshold}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={formData.spiritual_insights.compatibility_threshold}
                    onChange={(e) => handleNestedChange('spiritual_insights', 'compatibility_threshold', Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Only show matches above this spiritual compatibility score
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Advanced Preferences Section */}
        {activeSection === 'advanced' && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Sliders className="h-5 w-5 text-gray-600" />
                Advanced Preferences
              </h3>

              <div className="space-y-6">
                {/* Personality Traits */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Desired Personality Traits
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {personalityTraits.map((trait) => (
                      <label key={trait} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.personality_traits.includes(trait)}
                          onChange={() => handleArrayToggle('personality_traits', trait)}
                          className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                          {trait}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Values */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Important Values
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {values.map((value) => (
                      <label key={value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.values_importance.includes(value)}
                          onChange={() => handleArrayToggle('values_importance', value)}
                          className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                          {value}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Additional Preferences */}
                <div className="space-y-4">
                  <ImportanceSlider
                    label="Shared Hobbies/Interests"
                    value={formData.hobbies_match_importance}
                    onChange={(value) => handleInputChange('hobbies_match_importance', value)}
                    description="How important is it that you share common interests?"
                  />

                  <ImportanceSlider
                    label="Cultural Background"
                    value={formData.cultural_background_importance}
                    onChange={(value) => handleInputChange('cultural_background_importance', value)}
                    description="How important is it to share similar cultural backgrounds?"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {hasChanges && 'You have unsaved changes'}
          </div>
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save Preferences
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MatchmakingPreferences;
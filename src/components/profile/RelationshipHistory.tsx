import React, { useState, useEffect } from 'react';
import {
  History,
  Heart,
  Calendar,
  Clock,
  Users,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Info,
  BarChart3,
  Target,
  Lightbulb,
  Check,
  Loader,
  X
} from 'lucide-react';

interface RelationshipHistoryProps {
  history: any[];
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

interface RelationshipEntry {
  id: string;
  relationship_type: 'dating' | 'committed' | 'engaged' | 'married' | 'other';
  duration_months: number;
  ended_date: string;
  ending_reason: string;
  satisfaction_rating: number; // 1-10
  communication_quality: number; // 1-10
  conflict_resolution: number; // 1-10
  intimacy_level: number; // 1-10
  shared_values: number; // 1-10
  key_learnings: string;
  what_worked_well: string[];
  challenges_faced: string[];
  would_change: string;
  dealbreakers_discovered: string[];
  growth_areas: string[];
  patterns_noticed: string;
  is_private: boolean;
}

interface RelationshipPatterns {
  common_challenges: string[];
  recurring_patterns: string[];
  growth_trajectory: string;
  compatibility_insights: string;
  recommendations: string[];
}

const RelationshipHistory: React.FC<RelationshipHistoryProps> = ({ history, onSave, saving }) => {
  const [relationships, setRelationships] = useState<RelationshipEntry[]>([]);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPatterns, setShowPatterns] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'patterns' | 'insights'>('list');
  const [hasChanges, setHasChanges] = useState(false);
  const [patterns, setPatterns] = useState<RelationshipPatterns | null>(null);

  const [newRelationship, setNewRelationship] = useState<Partial<RelationshipEntry>>({
    relationship_type: 'dating',
    duration_months: 1,
    ended_date: '',
    ending_reason: '',
    satisfaction_rating: 5,
    communication_quality: 5,
    conflict_resolution: 5,
    intimacy_level: 5,
    shared_values: 5,
    key_learnings: '',
    what_worked_well: [],
    challenges_faced: [],
    would_change: '',
    dealbreakers_discovered: [],
    growth_areas: [],
    patterns_noticed: '',
    is_private: false
  });

  useEffect(() => {
    if (history) {
      setRelationships(history.map((rel, index) => ({
        id: rel.id || `rel_${index}`,
        ...rel
      })));
      analyzePatterns(history);
    }
  }, [history]);

  const analyzePatterns = (relationshipHistory: any[]) => {
    if (relationshipHistory.length < 2) return;

    // Analyze common patterns
    const challenges = relationshipHistory.flatMap(rel => rel.challenges_faced || []);
    const commonChallenges = [...new Set(challenges)].filter(challenge => 
      challenges.filter(c => c === challenge).length >= 2
    );

    const dealbreakers = relationshipHistory.flatMap(rel => rel.dealbreakers_discovered || []);
    const patterns: RelationshipPatterns = {
      common_challenges: commonChallenges,
      recurring_patterns: relationshipHistory.length >= 3 ? [
        'Communication patterns tend to improve over time',
        'Conflict resolution skills developing',
        'Better at identifying red flags'
      ] : [],
      growth_trajectory: calculateGrowthTrajectory(relationshipHistory),
      compatibility_insights: generateCompatibilityInsights(relationshipHistory),
      recommendations: generateRecommendations(relationshipHistory)
    };

    setPatterns(patterns);
  };

  const calculateGrowthTrajectory = (relationships: any[]): string => {
    if (relationships.length < 2) return 'Not enough data';
    
    const avgSatisfaction = relationships.reduce((sum, rel) => sum + (rel.satisfaction_rating || 0), 0) / relationships.length;
    const avgCommunication = relationships.reduce((sum, rel) => sum + (rel.communication_quality || 0), 0) / relationships.length;
    
    if (avgSatisfaction >= 7 && avgCommunication >= 7) {
      return 'Strong upward trajectory - relationships generally improving in quality';
    } else if (avgSatisfaction >= 5) {
      return 'Steady growth - learning from each relationship experience';
    } else {
      return 'Focus area identified - prioritizing relationship skills development';
    }
  };

  const generateCompatibilityInsights = (relationships: any[]): string => {
    const valueImportance = relationships.reduce((sum, rel) => sum + (rel.shared_values || 0), 0) / relationships.length;
    
    if (valueImportance >= 8) {
      return 'Shared values are crucial for your relationship satisfaction';
    } else if (valueImportance >= 6) {
      return 'Values alignment matters, but flexibility also important';
    } else {
      return 'Consider focusing more on core values compatibility in future matches';
    }
  };

  const generateRecommendations = (relationships: any[]): string[] => {
    const recommendations = [];
    const avgCommunication = relationships.reduce((sum, rel) => sum + (rel.communication_quality || 0), 0) / relationships.length;
    const avgConflictResolution = relationships.reduce((sum, rel) => sum + (rel.conflict_resolution || 0), 0) / relationships.length;
    
    if (avgCommunication < 6) {
      recommendations.push('Focus on improving communication skills');
    }
    if (avgConflictResolution < 6) {
      recommendations.push('Develop healthy conflict resolution strategies');
    }
    
    recommendations.push('Continue reflecting on relationship patterns');
    recommendations.push('Use insights for better matchmaking decisions');
    
    return recommendations;
  };

  const handleInputChange = (field: keyof RelationshipEntry, value: any) => {
    setNewRelationship(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleArrayAdd = (field: keyof RelationshipEntry, value: string) => {
    if (!value.trim()) return;
    
    const currentArray = (newRelationship[field] as string[]) || [];
    if (!currentArray.includes(value.trim())) {
      setNewRelationship(prev => ({
        ...prev,
        [field]: [...currentArray, value.trim()]
      }));
      setHasChanges(true);
    }
  };

  const handleArrayRemove = (field: keyof RelationshipEntry, index: number) => {
    const currentArray = (newRelationship[field] as string[]) || [];
    setNewRelationship(prev => ({
      ...prev,
      [field]: currentArray.filter((_, i) => i !== index)
    }));
    setHasChanges(true);
  };

  const handleSaveRelationship = () => {
    if (!newRelationship.ending_reason || !newRelationship.key_learnings) return;
    
    const relationship: RelationshipEntry = {
      id: editingId || `rel_${Date.now()}`,
      relationship_type: newRelationship.relationship_type || 'dating',
      duration_months: newRelationship.duration_months || 1,
      ended_date: newRelationship.ended_date || '',
      ending_reason: newRelationship.ending_reason || '',
      satisfaction_rating: newRelationship.satisfaction_rating || 5,
      communication_quality: newRelationship.communication_quality || 5,
      conflict_resolution: newRelationship.conflict_resolution || 5,
      intimacy_level: newRelationship.intimacy_level || 5,
      shared_values: newRelationship.shared_values || 5,
      key_learnings: newRelationship.key_learnings || '',
      what_worked_well: newRelationship.what_worked_well || [],
      challenges_faced: newRelationship.challenges_faced || [],
      would_change: newRelationship.would_change || '',
      dealbreakers_discovered: newRelationship.dealbreakers_discovered || [],
      growth_areas: newRelationship.growth_areas || [],
      patterns_noticed: newRelationship.patterns_noticed || '',
      is_private: newRelationship.is_private || false
    };

    let updatedRelationships;
    if (editingId) {
      updatedRelationships = relationships.map(rel => 
        rel.id === editingId ? relationship : rel
      );
    } else {
      updatedRelationships = [...relationships, relationship];
    }

    setRelationships(updatedRelationships);
    analyzePatterns(updatedRelationships);
    setIsAddingNew(false);
    setEditingId(null);
    resetForm();
    setHasChanges(true);
  };

  const handleDeleteRelationship = (id: string) => {
    const updatedRelationships = relationships.filter(rel => rel.id !== id);
    setRelationships(updatedRelationships);
    analyzePatterns(updatedRelationships);
    setHasChanges(true);
  };

  const resetForm = () => {
    setNewRelationship({
      relationship_type: 'dating',
      duration_months: 1,
      ended_date: '',
      ending_reason: '',
      satisfaction_rating: 5,
      communication_quality: 5,
      conflict_resolution: 5,
      intimacy_level: 5,
      shared_values: 5,
      key_learnings: '',
      what_worked_well: [],
      challenges_faced: [],
      would_change: '',
      dealbreakers_discovered: [],
      growth_areas: [],
      patterns_noticed: '',
      is_private: false
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ relationship_history: relationships });
    setHasChanges(false);
  };

  const RatingSlider = ({ label, value, onChange, description }: {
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
          value <= 3 ? 'bg-red-100 text-red-600' :
          value <= 6 ? 'bg-yellow-100 text-yellow-600' :
          value <= 8 ? 'bg-green-100 text-green-600' :
          'bg-blue-100 text-blue-600'
        }`}>
          {value}/10
        </span>
      </div>
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
      />
      {description && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
      )}
    </div>
  );

  const ArrayInput = ({ label, items, onAdd, onRemove, placeholder }: {
    label: string;
    items: string[];
    onAdd: (value: string) => void;
    onRemove: (index: number) => void;
    placeholder: string;
  }) => {
    const [inputValue, setInputValue] = useState('');
    
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAdd(inputValue);
                setInputValue('');
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
            placeholder={placeholder}
          />
          <button
            type="button"
            onClick={() => { onAdd(inputValue); setInputValue(''); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <span
              key={index}
              className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-lg text-sm flex items-center gap-1"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="hover:text-red-600 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <History className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Relationship History & Patterns
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Reflect on past relationships to improve future matchmaking and personal growth
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-900 dark:text-blue-300">
            Privacy & Confidentiality
          </span>
        </div>
        <p className="text-xs text-blue-800 dark:text-blue-200">
          Your relationship history is kept completely confidential. You control what information 
          is used for matchmaking insights. This reflection tool helps you identify patterns 
          and preferences for better future matches.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
        <div className="flex gap-2">
          {[
            { id: 'list', label: 'Relationships', icon: Users },
            { id: 'patterns', label: 'Patterns', icon: BarChart3 },
            { id: 'insights', label: 'Insights', icon: Lightbulb }
          ].map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                {tab.label}
                {tab.id === 'list' && relationships.length > 0 && (
                  <span className="bg-white/20 text-xs px-1.5 py-0.5 rounded-full">
                    {relationships.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Relationships List Tab */}
        {activeTab === 'list' && (
          <div className="space-y-6">
            {/* Existing Relationships */}
            {relationships.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Previous Relationships ({relationships.length})
                </h3>
                {relationships.map((relationship, index) => (
                  <div
                    key={relationship.id}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white capitalize">
                          {relationship.relationship_type} Relationship
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {relationship.duration_months} months • Ended {relationship.ended_date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {relationship.is_private && (
                          <EyeOff className="h-4 w-4 text-gray-400" title="Private" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(relationship.id);
                            setNewRelationship(relationship);
                            setIsAddingNew(true);
                          }}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRelationship(relationship.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {relationship.satisfaction_rating}/10
                        </div>
                        <div className="text-xs text-gray-500">Overall</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {relationship.communication_quality}/10
                        </div>
                        <div className="text-xs text-gray-500">Communication</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {relationship.conflict_resolution}/10
                        </div>
                        <div className="text-xs text-gray-500">Conflict Res.</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {relationship.intimacy_level}/10
                        </div>
                        <div className="text-xs text-gray-500">Intimacy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {relationship.shared_values}/10
                        </div>
                        <div className="text-xs text-gray-500">Values</div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      <p><span className="font-medium">Why it ended:</span> {relationship.ending_reason}</p>
                      {relationship.key_learnings && (
                        <p className="mt-2"><span className="font-medium">Key learnings:</span> {relationship.key_learnings}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Relationship Button */}
            {!isAddingNew && (
              <button
                type="button"
                onClick={() => setIsAddingNew(true)}
                className="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-gray-600 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              >
                <Plus className="h-8 w-8 mx-auto mb-2" />
                <span className="block font-medium">Add Past Relationship</span>
                <span className="text-sm">Reflect on a previous relationship to improve future matches</span>
              </button>
            )}

            {/* Add/Edit Relationship Form */}
            {isAddingNew && (
              <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6 border border-indigo-200 dark:border-indigo-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-6">
                  {editingId ? 'Edit' : 'Add'} Relationship Details
                </h3>

                <div className="space-y-6">
                  {/* Basic Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Relationship Type
                      </label>
                      <select
                        value={newRelationship.relationship_type}
                        onChange={(e) => handleInputChange('relationship_type', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="dating">Dating</option>
                        <option value="committed">Committed Relationship</option>
                        <option value="engaged">Engaged</option>
                        <option value="married">Married</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Duration (months)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="600"
                        value={newRelationship.duration_months}
                        onChange={(e) => handleInputChange('duration_months', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={newRelationship.ended_date}
                        onChange={(e) => handleInputChange('ended_date', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Ratings */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-4">Rate Different Aspects</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <RatingSlider
                        label="Overall Satisfaction"
                        value={newRelationship.satisfaction_rating || 5}
                        onChange={(value) => handleInputChange('satisfaction_rating', value)}
                        description="How happy were you overall in this relationship?"
                      />
                      <RatingSlider
                        label="Communication Quality"
                        value={newRelationship.communication_quality || 5}
                        onChange={(value) => handleInputChange('communication_quality', value)}
                        description="How well did you communicate with each other?"
                      />
                      <RatingSlider
                        label="Conflict Resolution"
                        value={newRelationship.conflict_resolution || 5}
                        onChange={(value) => handleInputChange('conflict_resolution', value)}
                        description="How well did you handle disagreements and conflicts?"
                      />
                      <RatingSlider
                        label="Intimacy Level"
                        value={newRelationship.intimacy_level || 5}
                        onChange={(value) => handleInputChange('intimacy_level', value)}
                        description="How close and intimate was your connection?"
                      />
                      <RatingSlider
                        label="Shared Values"
                        value={newRelationship.shared_values || 5}
                        onChange={(value) => handleInputChange('shared_values', value)}
                        description="How aligned were your core values and beliefs?"
                      />
                    </div>
                  </div>

                  {/* Text Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Why did the relationship end? *
                      </label>
                      <textarea
                        value={newRelationship.ending_reason}
                        onChange={(e) => handleInputChange('ending_reason', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Be honest about what led to the end of the relationship..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Key learnings from this relationship *
                      </label>
                      <textarea
                        value={newRelationship.key_learnings}
                        onChange={(e) => handleInputChange('key_learnings', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        placeholder="What did you learn about yourself, relationships, or what you want in a partner?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What would you change if you could do it over?
                      </label>
                      <textarea
                        value={newRelationship.would_change}
                        onChange={(e) => handleInputChange('would_change', e.target.value)}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        placeholder="What would you do differently with the wisdom you have now?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Patterns you noticed about yourself in this relationship
                      </label>
                      <textarea
                        value={newRelationship.patterns_noticed}
                        onChange={(e) => handleInputChange('patterns_noticed', e.target.value)}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Any recurring patterns, behaviors, or reactions you noticed about yourself?"
                      />
                    </div>
                  </div>

                  {/* Array Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ArrayInput
                      label="What worked well?"
                      items={newRelationship.what_worked_well || []}
                      onAdd={(value) => handleArrayAdd('what_worked_well', value)}
                      onRemove={(index) => handleArrayRemove('what_worked_well', index)}
                      placeholder="Add something that worked well..."
                    />

                    <ArrayInput
                      label="Main challenges faced"
                      items={newRelationship.challenges_faced || []}
                      onAdd={(value) => handleArrayAdd('challenges_faced', value)}
                      onRemove={(index) => handleArrayRemove('challenges_faced', index)}
                      placeholder="Add a challenge you faced..."
                    />

                    <ArrayInput
                      label="Deal breakers discovered"
                      items={newRelationship.dealbreakers_discovered || []}
                      onAdd={(value) => handleArrayAdd('dealbreakers_discovered', value)}
                      onRemove={(index) => handleArrayRemove('dealbreakers_discovered', index)}
                      placeholder="Add a deal breaker you discovered..."
                    />

                    <ArrayInput
                      label="Areas for personal growth"
                      items={newRelationship.growth_areas || []}
                      onAdd={(value) => handleArrayAdd('growth_areas', value)}
                      onRemove={(index) => handleArrayRemove('growth_areas', index)}
                      placeholder="Add an area for growth..."
                    />
                  </div>

                  {/* Privacy Setting */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="is_private"
                      checked={newRelationship.is_private}
                      onChange={(e) => handleInputChange('is_private', e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="is_private" className="text-sm text-gray-700 dark:text-gray-300">
                      Keep this relationship private (not used for matchmaking insights)
                    </label>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingNew(false);
                        setEditingId(null);
                        resetForm();
                      }}
                      className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveRelationship}
                      disabled={!newRelationship.ending_reason || !newRelationship.key_learnings}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                      {editingId ? 'Update' : 'Save'} Relationship
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Patterns Analysis Tab */}
        {activeTab === 'patterns' && patterns && (
          <div className="space-y-6">
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                Relationship Patterns Analysis
              </h3>

              {patterns.common_challenges.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Common Challenges</h4>
                  <div className="flex flex-wrap gap-2">
                    {patterns.common_challenges.map((challenge, index) => (
                      <span
                        key={index}
                        className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 px-3 py-1 rounded-full text-sm"
                      >
                        {challenge}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Growth Trajectory</h4>
                <p className="text-gray-700 dark:text-gray-300 text-sm bg-white dark:bg-gray-800 p-4 rounded-lg">
                  {patterns.growth_trajectory}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Compatibility Insights</h4>
                <p className="text-gray-700 dark:text-gray-300 text-sm bg-white dark:bg-gray-800 p-4 rounded-lg">
                  {patterns.compatibility_insights}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Insights & Recommendations Tab */}
        {activeTab === 'insights' && patterns && (
          <div className="space-y-6">
            <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-teal-600" />
                Personalized Recommendations
              </h3>

              <div className="space-y-4">
                {patterns.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-white dark:bg-gray-800 p-4 rounded-lg"
                  >
                    <Target className="h-5 w-5 text-teal-600 mt-0.5" />
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium text-sm">
                        {recommendation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Matchmaking Insights */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                How This Helps Your Matchmaking
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Improved Compatibility</h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    Your relationship patterns help us understand what works for you and identify compatible matches.
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Red Flag Detection</h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    We can help you identify potential issues early based on your past experiences.
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Personal Growth</h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    Understanding your patterns supports your relationship skills development.
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Better Questions</h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    Coaching conversations can focus on your specific growth areas and goals.
                  </p>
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
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save Relationship History
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RelationshipHistory;
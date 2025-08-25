import React, { useState } from 'react';
import { X, Lock, Globe, AlertTriangle } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface GroupCreationModalProps {
  onClose: () => void;
  onGroupCreated: () => void;
}

export default function GroupCreationModal({ onClose, onGroupCreated }: GroupCreationModalProps) {
  const { user } = useUser();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'public' as 'public' | 'private',
    category: '',
    guidelines: ''
  });
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'communication', label: 'Communication Skills' },
    { id: 'trust', label: 'Trust & Intimacy' },
    { id: 'conflict', label: 'Conflict Resolution' },
    { id: 'long-distance', label: 'Long Distance Relationships' },
    { id: 'cultural', label: 'Cultural Differences' },
    { id: 'spiritual', label: 'Spiritual Growth' },
    { id: 'parenting', label: 'Co-parenting' },
    { id: 'financial', label: 'Financial Stress' },
    { id: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setLoading(true);

      // Create the group
      const { data: groupData, error: groupError } = await supabase
        .from('peer_support_groups')
        .insert([{
          name: formData.name,
          description: formData.description,
          type: formData.type,
          category: formData.category,
          guidelines: formData.guidelines,
          creator_id: user.id,
          active: true,
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString()
        }])
        .select()
        .single();

      if (groupError) throw groupError;

      // Add creator as first member and moderator
      const [memberError, moderatorError] = await Promise.all([
        supabase.from('group_members').insert([{
          group_id: groupData.id,
          user_id: user.id,
          joined_at: new Date().toISOString()
        }]),
        supabase.from('group_moderators').insert([{
          group_id: groupData.id,
          user_id: user.id,
          assigned_at: new Date().toISOString(),
          permissions: ['moderate_messages', 'manage_members', 'edit_group']
        }])
      ]);

      if (memberError.error) throw memberError.error;
      if (moderatorError.error) throw moderatorError.error;

      // Log group creation activity
      await supabase.from('community_activity').insert([{
        action: 'group_created',
        group_id: groupData.id,
        anonymous_id: `anon_${Math.random().toString(36).substr(2, 9)}`,
        metadata: { category: formData.category, type: formData.type },
        timestamp: new Date().toISOString()
      }]);

      onGroupCreated();
      onClose();
    } catch (error) {
      console.error('Error creating group:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Create Support Group</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Group Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Group Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Communication Champions"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what your group is about and who it's for..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.description.length}/500 characters
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          {/* Privacy Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Privacy Level *
            </label>
            <div className="space-y-3">
              <div
                onClick={() => setFormData(prev => ({ ...prev, type: 'public' }))}
                className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                  formData.type === 'public'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Globe className="h-5 w-5 text-gray-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-gray-900">Public Group</h4>
                  <p className="text-sm text-gray-600">
                    Anyone can find and join this group. Visible in search results.
                  </p>
                </div>
                <input
                  type="radio"
                  name="type"
                  value="public"
                  checked={formData.type === 'public'}
                  onChange={() => {}}
                  className="ml-auto"
                />
              </div>

              <div
                onClick={() => setFormData(prev => ({ ...prev, type: 'private' }))}
                className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                  formData.type === 'private'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Lock className="h-5 w-5 text-gray-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-gray-900">Private Group</h4>
                  <p className="text-sm text-gray-600">
                    Members must be invited or request to join. Not visible in public searches.
                  </p>
                </div>
                <input
                  type="radio"
                  name="type"
                  value="private"
                  checked={formData.type === 'private'}
                  onChange={() => {}}
                  className="ml-auto"
                />
              </div>
            </div>
          </div>

          {/* Group Guidelines */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Group Guidelines (Optional)
            </label>
            <textarea
              value={formData.guidelines}
              onChange={(e) => setFormData(prev => ({ ...prev, guidelines: e.target.value }))}
              placeholder="Set expectations and rules for group members..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              maxLength={1000}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.guidelines.length}/1000 characters
            </p>
          </div>

          {/* Warning */}
          <div className="flex items-start p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-amber-800 font-medium mb-1">Important Reminder</p>
              <p className="text-amber-700">
                As a group creator, you'll become the primary moderator. This means you'll be 
                responsible for maintaining a safe, supportive environment for all members.
              </p>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.name || !formData.description || !formData.category}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
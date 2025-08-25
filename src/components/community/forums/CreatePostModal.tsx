import React, { useState } from 'react';
import { X, AlertTriangle, Eye } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  color: string;
}

interface CreatePostModalProps {
  categories: ForumCategory[];
  onClose: () => void;
  onPostCreated: () => void;
}

export default function CreatePostModal({ categories, onClose, onPostCreated }: CreatePostModalProps) {
  const { user } = useUser();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: ''
  });
  const [anonymousName, setAnonymousName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useState(() => {
    generateAnonymousName();
  });

  const generateAnonymousName = () => {
    const adjectives = [
      'Caring', 'Supportive', 'Understanding', 'Gentle', 'Wise',
      'Compassionate', 'Thoughtful', 'Patient', 'Kind', 'Loving'
    ];
    const nouns = [
      'Heart', 'Soul', 'Spirit', 'Friend', 'Helper',
      'Listener', 'Supporter', 'Guide', 'Companion', 'Angel'
    ];
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const number = Math.floor(Math.random() * 999) + 1;
    
    setAnonymousName(`${adjective}${noun}${number}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setLoading(true);

      // Create the post
      const { data: postData, error: postError } = await supabase
        .from('forum_posts')
        .insert([{
          title: formData.title,
          content: formData.content,
          category: formData.category,
          user_id: user.id,
          anonymous_name: anonymousName,
          created_at: new Date().toISOString(),
          last_activity: new Date().toISOString(),
          is_pinned: false,
          is_solved: false,
          vote_score: 0
        }])
        .select()
        .single();

      if (postError) throw postError;

      // Add tags if provided
      if (formData.tags.trim()) {
        const tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        const tagInserts = tags.map(tag => ({
          post_id: postData.id,
          tag: tag.toLowerCase()
        }));

        await supabase.from('forum_post_tags').insert(tagInserts);
      }

      // Log activity
      await supabase.from('community_activity').insert([{
        action: 'forum_post_created',
        user_id: user.id,
        anonymous_id: anonymousName,
        metadata: { 
          category: formData.category, 
          post_id: postData.id 
        },
        timestamp: new Date().toISOString()
      }]);

      onPostCreated();
      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find(c => c.id === formData.category);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Create New Discussion</h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center px-3 py-1 rounded-lg text-sm transition-colors ${
                showPreview 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Eye className="h-4 w-4 mr-1" />
              Preview
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {showPreview ? (
            // Preview Mode
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Preview</h3>
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-medium mr-3">
                      {anonymousName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{anonymousName}</p>
                      <p className="text-sm text-gray-500">just now</p>
                    </div>
                    {selectedCategory && (
                      <span className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${selectedCategory.color}`}>
                        {selectedCategory.name}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {formData.title || 'Your title will appear here...'}
                  </h3>
                  
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {formData.content || 'Your message content will appear here...'}
                    </p>
                  </div>
                  
                  {formData.tags && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {formData.tags.split(',').map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                        >
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Form Mode
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Anonymous Identity */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-medium mr-3">
                    {anonymousName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">
                      Posting as: <strong>{anonymousName}</strong>
                    </p>
                    <p className="text-sm text-blue-800">
                      Your identity remains completely private. You can regenerate this name if you prefer.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={generateAnonymousName}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                  >
                    Change Name
                  </button>
                </div>
              </div>

              {/* Category Selection */}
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
                      {category.name}
                    </option>
                  ))}
                </select>
                {selectedCategory && (
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedCategory.description}
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discussion Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="What would you like to discuss?"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.title.length}/200 characters
                </p>
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Content *
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Share your thoughts, ask questions, or start a meaningful conversation..."
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  maxLength={5000}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.content.length}/5000 characters
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (Optional)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="relationships, communication, trust (comma separated)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Add relevant tags to help others find your discussion
                </p>
              </div>

              {/* Community Guidelines Reminder */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="text-amber-800 font-medium mb-1">Community Guidelines Reminder</p>
                    <ul className="text-amber-700 space-y-1">
                      <li>• Be respectful and supportive to all community members</li>
                      <li>• Share experiences and advice constructively</li>
                      <li>• Avoid sharing personal identifying information</li>
                      <li>• Report any inappropriate content to moderators</li>
                    </ul>
                  </div>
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
                  disabled={loading || !formData.title || !formData.content || !formData.category}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Publishing...' : 'Publish Discussion'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
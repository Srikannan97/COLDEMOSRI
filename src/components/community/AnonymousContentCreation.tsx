import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  Heart,
  BookOpen,
  Calendar,
  Send,
  Image,
  Paperclip,
  Eye,
  EyeOff,
  Shield,
  AlertTriangle,
  Check,
  X,
  Loader,
  Tag,
  Globe,
  Users,
  Lock,
  Lightbulb,
  Star
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import * as database from '../../lib/database';

interface ContentDraft {
  type: 'discussion' | 'success_story' | 'resource' | 'question' | 'advice';
  title: string;
  content: string;
  tags: string[];
  privacy_level: 'anonymous' | 'pseudonymous' | 'community_verified';
  allow_comments: boolean;
  allow_sharing: boolean;
  content_warnings: string[];
  target_audience: 'everyone' | 'specific_stage' | 'similar_experiences';
}

interface ContentTemplate {
  id: string;
  type: ContentDraft['type'];
  title: string;
  description: string;
  template: string;
  prompts: string[];
}

const AnonymousContentCreation: React.FC = () => {
  const { user } = useAuth();
  const [draft, setDraft] = useState<ContentDraft>({
    type: 'discussion',
    title: '',
    content: '',
    tags: [],
    privacy_level: 'anonymous',
    allow_comments: true,
    allow_sharing: true,
    content_warnings: [],
    target_audience: 'everyone'
  });
  
  const [templates, setTemplates] = useState<ContentTemplate[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [contentWarnings, setContentWarnings] = useState<string[]>([
    'Discussion of relationship challenges',
    'Mental health topics',
    'Family/parenting issues',
    'Financial stress',
    'Long-distance relationships',
    'Past trauma or abuse'
  ]);
  
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    loadContentTemplates();
  }, []);

  const loadContentTemplates = async () => {
    try {
      const templateData = await database.getContentTemplates(draft.type);
      setTemplates(templateData);
    } catch (error) {
      console.error('Failed to load content templates:', error);
    }
  };

  const handleTypeChange = (type: ContentDraft['type']) => {
    setDraft(prev => ({ ...prev, type }));
    loadContentTemplates();
  };

  const handleTemplateSelect = (template: ContentTemplate) => {
    setDraft(prev => ({
      ...prev,
      title: template.title,
      content: template.template
    }));
    setShowTemplates(false);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !draft.tags.includes(tagInput.trim())) {
      setDraft(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setDraft(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleContentWarningToggle = (warning: string) => {
    setDraft(prev => ({
      ...prev,
      content_warnings: prev.content_warnings.includes(warning)
        ? prev.content_warnings.filter(w => w !== warning)
        : [...prev.content_warnings, warning]
    }));
  };

  const handlePublish = async () => {
    if (!draft.title.trim() || !draft.content.trim()) {
      return;
    }

    setIsPublishing(true);
    try {
      await database.createCommunityContent({
        ...draft,
        user_id: user!.id,
        status: 'published'
      });
      
      // Reset form
      setDraft({
        type: 'discussion',
        title: '',
        content: '',
        tags: [],
        privacy_level: 'anonymous',
        allow_comments: true,
        allow_sharing: true,
        content_warnings: [],
        target_audience: 'everyone'
      });
      
      // Show success message
      alert('Content published successfully!');
    } catch (error) {
      console.error('Failed to publish content:', error);
      alert('Failed to publish content. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const getTypeIcon = (type: ContentDraft['type']) => {
    switch (type) {
      case 'discussion': return MessageCircle;
      case 'success_story': return Heart;
      case 'resource': return BookOpen;
      case 'question': return Lightbulb;
      case 'advice': return Star;
      default: return MessageCircle;
    }
  };

  const getPrivacyLevelInfo = (level: string) => {
    switch (level) {
      case 'anonymous':
        return {
          icon: EyeOff,
          title: 'Fully Anonymous',
          description: 'Your identity is completely hidden'
        };
      case 'pseudonymous':
        return {
          icon: Eye,
          title: 'Pseudonymous',
          description: 'Consistent anonymous identity'
        };
      case 'community_verified':
        return {
          icon: Shield,
          title: 'Community Verified',
          description: 'Anonymous but verified member'
        };
      default:
        return {
          icon: EyeOff,
          title: 'Anonymous',
          description: 'Identity protected'
        };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Create Community Content
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Share your experiences, ask questions, or provide resources to help the community
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Content Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Content Type</CardTitle>
                <CardDescription>Choose the type of content you want to create</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { type: 'discussion' as const, label: 'Discussion', icon: MessageCircle, color: 'blue' },
                    { type: 'success_story' as const, label: 'Success Story', icon: Heart, color: 'green' },
                    { type: 'resource' as const, label: 'Resource', icon: BookOpen, color: 'purple' },
                    { type: 'question' as const, label: 'Question', icon: Lightbulb, color: 'yellow' },
                    { type: 'advice' as const, label: 'Advice', icon: Star, color: 'orange' }
                  ].map(({ type, label, icon: Icon, color }) => (
                    <button
                      key={type}
                      onClick={() => handleTypeChange(type)}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        draft.type === type
                          ? `border-${color}-500 bg-${color}-50 dark:bg-${color}-900/20`
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <Icon className={`h-6 w-6 mx-auto mb-2 ${
                        draft.type === type ? `text-${color}-600` : 'text-gray-400'
                      }`} />
                      <div className={`text-sm font-medium ${
                        draft.type === type ? `text-${color}-900 dark:text-${color}-300` : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {label}
                      </div>
                    </button>
                  ))}
                </div>
                
                {templates.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => setShowTemplates(!showTemplates)}
                      className="text-sm text-teal-600 hover:text-teal-700 font-medium"
                    >
                      Use Template ({templates.length} available)
                    </button>
                    
                    {showTemplates && (
                      <div className="mt-3 space-y-2">
                        {templates.map(template => (
                          <button
                            key={template.id}
                            onClick={() => handleTemplateSelect(template)}
                            className="w-full text-left p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <div className="font-medium text-gray-900 dark:text-white">
                              {template.title}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {template.description}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Content Form */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Content Details</CardTitle>
                  <button
                    onClick={() => setIsPreview(!isPreview)}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium"
                  >
                    {isPreview ? <X className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {isPreview ? 'Edit' : 'Preview'}
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isPreview ? (
                  <>
                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter a descriptive title..."
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        maxLength={200}
                      />
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {draft.title.length}/200 characters
                      </div>
                    </div>

                    {/* Content */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Content *
                      </label>
                      <textarea
                        ref={contentRef}
                        value={draft.content}
                        onChange={(e) => setDraft(prev => ({ ...prev, content: e.target.value }))}
                        placeholder="Share your thoughts, experiences, or advice..."
                        rows={8}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white resize-vertical"
                        maxLength={5000}
                      />
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {draft.content.length}/5000 characters
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tags
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                          placeholder="Add a tag..."
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        />
                        <button
                          onClick={handleAddTag}
                          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
                        >
                          <Tag className="h-4 w-4" />
                        </button>
                      </div>
                      {draft.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {draft.tags.map(tag => (
                            <span
                              key={tag}
                              className="flex items-center gap-1 bg-teal-100 dark:bg-teal-900/20 text-teal-800 dark:text-teal-300 px-2 py-1 rounded-full text-sm"
                            >
                              {tag}
                              <button
                                onClick={() => handleRemoveTag(tag)}
                                className="hover:text-teal-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  /* Preview Mode */
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {React.createElement(getTypeIcon(draft.type), { className: 'h-6 w-6 text-teal-600' })}
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {draft.title || 'Untitled'}
                        </h3>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {draft.privacy_level} • {draft.type.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="prose prose-gray dark:prose-invert max-w-none">
                      <p className="whitespace-pre-wrap">
                        {draft.content || 'No content yet...'}
                      </p>
                    </div>
                    
                    {draft.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {draft.tags.map(tag => (
                          <span
                            key={tag}
                            className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded text-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Publish Button */}
            <div className="flex justify-end">
              <button
                onClick={handlePublish}
                disabled={!draft.title.trim() || !draft.content.trim() || isPublishing}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                {isPublishing ? (
                  <Loader className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
                {isPublishing ? 'Publishing...' : 'Publish Content'}
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Privacy Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Privacy Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Privacy Level
                  </label>
                  <div className="space-y-2">
                    {['anonymous', 'pseudonymous', 'community_verified'].map(level => {
                      const info = getPrivacyLevelInfo(level);
                      return (
                        <label
                          key={level}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            draft.privacy_level === level
                              ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="privacy_level"
                            value={level}
                            checked={draft.privacy_level === level}
                            onChange={(e) => setDraft(prev => ({ ...prev, privacy_level: e.target.value as any }))}
                            className="mt-1"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <info.icon className="h-4 w-4" />
                              <span className="font-medium text-gray-900 dark:text-white">
                                {info.title}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {info.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Allow Comments
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.allow_comments}
                      onChange={(e) => setDraft(prev => ({ ...prev, allow_comments: e.target.checked }))}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                  </label>
                  
                  <label className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Allow Sharing
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.allow_sharing}
                      onChange={(e) => setDraft(prev => ({ ...prev, allow_sharing: e.target.checked }))}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Content Warnings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Content Warnings
                </CardTitle>
                <CardDescription>
                  Help others understand the content themes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {contentWarnings.map(warning => (
                    <label
                      key={warning}
                      className="flex items-center gap-3 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={draft.content_warnings.includes(warning)}
                        onChange={() => handleContentWarningToggle(warning)}
                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {warning}
                      </span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Target Audience */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Target Audience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { value: 'everyone', label: 'Everyone', description: 'All community members' },
                    { value: 'specific_stage', label: 'Specific Stage', description: 'People in similar relationship stage' },
                    { value: 'similar_experiences', label: 'Similar Experiences', description: 'Those with similar challenges' }
                  ].map(({ value, label, description }) => (
                    <label
                      key={value}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        draft.target_audience === value
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="target_audience"
                        value={value}
                        checked={draft.target_audience === value}
                        onChange={(e) => setDraft(prev => ({ ...prev, target_audience: e.target.value as any }))}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {label}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {description}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnonymousContentCreation;
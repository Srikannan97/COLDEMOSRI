import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Upload, 
  Save, 
  Eye, 
  Settings, 
  DollarSign,
  Globe,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Tag,
  Clock,
  Star,
  Users,
  AlertCircle
} from 'lucide-react';
import { createMarketplaceResource, getResourceCategories } from '../../lib/marketplace/marketplace-database';
import { uploadFile, getPublicUrl } from '../../lib/database';
import type { MarketplaceResource, ResourceCategory } from '../../types/database';

interface ResourceFormData {
  title: string;
  description: string;
  category: string;
  subcategory: string;
  resource_type: string;
  pricing_model: string;
  price: number;
  currency: string;
  tags: string[];
  difficulty_level: string;
  estimated_duration_minutes: number;
  prerequisites: string[];
  learning_outcomes: string[];
  license: string;
  content_file?: File;
  preview_file?: File;
  thumbnail_file?: File;
  usage_rights: {
    commercial_use: boolean;
    modification_allowed: boolean;
    redistribution_allowed: boolean;
    attribution_required: boolean;
    share_alike: boolean;
    coaching_use: boolean;
    training_use: boolean;
    research_use: boolean;
  };
}

export const ResourceCreator: React.FC = () => {
  const [categories, setCategories] = useState<ResourceCategory[]>([]);
  const [formData, setFormData] = useState<ResourceFormData>({
    title: '',
    description: '',
    category: '',
    subcategory: '',
    resource_type: '',
    pricing_model: 'free',
    price: 0,
    currency: 'usd',
    tags: [],
    difficulty_level: 'beginner',
    estimated_duration_minutes: 0,
    prerequisites: [],
    learning_outcomes: [],
    license: 'proprietary',
    usage_rights: {
      commercial_use: false,
      modification_allowed: false,
      redistribution_allowed: false,
      attribution_required: true,
      share_alike: false,
      coaching_use: true,
      training_use: true,
      research_use: false
    }
  });
  const [currentTag, setCurrentTag] = useState('');
  const [currentPrerequisite, setCurrentPrerequisite] = useState('');
  const [currentOutcome, setCurrentOutcome] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const categoriesData = await getResourceCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleInputChange = (field: keyof ResourceFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUsageRightsChange = (field: keyof ResourceFormData['usage_rights'], value: boolean) => {
    setFormData(prev => ({
      ...prev,
      usage_rights: {
        ...prev.usage_rights,
        [field]: value
      }
    }));
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addPrerequisite = () => {
    if (currentPrerequisite.trim() && !formData.prerequisites.includes(currentPrerequisite.trim())) {
      setFormData(prev => ({
        ...prev,
        prerequisites: [...prev.prerequisites, currentPrerequisite.trim()]
      }));
      setCurrentPrerequisite('');
    }
  };

  const removePrerequisite = (prerequisiteToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      prerequisites: prev.prerequisites.filter(p => p !== prerequisiteToRemove)
    }));
  };

  const addLearningOutcome = () => {
    if (currentOutcome.trim() && !formData.learning_outcomes.includes(currentOutcome.trim())) {
      setFormData(prev => ({
        ...prev,
        learning_outcomes: [...prev.learning_outcomes, currentOutcome.trim()]
      }));
      setCurrentOutcome('');
    }
  };

  const removeLearningOutcome = (outcomeToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      learning_outcomes: prev.learning_outcomes.filter(o => o !== outcomeToRemove)
    }));
  };

  const handleFileUpload = async (file: File, type: 'content' | 'preview' | 'thumbnail'): Promise<string> => {
    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
      const fileName = `${type}_${Date.now()}.${fileExtension}`;
      const filePath = `marketplace-resources/${fileName}`;
      
      await uploadFile('marketplace-files', filePath, file);
      return getPublicUrl('marketplace-files', filePath);
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  const handleSubmit = async (status: 'draft' | 'under_review') => {
    try {
      setSaving(true);
      
      // Upload files if present
      const uploads: Record<string, string> = {};
      
      if (formData.content_file) {
        uploads.content_url = await handleFileUpload(formData.content_file, 'content');
      }
      
      if (formData.preview_file) {
        uploads.preview_url = await handleFileUpload(formData.preview_file, 'preview');
      }
      
      if (formData.thumbnail_file) {
        uploads.thumbnail_url = await handleFileUpload(formData.thumbnail_file, 'thumbnail');
      }

      // Create resource
      const resourceData: Partial<MarketplaceResource> = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        resource_type: formData.resource_type as any,
        pricing_model: formData.pricing_model as any,
        price: formData.price,
        currency: formData.currency,
        tags: formData.tags,
        difficulty_level: formData.difficulty_level as any,
        estimated_duration_minutes: formData.estimated_duration_minutes || undefined,
        prerequisites: formData.prerequisites,
        learning_outcomes: formData.learning_outcomes,
        license: formData.license as any,
        usage_rights: formData.usage_rights,
        status,
        ...uploads
      };

      await createMarketplaceResource(resourceData);
      
      // Reset form or redirect
      alert('Resource created successfully!');
      
    } catch (error) {
      console.error('Error creating resource:', error);
      alert('Error creating resource. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getResourceTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'audio': return <Music className="h-4 w-4" />;
      case 'document': return <FileText className="h-4 w-4" />;
      case 'software': return <Archive className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const estimatePrice = () => {
    // Simple pricing estimation based on type and difficulty
    let basePrice = 0;
    
    switch (formData.resource_type) {
      case 'course': basePrice = 100; break;
      case 'methodology': basePrice = 75; break;
      case 'software': basePrice = 150; break;
      case 'assessment': basePrice = 50; break;
      case 'template': basePrice = 25; break;
      case 'guide': basePrice = 40; break;
      default: basePrice = 30;
    }

    switch (formData.difficulty_level) {
      case 'intermediate': basePrice *= 1.2; break;
      case 'advanced': basePrice *= 1.5; break;
      case 'expert': basePrice *= 2; break;
    }

    return Math.round(basePrice);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Resource</h1>
          <p className="text-gray-600">
            Share your expertise with the coaching community
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="basic-info" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basic-info">Basic Info</TabsTrigger>
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="metadata">Metadata</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              {/* Basic Information Tab */}
              <TabsContent value="basic-info">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Resource Title *
                      </label>
                      <Input
                        type="text"
                        placeholder="Enter a descriptive title for your resource"
                        value={formData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description *
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Describe what your resource covers and how it helps coaches..."
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Resource Type *
                        </label>
                        <Select value={formData.resource_type} onValueChange={(value) => handleInputChange('resource_type', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="methodology">Methodology</SelectItem>
                            <SelectItem value="tool">Tool</SelectItem>
                            <SelectItem value="template">Template</SelectItem>
                            <SelectItem value="course">Course</SelectItem>
                            <SelectItem value="assessment">Assessment</SelectItem>
                            <SelectItem value="guide">Guide</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="audio">Audio</SelectItem>
                            <SelectItem value="document">Document</SelectItem>
                            <SelectItem value="software">Software</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Difficulty Level
                      </label>
                      <Select value={formData.difficulty_level} onValueChange={(value) => handleInputChange('difficulty_level', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                          <SelectItem value="expert">Expert</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estimated Duration (minutes)
                      </label>
                      <Input
                        type="number"
                        placeholder="How long does it take to complete/consume this resource?"
                        value={formData.estimated_duration_minutes}
                        onChange={(e) => handleInputChange('estimated_duration_minutes', parseInt(e.target.value) || 0)}
                      />
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tags
                      </label>
                      <div className="flex gap-2 mb-2">
                        <Input
                          type="text"
                          placeholder="Add a tag..."
                          value={currentTag}
                          onChange={(e) => setCurrentTag(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                          className="flex-1"
                        />
                        <Button type="button" onClick={addTag} className="bg-blue-600 hover:bg-blue-700">
                          <Tag className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-md"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="ml-1 text-blue-600 hover:text-blue-800"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Content Tab */}
              <TabsContent value="content">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="h-5 w-5" />
                      Content Files
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Main Content File */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Main Content File *
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          onChange={(e) => handleInputChange('content_file', e.target.files?.[0])}
                          className="hidden"
                          id="content-file"
                          accept="*/*"
                        />
                        <label htmlFor="content-file" className="cursor-pointer">
                          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            Click to upload your main resource file
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Supports all file types (max 100MB)
                          </p>
                        </label>
                        {formData.content_file && (
                          <p className="mt-2 text-sm text-green-600">
                            Selected: {formData.content_file.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Preview File */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preview/Sample File
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          onChange={(e) => handleInputChange('preview_file', e.target.files?.[0])}
                          className="hidden"
                          id="preview-file"
                          accept="*/*"
                        />
                        <label htmlFor="preview-file" className="cursor-pointer">
                          <Eye className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            Upload a preview or sample of your resource
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Helps potential buyers understand your content
                          </p>
                        </label>
                        {formData.preview_file && (
                          <p className="mt-2 text-sm text-green-600">
                            Selected: {formData.preview_file.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Thumbnail Image
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          onChange={(e) => handleInputChange('thumbnail_file', e.target.files?.[0])}
                          className="hidden"
                          id="thumbnail-file"
                          accept="image/*"
                        />
                        <label htmlFor="thumbnail-file" className="cursor-pointer">
                          <ImageIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            Upload a thumbnail image for your resource
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Recommended: 400x300px, PNG or JPG
                          </p>
                        </label>
                        {formData.thumbnail_file && (
                          <p className="mt-2 text-sm text-green-600">
                            Selected: {formData.thumbnail_file.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Pricing Tab */}
              <TabsContent value="pricing">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Pricing & Monetization
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pricing Model
                      </label>
                      <Select value={formData.pricing_model} onValueChange={(value) => handleInputChange('pricing_model', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select pricing model" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="one_time">One-time Purchase</SelectItem>
                          <SelectItem value="subscription">Subscription</SelectItem>
                          <SelectItem value="pay_per_use">Pay Per Use</SelectItem>
                          <SelectItem value="freemium">Freemium</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {formData.pricing_model !== 'free' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price
                          </label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.price}
                            onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Currency
                          </label>
                          <Select value={formData.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="usd">USD ($)</SelectItem>
                              <SelectItem value="eur">EUR (€)</SelectItem>
                              <SelectItem value="gbp">GBP (£)</SelectItem>
                              <SelectItem value="cad">CAD (C$)</SelectItem>
                              <SelectItem value="aud">AUD (A$)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {formData.pricing_model !== 'free' && (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Star className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">Pricing Suggestion</span>
                        </div>
                        <p className="text-sm text-blue-700">
                          Based on your resource type and difficulty level, a suggested price would be around{' '}
                          <strong>${estimatePrice()}</strong>. You can adjust this based on your content quality and market positioning.
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        License Type
                      </label>
                      <Select value={formData.license} onValueChange={(value) => handleInputChange('license', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select license" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="proprietary">Proprietary (All Rights Reserved)</SelectItem>
                          <SelectItem value="creative_commons">Creative Commons</SelectItem>
                          <SelectItem value="open_source">Open Source</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Metadata Tab */}
              <TabsContent value="metadata">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Additional Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Prerequisites */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prerequisites
                      </label>
                      <div className="flex gap-2 mb-2">
                        <Input
                          type="text"
                          placeholder="Add a prerequisite..."
                          value={currentPrerequisite}
                          onChange={(e) => setCurrentPrerequisite(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPrerequisite())}
                          className="flex-1"
                        />
                        <Button type="button" onClick={addPrerequisite} className="bg-blue-600 hover:bg-blue-700">
                          Add
                        </Button>
                      </div>
                      <div className="space-y-1">
                        {formData.prerequisites.map((prerequisite, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between px-3 py-2 bg-gray-100 rounded-md"
                          >
                            <span className="text-sm">{prerequisite}</span>
                            <button
                              type="button"
                              onClick={() => removePrerequisite(prerequisite)}
                              className="text-red-600 hover:text-red-800"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Learning Outcomes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Learning Outcomes
                      </label>
                      <div className="flex gap-2 mb-2">
                        <Input
                          type="text"
                          placeholder="Add a learning outcome..."
                          value={currentOutcome}
                          onChange={(e) => setCurrentOutcome(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLearningOutcome())}
                          className="flex-1"
                        />
                        <Button type="button" onClick={addLearningOutcome} className="bg-blue-600 hover:bg-blue-700">
                          Add
                        </Button>
                      </div>
                      <div className="space-y-1">
                        {formData.learning_outcomes.map((outcome, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between px-3 py-2 bg-gray-100 rounded-md"
                          >
                            <span className="text-sm">{outcome}</span>
                            <button
                              type="button"
                              onClick={() => removeLearningOutcome(outcome)}
                              className="text-red-600 hover:text-red-800"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      Usage Rights & Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Usage Rights</h4>
                      
                      {Object.entries(formData.usage_rights).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <label className="text-sm text-gray-700 capitalize">
                            {key.replace(/_/g, ' ')}
                          </label>
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={(e) => handleUsageRightsChange(key as any, e.target.checked)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Preview Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center mb-3">
                  {getResourceTypeIcon(formData.resource_type)}
                </div>
                
                <h3 className="font-semibold text-gray-900 mb-2">
                  {formData.title || 'Resource Title'}
                </h3>
                
                <p className="text-sm text-gray-600 mb-3">
                  {formData.description || 'Resource description will appear here...'}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">
                    {formData.pricing_model === 'free' ? 'Free' : `$${formData.price}`}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-md ${
                    formData.difficulty_level === 'beginner' ? 'bg-green-100 text-green-800' :
                    formData.difficulty_level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                    formData.difficulty_level === 'advanced' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {formData.difficulty_level}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Validation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Validation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className={`flex items-center gap-2 ${formData.title ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${formData.title ? 'bg-green-600' : 'bg-red-600'}`} />
                    Title required
                  </div>
                  <div className={`flex items-center gap-2 ${formData.description ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${formData.description ? 'bg-green-600' : 'bg-red-600'}`} />
                    Description required
                  </div>
                  <div className={`flex items-center gap-2 ${formData.category ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${formData.category ? 'bg-green-600' : 'bg-red-600'}`} />
                    Category required
                  </div>
                  <div className={`flex items-center gap-2 ${formData.resource_type ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${formData.resource_type ? 'bg-green-600' : 'bg-red-600'}`} />
                    Resource type required
                  </div>
                  <div className={`flex items-center gap-2 ${formData.content_file ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${formData.content_file ? 'bg-green-600' : 'bg-red-600'}`} />
                    Content file required
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <Button
                  onClick={() => handleSubmit('draft')}
                  disabled={saving}
                  className="w-full bg-gray-600 hover:bg-gray-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Saving...' : 'Save as Draft'}
                </Button>

                <Button
                  onClick={() => handleSubmit('under_review')}
                  disabled={saving || !formData.title || !formData.description || !formData.category || !formData.resource_type}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {saving ? 'Submitting...' : 'Submit for Review'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Resources submitted for review will be evaluated by our quality team before publication.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
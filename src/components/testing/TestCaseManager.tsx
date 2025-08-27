import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Copy, Play, FileText, Save, X, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface TestStep {
  step: number;
  action: string;
  expected: string;
}

interface TestCategory {
  id: string;
  name: string;
  description: string;
  color: string;
}

interface TestCase {
  id?: string;
  title: string;
  description: string;
  category_id: string;
  prerequisites: string;
  test_steps: TestStep[];
  expected_result: string;
  test_data: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  complexity: 'simple' | 'medium' | 'complex';
  test_type: 'functional' | 'ui' | 'integration' | 'performance' | 'security' | 'usability' | 'compatibility';
  browser_requirements: string[];
  device_requirements: string[];
  estimated_duration: number;
  is_active: boolean;
}

export const TestCaseManager: React.FC = () => {
  const { user } = useAuth();
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [categories, setCategories] = useState<TestCategory[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingTestCase, setEditingTestCase] = useState<TestCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<TestCase>({
    title: '',
    description: '',
    category_id: '',
    prerequisites: '',
    test_steps: [{ step: 1, action: '', expected: '' }],
    expected_result: '',
    test_data: {},
    priority: 'medium',
    complexity: 'medium',
    test_type: 'functional',
    browser_requirements: ['chrome', 'firefox', 'safari'],
    device_requirements: ['desktop', 'tablet', 'mobile'],
    estimated_duration: 5,
    is_active: true
  });

  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    type: '',
    search: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadTestCases(), loadCategories()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTestCases = async () => {
    try {
      const { data, error } = await supabase
        .from('manual_test_cases')
        .select(`
          *,
          category:test_categories(id, name, color)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestCases(data || []);
    } catch (error) {
      console.error('Error loading test cases:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('test_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const openEditor = (testCase?: TestCase) => {
    if (testCase) {
      setEditingTestCase(testCase);
      setFormData({ ...testCase });
    } else {
      setEditingTestCase(null);
      setFormData({
        title: '',
        description: '',
        category_id: '',
        prerequisites: '',
        test_steps: [{ step: 1, action: '', expected: '' }],
        expected_result: '',
        test_data: {},
        priority: 'medium',
        complexity: 'medium',
        test_type: 'functional',
        browser_requirements: ['chrome', 'firefox', 'safari'],
        device_requirements: ['desktop', 'tablet', 'mobile'],
        estimated_duration: 5,
        is_active: true
      });
    }
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingTestCase(null);
  };

  const addTestStep = () => {
    setFormData(prev => ({
      ...prev,
      test_steps: [
        ...prev.test_steps,
        { step: prev.test_steps.length + 1, action: '', expected: '' }
      ]
    }));
  };

  const updateTestStep = (index: number, field: keyof TestStep, value: string) => {
    setFormData(prev => ({
      ...prev,
      test_steps: prev.test_steps.map((step, i) => 
        i === index ? { ...step, [field]: value } : step
      )
    }));
  };

  const removeTestStep = (index: number) => {
    if (formData.test_steps.length > 1) {
      setFormData(prev => ({
        ...prev,
        test_steps: prev.test_steps
          .filter((_, i) => i !== index)
          .map((step, i) => ({ ...step, step: i + 1 }))
      }));
    }
  };

  const saveTestCase = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const testCaseData = {
        ...formData,
        created_by: user.id,
        updated_at: new Date().toISOString()
      };

      if (editingTestCase) {
        const { error } = await supabase
          .from('manual_test_cases')
          .update(testCaseData)
          .eq('id', editingTestCase.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('manual_test_cases')
          .insert([testCaseData]);

        if (error) throw error;
      }

      await loadTestCases();
      closeEditor();
      alert('Test case saved successfully!');
    } catch (error) {
      console.error('Error saving test case:', error);
      alert('Error saving test case. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteTestCase = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test case?')) return;

    try {
      const { error } = await supabase
        .from('manual_test_cases')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadTestCases();
      alert('Test case deleted successfully!');
    } catch (error) {
      console.error('Error deleting test case:', error);
      alert('Error deleting test case. Please try again.');
    }
  };

  const duplicateTestCase = async (testCase: TestCase) => {
    const duplicatedCase = {
      ...testCase,
      title: `${testCase.title} (Copy)`,
      id: undefined
    };
    openEditor(duplicatedCase);
  };

  const importTestCases = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const importedCases = JSON.parse(text);
      
      if (!Array.isArray(importedCases)) {
        alert('Invalid file format. Expected an array of test cases.');
        return;
      }

      // Validate and clean imported data
      const validCases = importedCases.filter(testCase => 
        testCase.title && testCase.description && testCase.test_steps
      ).map(testCase => ({
        ...testCase,
        id: undefined, // Remove ID to create new records
        created_by: user?.id,
        created_at: new Date().toISOString()
      }));

      if (validCases.length === 0) {
        alert('No valid test cases found in the file.');
        return;
      }

      const { error } = await supabase
        .from('manual_test_cases')
        .insert(validCases);

      if (error) throw error;

      await loadTestCases();
      alert(`Imported ${validCases.length} test cases successfully!`);
    } catch (error) {
      console.error('Error importing test cases:', error);
      alert('Error importing test cases. Please check the file format.');
    }
  };

  const exportTestCases = () => {
    const dataStr = JSON.stringify(testCases, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `test-cases-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredTestCases = testCases.filter(testCase => {
    const matchesCategory = !filters.category || testCase.category_id === filters.category;
    const matchesPriority = !filters.priority || testCase.priority === filters.priority;
    const matchesType = !filters.type || testCase.test_type === filters.type;
    const matchesSearch = !filters.search || 
      testCase.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      testCase.description.toLowerCase().includes(filters.search.toLowerCase());

    return matchesCategory && matchesPriority && matchesType && matchesSearch;
  });

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'text-red-700 bg-red-200',
      high: 'text-orange-700 bg-orange-200',
      medium: 'text-yellow-700 bg-yellow-200',
      low: 'text-green-700 bg-green-200'
    };
    return colors[priority] || 'text-gray-700 bg-gray-200';
  };

  const getComplexityColor = (complexity: string) => {
    const colors = {
      complex: 'text-red-600 bg-red-100',
      medium: 'text-yellow-600 bg-yellow-100',
      simple: 'text-green-600 bg-green-100'
    };
    return colors[complexity] || 'text-gray-600 bg-gray-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Case Manager</h1>
            <p className="text-gray-600">Create and manage manual test cases</p>
          </div>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 cursor-pointer">
              <Upload size={16} />
              Import
              <input
                type="file"
                accept=".json"
                onChange={importTestCases}
                className="hidden"
              />
            </label>
            <button
              onClick={exportTestCases}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
            >
              <FileText size={16} />
              Export
            </button>
            <button
              onClick={() => openEditor()}
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              <Plus size={16} />
              New Test Case
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="Search test cases..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            >
              <option value="">All Types</option>
              <option value="functional">Functional</option>
              <option value="ui">UI/UX</option>
              <option value="integration">Integration</option>
              <option value="performance">Performance</option>
              <option value="security">Security</option>
              <option value="usability">Usability</option>
              <option value="compatibility">Compatibility</option>
            </select>
          </div>
        </div>
      </div>

      {/* Test Cases Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTestCases.map((testCase) => {
          const category = categories.find(c => c.id === testCase.category_id);
          
          return (
            <div key={testCase.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category?.color || '#6B7280' }}
                      ></span>
                      <span className="text-sm font-medium text-gray-600">
                        {category?.name || 'No Category'}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 leading-tight">
                      {testCase.title}
                    </h3>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(testCase.priority)}`}>
                      {testCase.priority}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {testCase.description}
                </p>

                {/* Metadata */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Type:</span>
                    <span className="font-medium capitalize">{testCase.test_type}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Complexity:</span>
                    <span className={`px-2 py-1 rounded-full font-medium ${getComplexityColor(testCase.complexity)}`}>
                      {testCase.complexity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-medium">{testCase.estimated_duration}m</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Steps:</span>
                    <span className="font-medium">{testCase.test_steps?.length || 0}</span>
                  </div>
                </div>

                {/* Requirements */}
                <div className="mb-4">
                  <div className="text-xs text-gray-500 mb-1">Requirements:</div>
                  <div className="flex flex-wrap gap-1">
                    {testCase.browser_requirements?.slice(0, 3).map(browser => (
                      <span key={browser} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                        {browser}
                      </span>
                    ))}
                    {testCase.device_requirements?.slice(0, 2).map(device => (
                      <span key={device} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                        {device}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditor(testCase)}
                    className="flex items-center justify-center gap-2 bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    <Edit size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => duplicateTestCase(testCase)}
                    className="flex items-center justify-center gap-2 bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    <Copy size={14} />
                    Copy
                  </button>
                  <button
                    onClick={() => testCase.id && deleteTestCase(testCase.id)}
                    className="flex items-center justify-center gap-2 bg-red-100 text-red-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTestCases.length === 0 && (
        <div className="text-center py-12">
          <FileText size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">No test cases found</p>
          <p className="text-gray-400">Create your first test case to get started.</p>
        </div>
      )}

      {/* Test Case Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">
                  {editingTestCase ? 'Edit Test Case' : 'Create New Test Case'}
                </h2>
                <button
                  onClick={closeEditor}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Test case title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.category_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
                  >
                    <option value="">Select category</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.test_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, test_type: e.target.value as any }))}
                  >
                    <option value="functional">Functional</option>
                    <option value="ui">UI/UX</option>
                    <option value="integration">Integration</option>
                    <option value="performance">Performance</option>
                    <option value="security">Security</option>
                    <option value="usability">Usability</option>
                    <option value="compatibility">Compatibility</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.priority}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Complexity</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.complexity}
                    onChange={(e) => setFormData(prev => ({ ...prev, complexity: e.target.value as any }))}
                  >
                    <option value="simple">Simple</option>
                    <option value="medium">Medium</option>
                    <option value="complex">Complex</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    rows={3}
                    placeholder="Detailed description of what this test case validates"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>

              {/* Prerequisites */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prerequisites</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  rows={2}
                  placeholder="Any setup or preconditions required before executing this test"
                  value={formData.prerequisites}
                  onChange={(e) => setFormData(prev => ({ ...prev, prerequisites: e.target.value }))}
                />
              </div>

              {/* Test Steps */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-700">Test Steps *</label>
                  <button
                    type="button"
                    onClick={addTestStep}
                    className="flex items-center gap-2 bg-purple-600 text-white px-3 py-2 rounded-md text-sm hover:bg-purple-700"
                  >
                    <Plus size={14} />
                    Add Step
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.test_steps.map((step, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium text-sm">Step {step.step}</h4>
                        {formData.test_steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTestStep(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Action</label>
                          <textarea
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                            rows={2}
                            placeholder="What action to perform"
                            value={step.action}
                            onChange={(e) => updateTestStep(index, 'action', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Expected Result</label>
                          <textarea
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 text-sm"
                            rows={2}
                            placeholder="What should happen"
                            value={step.expected}
                            onChange={(e) => updateTestStep(index, 'expected', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expected Final Result */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expected Final Result *</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  rows={3}
                  placeholder="Overall expected outcome after completing all test steps"
                  value={formData.expected_result}
                  onChange={(e) => setFormData(prev => ({ ...prev, expected_result: e.target.value }))}
                />
              </div>

              {/* Requirements and Duration */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Duration (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    max="480"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.estimated_duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimated_duration: parseInt(e.target.value) || 5 }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Browser Requirements</label>
                  <div className="space-y-2">
                    {['chrome', 'firefox', 'safari', 'edge'].map(browser => (
                      <label key={browser} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.browser_requirements.includes(browser)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                browser_requirements: [...prev.browser_requirements, browser]
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                browser_requirements: prev.browser_requirements.filter(b => b !== browser)
                              }));
                            }
                          }}
                          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-sm capitalize">{browser}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Device Requirements</label>
                  <div className="space-y-2">
                    {['desktop', 'tablet', 'mobile'].map(device => (
                      <label key={device} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.device_requirements.includes(device)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                device_requirements: [...prev.device_requirements, device]
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                device_requirements: prev.device_requirements.filter(d => d !== device)
                              }));
                            }
                          }}
                          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-sm capitalize">{device}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
              <div className="flex justify-end gap-3">
                <button
                  onClick={closeEditor}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={saveTestCase}
                  disabled={saving || !formData.title || !formData.description || !formData.category_id || !formData.expected_result}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Test Case
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
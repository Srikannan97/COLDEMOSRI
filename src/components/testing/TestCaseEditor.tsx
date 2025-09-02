import React, { useState, useEffect } from 'react';
import { Save, X, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

export interface TestCase {
  id?: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  complexity: 'simple' | 'medium' | 'complex';
  test_type: string;
  test_steps: Array<{
    step: number;
    action: string;
    expected: string;
  }>;
  expected_result: string;
  estimated_duration: number;
  browser_requirements: string[];
  device_requirements: string[];
  is_active: boolean;
}

export interface TestCaseEditorProps {
  testCase?: TestCase;
  onSave: (testCase: TestCase) => void;
  onCancel: () => void;
  isEditing?: boolean;
}

const TestCaseEditor: React.FC<TestCaseEditorProps> = ({
  testCase,
  onSave,
  onCancel,
  isEditing = false
}) => {
  const [formData, setFormData] = useState<TestCase>({
    title: '',
    description: '',
    category: 'functional',
    priority: 'medium',
    complexity: 'medium',
    test_type: 'manual',
    test_steps: [{ step: 1, action: '', expected: '' }],
    expected_result: '',
    estimated_duration: 30,
    browser_requirements: ['chrome'],
    device_requirements: ['desktop'],
    is_active: true,
    ...testCase
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.test_steps.length === 0) {
      newErrors.test_steps = 'At least one test step is required';
    }

    const hasEmptySteps = formData.test_steps.some(step => !step.action.trim() || !step.expected.trim());
    if (hasEmptySteps) {
      newErrors.test_steps = 'All test steps must have action and expected result';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
    }
  };

  const addTestStep = () => {
    const newStep = {
      step: formData.test_steps.length + 1,
      action: '',
      expected: ''
    };
    setFormData({
      ...formData,
      test_steps: [...formData.test_steps, newStep]
    });
  };

  const updateTestStep = (index: number, field: 'action' | 'expected', value: string) => {
    const updatedSteps = formData.test_steps.map((step, i) => 
      i === index ? { ...step, [field]: value } : step
    );
    setFormData({ ...formData, test_steps: updatedSteps });
  };

  const removeTestStep = (index: number) => {
    if (formData.test_steps.length > 1) {
      const updatedSteps = formData.test_steps
        .filter((_, i) => i !== index)
        .map((step, i) => ({ ...step, step: i + 1 }));
      setFormData({ ...formData, test_steps: updatedSteps });
    }
  };

  const toggleBrowserRequirement = (browser: string) => {
    const updated = formData.browser_requirements.includes(browser)
      ? formData.browser_requirements.filter(b => b !== browser)
      : [...formData.browser_requirements, browser];
    setFormData({ ...formData, browser_requirements: updated });
  };

  const toggleDeviceRequirement = (device: string) => {
    const updated = formData.device_requirements.includes(device)
      ? formData.device_requirements.filter(d => d !== device)
      : [...formData.device_requirements, device];
    setFormData({ ...formData, device_requirements: updated });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Test Case' : 'Create New Test Case'}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Save size={16} />
            Save
          </button>
          <button
            onClick={onCancel}
            className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Case Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter test case title"
            />
            {errors.title && (
              <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                <AlertCircle size={12} />
                {errors.title}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="functional">Functional</option>
              <option value="ui">User Interface</option>
              <option value="integration">Integration</option>
              <option value="performance">Performance</option>
              <option value="security">Security</option>
              <option value="usability">Usability</option>
              <option value="regression">Regression</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Complexity
            </label>
            <select
              value={formData.complexity}
              onChange={(e) => setFormData({ ...formData, complexity: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="simple">Simple</option>
              <option value="medium">Medium</option>
              <option value="complex">Complex</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estimated Duration (minutes)
            </label>
            <input
              type="number"
              value={formData.estimated_duration}
              onChange={(e) => setFormData({ ...formData, estimated_duration: parseInt(e.target.value) || 30 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Describe what this test case validates"
          />
          {errors.description && (
            <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
              <AlertCircle size={12} />
              {errors.description}
            </div>
          )}
        </div>

        {/* Test Steps */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Test Steps *
            </label>
            <button
              onClick={addTestStep}
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
            >
              <Plus size={16} />
              Add Step
            </button>
          </div>

          <div className="space-y-4">
            {formData.test_steps.map((step, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-700">Step {step.step}</span>
                  {formData.test_steps.length > 1 && (
                    <button
                      onClick={() => removeTestStep(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Action
                    </label>
                    <textarea
                      value={step.action}
                      onChange={(e) => updateTestStep(index, 'action', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="What action should be performed?"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Expected Result
                    </label>
                    <textarea
                      value={step.expected}
                      onChange={(e) => updateTestStep(index, 'expected', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="What should happen?"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {errors.test_steps && (
            <div className="flex items-center gap-1 text-red-600 text-xs mt-2">
              <AlertCircle size={12} />
              {errors.test_steps}
            </div>
          )}
        </div>

        {/* Expected Overall Result */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Overall Expected Result
          </label>
          <textarea
            value={formData.expected_result}
            onChange={(e) => setFormData({ ...formData, expected_result: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What should be the overall outcome of this test?"
          />
        </div>

        {/* Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Browser Requirements
            </label>
            <div className="space-y-2">
              {['chrome', 'firefox', 'safari', 'edge'].map(browser => (
                <label key={browser} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.browser_requirements.includes(browser)}
                    onChange={() => toggleBrowserRequirement(browser)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm capitalize">{browser}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Device Requirements
            </label>
            <div className="space-y-2">
              {['desktop', 'tablet', 'mobile'].map(device => (
                <label key={device} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.device_requirements.includes(device)}
                    onChange={() => toggleDeviceRequirement(device)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm capitalize">{device}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Active Status */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Active (available for execution)</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default TestCaseEditor;
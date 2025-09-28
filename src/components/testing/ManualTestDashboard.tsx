import React, { useState, useEffect } from 'react';
import { Plus, Play, CheckCircle, XCircle, Clock, Filter, Search, Upload, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface TestCase {
  id: string;
  title: string;
  description: string;
  category: {
    id: string;
    name: string;
    color: string;
  };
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
  created_at: string;
  is_active: boolean;
}

interface TestExecution {
  id: string;
  test_case_id: string;
  status: 'pass' | 'fail' | 'blocked' | 'skip';
  executed_by: string;
  executed_at: string;
  actual_result: string;
  failure_reason: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  screenshots: string[];
  notes: string;
  execution_duration: number;
}

export const ManualTestDashboard: React.FC = () => {
  const { user } = useAuth();
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [executions, setExecutions] = useState<TestExecution[]>([]);
  const [selectedTestCase, setSelectedTestCase] = useState<TestCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    status: 'all',
    search: ''
  });

  // Test execution form state
  const [executionForm, setExecutionForm] = useState({
    status: 'pass' as 'pass' | 'fail' | 'blocked' | 'skip',
    actual_result: '',
    failure_reason: '',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    notes: '',
    screenshots: [] as File[],
    browser: '',
    device_type: 'desktop' as 'desktop' | 'tablet' | 'mobile',
    os: ''
  });

  const [showExecutionModal, setShowExecutionModal] = useState(false);
  const [executionStartTime, setExecutionStartTime] = useState<Date | null>(null);

  useEffect(() => {
    loadTestCases();
    loadExecutions();
  }, []);

  const loadTestCases = async () => {
    try {
      const { data, error } = await supabase
        .from('manual_test_cases')
        .select(`
          *,
          category:test_categories(id, name, color)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestCases(data || []);
    } catch (error) {
      console.error('Error loading test cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadExecutions = async () => {
    try {
      const { data, error } = await supabase
        .from('test_executions')
        .select('*')
        .order('executed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setExecutions(data || []);
    } catch (error) {
      console.error('Error loading executions:', error);
    }
  };

  const startTestExecution = (testCase: TestCase) => {
    setSelectedTestCase(testCase);
    setExecutionStartTime(new Date());
    setExecutionForm({
      status: 'pass',
      actual_result: '',
      failure_reason: '',
      severity: 'medium',
      notes: '',
      screenshots: [],
      browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 
               navigator.userAgent.includes('Firefox') ? 'Firefox' : 
               navigator.userAgent.includes('Safari') ? 'Safari' : 'Other',
      device_type: 'desktop',
      os: navigator.platform
    });
    setShowExecutionModal(true);
  };

  const submitExecution = async () => {
    if (!selectedTestCase || !user || !executionStartTime) return;

    setExecuting(true);
    try {
      const executionDuration = Math.round(
        (new Date().getTime() - executionStartTime.getTime()) / (1000 * 60)
      );

      // Upload screenshots if any
      const screenshotUrls: string[] = [];
      for (const file of executionForm.screenshots) {
        const fileName = `${user.id}/${selectedTestCase.id}/${Date.now()}_${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('test-screenshots')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Screenshot upload error:', uploadError);
        } else {
          const { data: urlData } = supabase.storage
            .from('test-screenshots')
            .getPublicUrl(fileName);
          screenshotUrls.push(urlData.publicUrl);
        }
      }

      const executionData = {
        test_case_id: selectedTestCase.id,
        executed_by: user.id,
        executed_at: new Date().toISOString(),
        status: executionForm.status,
        actual_result: executionForm.actual_result,
        failure_reason: executionForm.status === 'fail' ? executionForm.failure_reason : null,
        severity: executionForm.status === 'fail' ? executionForm.severity : null,
        notes: executionForm.notes,
        screenshots: screenshotUrls,
        browser: executionForm.browser,
        device_type: executionForm.device_type,
        os: executionForm.os,
        execution_duration: executionDuration
      };

      const { error } = await supabase
        .from('test_executions')
        .insert([executionData]);

      if (error) throw error;

      // Reload executions and close modal
      await loadExecutions();
      setShowExecutionModal(false);
      setSelectedTestCase(null);

      alert('Test execution recorded successfully!');
    } catch (error) {
      console.error('Error submitting execution:', error);
      alert('Error submitting test execution. Please try again.');
    } finally {
      setExecuting(false);
    }
  };

  const filteredTestCases = testCases.filter(testCase => {
    const matchesCategory = !filters.category || testCase.category?.name === filters.category;
    const matchesPriority = !filters.priority || testCase.priority === filters.priority;
    const matchesSearch = !filters.search || 
      testCase.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      testCase.description.toLowerCase().includes(filters.search.toLowerCase());

    return matchesCategory && matchesPriority && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'text-green-600 bg-green-100';
      case 'fail': return 'text-red-600 bg-red-100';
      case 'blocked': return 'text-yellow-600 bg-yellow-100';
      case 'skip': return 'text-gray-600 bg-gray-100';
      default: return 'text-blue-600 bg-blue-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-700 bg-red-200';
      case 'high': return 'text-orange-700 bg-orange-200';
      case 'medium': return 'text-yellow-700 bg-yellow-200';
      case 'low': return 'text-green-700 bg-green-200';
      default: return 'text-gray-700 bg-gray-200';
    }
  };

  const getLastExecution = (testCaseId: string) => {
    return executions.find(ex => ex.test_case_id === testCaseId);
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Manual Test Dashboard</h1>
        <p className="text-gray-600">Execute manual test cases and track results</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Search size={16} className="inline mr-1" />
              Search
            </label>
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
              <option key="all-categories" value="">All Categories</option>
              {Array.from(new Set(testCases.map(tc => tc.category?.name))).map(category => (
                <option key={category} value={category}>{category}</option>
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
              <option key="all-priorities" value="">All Priorities</option>
              <option key="priority-critical" value="critical">Critical</option>
              <option key="priority-high" value="high">High</option>
              <option key="priority-medium" value="medium">Medium</option>
              <option key="priority-low" value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            >
              <option key="all-status" value="all">All Status</option>
              <option key="status-not-executed" value="not_executed">Not Executed</option>
              <option key="status-pass" value="pass">Passed</option>
              <option key="status-fail" value="fail">Failed</option>
              <option key="status-blocked" value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Test Cases Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTestCases.map((testCase) => {
          const lastExecution = getLastExecution(testCase.id);
          
          return (
            <div key={testCase.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: testCase.category?.color || '#6B7280' }}
                      ></span>
                      <span className="text-sm font-medium text-gray-600">
                        {testCase.category?.name || 'No Category'}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 leading-tight">
                      {testCase.title}
                    </h3>
                  </div>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(testCase.priority)}`}>
                    {testCase.priority}
                  </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {testCase.description}
                </p>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {testCase.estimated_duration}m
                    </span>
                    <span className="capitalize">{testCase.complexity}</span>
                  </div>
                  <span>{testCase.test_steps?.length || 0} steps</span>
                </div>

                {/* Last Execution Status */}
                {lastExecution && (
                  <div className="mb-4">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lastExecution.status)}`}>
                      {lastExecution.status === 'pass' && <CheckCircle size={12} />}
                      {lastExecution.status === 'fail' && <XCircle size={12} />}
                      Last: {lastExecution.status}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(lastExecution.executed_at).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => startTestExecution(testCase)}
                    className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-700 transition-colors"
                  >
                    <Play size={16} />
                    Execute Test
                  </button>
                  <button
                    onClick={() => setSelectedTestCase(testCase)}
                    className="flex items-center justify-center gap-2 bg-gray-100 text-gray-600 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTestCases.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No test cases found matching your filters.</p>
        </div>
      )}

      {/* Test Execution Modal */}
      {showExecutionModal && selectedTestCase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Execute Test: {selectedTestCase.title}</h2>
              
              {/* Test Case Details */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-medium mb-2">Test Steps:</h3>
                <div className="space-y-2">
                  {selectedTestCase.test_steps?.map((step, index) => (
                    <div key={index} className="bg-white p-3 rounded border-l-4 border-purple-400">
                      <div className="font-medium text-sm">Step {step.step}: {step.action}</div>
                      <div className="text-sm text-gray-600 mt-1">Expected: {step.expected}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-green-50 rounded">
                  <div className="font-medium text-sm">Expected Final Result:</div>
                  <div className="text-sm text-gray-700 mt-1">{selectedTestCase.expected_result}</div>
                </div>
              </div>

              {/* Execution Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test Result</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={executionForm.status}
                    onChange={(e) => setExecutionForm(prev => ({ 
                      ...prev, 
                      status: e.target.value as 'pass' | 'fail' | 'blocked' | 'skip' 
                    }))}
                  >
                    <option key="exec-pass" value="pass">Pass</option>
                    <option key="exec-fail" value="fail">Fail</option>
                    <option key="exec-blocked" value="blocked">Blocked</option>
                    <option key="exec-skip" value="skip">Skip</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Device Type</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={executionForm.device_type}
                    onChange={(e) => setExecutionForm(prev => ({ 
                      ...prev, 
                      device_type: e.target.value as 'desktop' | 'tablet' | 'mobile' 
                    }))}
                  >
                    <option key="device-desktop" value="desktop">Desktop</option>
                    <option key="device-tablet" value="tablet">Tablet</option>
                    <option key="device-mobile" value="mobile">Mobile</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Actual Result</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  rows={3}
                  placeholder="Describe what actually happened during the test..."
                  value={executionForm.actual_result}
                  onChange={(e) => setExecutionForm(prev => ({ ...prev, actual_result: e.target.value }))}
                />
              </div>

              {executionForm.status === 'fail' && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Failure Reason</label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      rows={3}
                      placeholder="Explain why the test failed..."
                      value={executionForm.failure_reason}
                      onChange={(e) => setExecutionForm(prev => ({ ...prev, failure_reason: e.target.value }))}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      value={executionForm.severity}
                      onChange={(e) => setExecutionForm(prev => ({ 
                        ...prev, 
                        severity: e.target.value as 'low' | 'medium' | 'high' | 'critical' 
                      }))}
                    >
                      <option key="severity-low" value="low">Low</option>
                      <option key="severity-medium" value="medium">Medium</option>
                      <option key="severity-high" value="high">High</option>
                      <option key="severity-critical" value="critical">Critical</option>
                    </select>
                  </div>
                </>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  rows={2}
                  placeholder="Any additional observations or notes..."
                  value={executionForm.notes}
                  onChange={(e) => setExecutionForm(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Upload size={16} className="inline mr-1" />
                  Screenshots (Optional)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  onChange={(e) => setExecutionForm(prev => ({ 
                    ...prev, 
                    screenshots: Array.from(e.target.files || []) 
                  }))}
                />
                {executionForm.screenshots.length > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    {executionForm.screenshots.length} file(s) selected
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowExecutionModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={executing}
                >
                  Cancel
                </button>
                <button
                  onClick={submitExecution}
                  disabled={executing || !executionForm.actual_result}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {executing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    'Submit Execution'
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
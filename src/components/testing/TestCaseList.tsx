import React from 'react';

/**
 * TestCaseList Component
 * 
 * Displays a list of test cases for the HeartConnect application.
 * Used by the TestCaseManager for development and testing purposes.
 */
export interface TestCase {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  category: 'unit' | 'integration' | 'e2e' | 'performance' | 'security';
}

export interface TestCaseListProps {
  testCases: TestCase[];
  onRunTest?: (testId: string) => void;
  onViewDetails?: (testId: string) => void;
}

const TestCaseList: React.FC<TestCaseListProps> = ({ 
  testCases, 
  onRunTest, 
  onViewDetails 
}) => {
  const getStatusColor = (status: TestCase['status']) => {
    switch (status) {
      case 'passed': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'running': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: TestCase['category']) => {
    switch (category) {
      case 'unit': return '🔬';
      case 'integration': return '🔗';
      case 'e2e': return '🌐';
      case 'performance': return '⚡';
      case 'security': return '🔒';
      default: return '📋';
    }
  };

  return (
    <div className="space-y-2">
      {testCases.map((testCase) => (
        <div 
          key={testCase.id} 
          className="border rounded-lg p-3 hover:shadow-sm transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-lg">{getCategoryIcon(testCase.category)}</span>
              <div>
                <h4 className="font-medium text-sm">{testCase.name}</h4>
                <p className="text-xs text-gray-500">{testCase.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span 
                className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(testCase.status)}`}
              >
                {testCase.status}
              </span>
              <div className="flex space-x-1">
                {onRunTest && (
                  <button
                    onClick={() => onRunTest(testCase.id)}
                    className="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                    disabled={testCase.status === 'running'}
                  >
                    Run
                  </button>
                )}
                {onViewDetails && (
                  <button
                    onClick={() => onViewDetails(testCase.id)}
                    className="text-xs px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    Details
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TestCaseList;
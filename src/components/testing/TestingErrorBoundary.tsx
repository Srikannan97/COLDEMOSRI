import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
  children: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

export class TestingErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: ''
    };
  }

  static getDerivedStateFromError(error: Error): State {
    const errorId = `TEST_ERROR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      hasError: true,
      error,
      errorInfo: null,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
      errorId: `TEST_ERROR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });

    // Log error for debugging
    console.error('Testing Component Error:', {
      component: this.props.componentName || 'Unknown',
      error: error.message,
      stack: error.stack,
      errorInfo: errorInfo.componentStack,
      errorId: this.state.errorId
    });

    // In a real app, you would send this to your error tracking service
    // e.g., Sentry, LogRocket, etc.
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: ''
    });
  };

  handleReportBug = () => {
    const errorReport = {
      component: this.props.componentName || 'Unknown Testing Component',
      error: this.state.error?.message,
      stack: this.state.error?.stack,
      componentStack: this.state.errorInfo?.componentStack,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      errorId: this.state.errorId
    };

    // Create a GitHub issue or support ticket
    const issueBody = `
**Error Report - Testing Component**

**Component:** ${errorReport.component}
**Error ID:** ${errorReport.errorId}
**Timestamp:** ${errorReport.timestamp}
**URL:** ${errorReport.url}

**Error Message:**
\`\`\`
${errorReport.error}
\`\`\`

**Stack Trace:**
\`\`\`
${errorReport.stack}
\`\`\`

**Component Stack:**
\`\`\`
${errorReport.componentStack}
\`\`\`

**User Agent:**
\`\`\`
${errorReport.userAgent}
\`\`\`

**Steps to Reproduce:**
1. Navigate to ${errorReport.url}
2. [Additional steps will be provided by user]

**Expected Behavior:**
The testing component should load and display correctly without errors.

**Actual Behavior:**
Component crashed with the above error.
    `.trim();

    // Open GitHub issue creation (or support system)
    const githubUrl = `https://github.com/your-repo/heartconnect/issues/new?title=${encodeURIComponent(`Testing Component Error: ${errorReport.component}`)}&body=${encodeURIComponent(issueBody)}&labels=bug,testing-component,priority-high`;
    
    window.open(githubUrl, '_blank');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full">
            <div className="bg-white rounded-lg shadow-lg border border-red-200 overflow-hidden">
              {/* Error Header */}
              <div className="bg-red-50 border-b border-red-200 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                  <div>
                    <h1 className="text-xl font-semibold text-red-900">
                      Testing Component Error
                    </h1>
                    <p className="text-sm text-red-700 mt-1">
                      {this.props.componentName ? `Error in ${this.props.componentName} component` : 'An unexpected error occurred'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Details */}
              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-3">Error Details</h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm space-y-2">
                      <div>
                        <span className="font-medium text-gray-700">Error ID:</span>
                        <span className="ml-2 font-mono text-xs bg-gray-200 px-2 py-1 rounded">
                          {this.state.errorId}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Message:</span>
                        <span className="ml-2 text-red-600">
                          {this.state.error?.message || 'Unknown error'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Component:</span>
                        <span className="ml-2">{this.props.componentName || 'Unknown'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Development Info */}
                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <div>
                    <h2 className="text-lg font-medium text-gray-900 mb-3">Development Details</h2>
                    <div className="bg-gray-900 text-green-400 rounded-lg p-4 overflow-auto">
                      <pre className="text-xs whitespace-pre-wrap">
                        {this.state.error.stack}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={this.handleRetry}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <RefreshCw size={16} />
                    Try Again
                  </button>

                  <button
                    onClick={this.handleReportBug}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Bug size={16} />
                    Report Bug
                  </button>

                  <button
                    onClick={() => window.location.href = '/'}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <Home size={16} />
                    Go Home
                  </button>

                  <button
                    onClick={() => window.location.href = '/test'}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <AlertTriangle size={16} />
                    Testing Dashboard
                  </button>
                </div>

                {/* Helpful Information */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">What happened?</h3>
                  <p className="text-sm text-blue-800 mb-3">
                    A testing component encountered an unexpected error and couldn't render properly. 
                    This could be due to missing data, network issues, or a bug in the component code.
                  </p>
                  
                  <h3 className="font-medium text-blue-900 mb-2">What can you do?</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Click "Try Again" to attempt to reload the component</li>
                    <li>• Click "Report Bug" to create a GitHub issue with error details</li>
                    <li>• Check the browser console for additional error information</li>
                    <li>• Try refreshing the page or navigating to a different section</li>
                  </ul>
                </div>

                {/* Contact Information */}
                <div className="text-center text-sm text-gray-600 border-t pt-4">
                  <p>
                    If this error persists, contact our support team at{' '}
                    <a href="mailto:support@heartconnect.com" className="text-blue-600 hover:text-blue-800">
                      support@heartconnect.com
                    </a>
                  </p>
                  <p className="mt-1">
                    Please include the Error ID: <code className="bg-gray-200 px-1 rounded">{this.state.errorId}</code>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default TestingErrorBoundary;
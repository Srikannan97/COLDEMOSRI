/**
 * Error Boundary with Comprehensive Logging
 * Catches and logs all React errors with detailed context
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '../lib/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId?: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Development logging
    if (import.meta.env?.DEV) {
      console.error('🚨 ErrorBoundary: Caught error:', error);
    }
    
    logger.error('error', 'React Error Boundary triggered', {
      errorId,
      errorMessage: error.message,
      errorName: error.name,
      stack: error.stack
    });

    return {
      hasError: true,
      error,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorId = this.state.errorId || `error_${Date.now()}`;
    
    logger.group('React Error Boundary - Full Error Details');
    
    logger.error('error', 'Component stack trace', {
      errorId,
      componentStack: errorInfo.componentStack,
      parentComponent: this.props.componentName || 'Unknown'
    });

    // Log browser information
    logger.error('error', 'Browser context during error', {
      errorId,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString()
    });

    // Log component props (safely)
    logger.error('error', 'Component props during error', {
      errorId,
      hasChildren: !!this.props.children,
      componentName: this.props.componentName,
      propsKeys: Object.keys(this.props)
    });

    // Log performance metrics at time of error
    if (performance.memory) {
      logger.error('error', 'Memory usage at error time', {
        errorId,
        usedJSHeapSize: (performance.memory as any).usedJSHeapSize,
        totalJSHeapSize: (performance.memory as any).totalJSHeapSize,
        jsHeapSizeLimit: (performance.memory as any).jsHeapSizeLimit
      });
    }

    logger.groupEnd();

    this.setState({
      errorInfo,
      errorId
    });

    // Report to external service if configured
    this.reportError(error, errorInfo, errorId);
  }

  private reportError = (error: Error, errorInfo: ErrorInfo, errorId: string) => {
    // This could be enhanced to send to an error reporting service
    logger.info('error', 'Error reported for tracking', {
      errorId,
      reported: true,
      timestamp: new Date().toISOString()
    });
  };

  private handleRetry = () => {
    logger.info('error', 'User attempting error recovery', {
      errorId: this.state.errorId,
      component: this.props.componentName
    });

    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      errorId: undefined
    });
  };

  private handleReload = () => {
    logger.info('error', 'User reloading page after error', {
      errorId: this.state.errorId,
      component: this.props.componentName
    });
    
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className="text-red-500 text-5xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Oops! Something went wrong
              </h2>
              <p className="text-gray-600 mb-6">
                We're sorry, but something unexpected happened. Our team has been notified.
              </p>
              
              {import.meta.env.DEV && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                  <p className="text-sm font-medium text-red-800 mb-2">
                    Error ID: {this.state.errorId}
                  </p>
                  <p className="text-sm text-red-600 mb-2">
                    <strong>Error:</strong> {this.state.error?.message}
                  </p>
                  <details className="text-xs text-red-500">
                    <summary className="cursor-pointer font-medium mb-1">
                      Technical Details (Development Mode)
                    </summary>
                    <pre className="whitespace-pre-wrap break-all">
                      {this.state.error?.stack}
                    </pre>
                  </details>
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={this.handleRetry}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={this.handleReload}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Reload Page
                </button>
              </div>

              {import.meta.env.DEV && (
                <div className="mt-4 text-xs text-gray-500">
                  <p>Check the browser console for detailed logs</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
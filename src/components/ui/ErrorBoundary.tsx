import React, { Component, ErrorInfo, ReactNode, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../hooks/ui/useTheme';

// Error types
export type ErrorType = 'javascript' | 'network' | 'permission' | 'validation' | 'unknown';

// Error severity levels
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

// Error context
interface ErrorContext {
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  timestamp: number;
  url: string;
  componentStack?: string;
  errorBoundary?: string;
  retryCount?: number;
}

// Enhanced error info
interface EnhancedError {
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  stack?: string;
  context: ErrorContext;
  recoverable: boolean;
  retryable: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: EnhancedError | null;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: EnhancedError, retry: () => void) => ReactNode);
  onError?: (error: EnhancedError, errorInfo: ErrorInfo) => void;
  isolate?: boolean; // Prevent error from bubbling up
  retryable?: boolean;
  maxRetries?: number;
  className?: string;
}

// Classify error type and severity
const classifyError = (error: Error): { type: ErrorType; severity: ErrorSeverity } => {
  const message = error.message.toLowerCase();
  const stack = error.stack?.toLowerCase() || '';
  
  // Network errors
  if (message.includes('network') || message.includes('fetch') || message.includes('cors')) {
    return { type: 'network', severity: 'medium' };
  }
  
  // Permission errors
  if (message.includes('permission') || message.includes('unauthorized') || message.includes('403')) {
    return { type: 'permission', severity: 'high' };
  }
  
  // Validation errors
  if (message.includes('validation') || message.includes('invalid') || message.includes('required')) {
    return { type: 'validation', severity: 'low' };
  }
  
  // Critical system errors
  if (message.includes('memory') || message.includes('stack overflow') || stack.includes('recursion')) {
    return { type: 'javascript', severity: 'critical' };
  }
  
  // Default to javascript error with medium severity
  return { type: 'javascript', severity: 'medium' };
};

// Check if error is recoverable
const isRecoverable = (error: Error, type: ErrorType): boolean => {
  switch (type) {
    case 'network':
    case 'validation':
      return true;
    case 'permission':
      return false;
    case 'javascript':
      return !error.stack?.includes('Maximum call stack');
    default:
      return true;
  }
};

// Error boundary class component
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      retryCount: 0
    };
  }
  
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const { type, severity } = classifyError(error);
    const context: ErrorContext = {
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent
    };
    
    const enhancedError: EnhancedError = {
      type,
      severity,
      message: error.message,
      stack: error.stack,
      context,
      recoverable: isRecoverable(error, type),
      retryable: type === 'network' || type === 'validation'
    };
    
    return {
      hasError: true,
      error: enhancedError
    };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (this.state.error) {
      // Add component stack to context
      const updatedError = {
        ...this.state.error,
        context: {
          ...this.state.error.context,
          componentStack: errorInfo.componentStack,
          errorBoundary: this.constructor.name
        }
      };
      
      this.setState({ error: updatedError });
      
      // Call error handler
      this.props.onError?.(updatedError, errorInfo);
      
      // Log to error reporting service
      this.logError(updatedError, errorInfo);
    }
  }
  
  private logError = (error: EnhancedError, errorInfo: ErrorInfo) => {
    // In production, send to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Example: Sentry, LogRocket, etc.
      console.error('Error reported:', error, errorInfo);
    } else {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.groupEnd();
    }
  };
  
  private handleRetry = () => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;
    
    if (retryCount < maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        retryCount: prevState.retryCount + 1
      }));
    }
  };
  
  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      retryCount: 0
    });
  };
  
  render() {
    const { hasError, error } = this.state;
    const { children, fallback, isolate = false } = this.props;
    
    if (hasError && error) {
      // Use custom fallback if provided
      if (typeof fallback === 'function') {
        return fallback(error, this.handleRetry);
      }
      
      if (fallback) {
        return fallback;
      }
      
      // Default error UI
      return (
        <ErrorFallback
          error={error}
          onRetry={this.handleRetry}
          onReset={this.handleReset}
          retryCount={this.state.retryCount}
          maxRetries={this.props.maxRetries || 3}
          retryable={this.props.retryable !== false}
        />
      );
    }
    
    return children;
  }
}

// Default error fallback component
const ErrorFallback: React.FC<{
  error: EnhancedError;
  onRetry: () => void;
  onReset: () => void;
  retryCount: number;
  maxRetries: number;
  retryable: boolean;
}> = ({ error, onRetry, onReset, retryCount, maxRetries, retryable }) => {
  const { theme } = useTheme();
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Auto-hide copy confirmation
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);
  
  // Copy error details to clipboard
  const copyErrorDetails = async () => {
    const errorDetails = {
      message: error.message,
      type: error.type,
      severity: error.severity,
      stack: error.stack,
      context: error.context
    };
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
      setCopied(true);
    } catch (err) {
      console.error('Failed to copy error details:', err);
    }
  };
  
  // Get error icon and color based on severity
  const getErrorIcon = () => {
    switch (error.severity) {
      case 'critical': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      case 'low': return '🔵';
      default: return '⚠️';
    }
  };
  
  const getSeverityColor = () => {
    switch (error.severity) {
      case 'critical': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#eab308';
      case 'low': return '#3b82f6';
      default: return '#64748b';
    }
  };
  
  return (
    <motion.div
      className={`error-boundary-fallback ${theme}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="error-content">
        <div className="error-header">
          <div className="error-icon" style={{ color: getSeverityColor() }}>
            {getErrorIcon()}
          </div>
          <div className="error-title">
            <h3>Something went wrong</h3>
            <p className="error-type">{error.type} error • {error.severity} severity</p>
          </div>
        </div>
        
        <div className="error-message">
          <p>{error.message}</p>
        </div>
        
        <div className="error-actions">
          {retryable && retryCount < maxRetries && (
            <motion.button
              className="error-action-btn primary"
              onClick={onRetry}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              🔄 Try Again {retryCount > 0 && `(${retryCount}/${maxRetries})`}
            </motion.button>
          )}
          
          <motion.button
            className="error-action-btn secondary"
            onClick={onReset}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            🔄 Reset
          </motion.button>
          
          <motion.button
            className="error-action-btn ghost"
            onClick={() => window.location.reload()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            🔄 Reload Page
          </motion.button>
        </div>
        
        {error.recoverable && (
          <div className="error-note">
            <p>💡 This error appears to be recoverable. Try refreshing or retrying the action.</p>
          </div>
        )}
        
        <div className="error-details-toggle">
          <button
            className="details-toggle-btn"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? '▼' : '▶'} Error Details
          </button>
        </div>
        
        <AnimatePresence>
          {showDetails && (
            <motion.div
              className="error-details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="error-stack">
                <h4>Stack Trace:</h4>
                <pre>{error.stack}</pre>
              </div>
              
              <div className="error-context">
                <h4>Context:</h4>
                <ul>
                  <li><strong>Timestamp:</strong> {new Date(error.context.timestamp).toLocaleString()}</li>
                  <li><strong>URL:</strong> {error.context.url}</li>
                  <li><strong>User Agent:</strong> {error.context.userAgent}</li>
                  {error.context.componentStack && (
                    <li><strong>Component Stack:</strong> <pre>{error.context.componentStack}</pre></li>
                  )}
                </ul>
              </div>
              
              <div className="error-actions-secondary">
                <motion.button
                  className="copy-error-btn"
                  onClick={copyErrorDetails}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={copied}
                >
                  {copied ? '✅ Copied!' : '📋 Copy Error Details'}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Hook for error boundary
export const useErrorBoundary = () => {
  const [error, setError] = useState<Error | null>(null);
  
  const captureError = (error: Error) => {
    setError(error);
  };
  
  const resetError = () => {
    setError(null);
  };
  
  // Throw error to be caught by error boundary
  if (error) {
    throw error;
  }
  
  return { captureError, resetError };
};

// Higher-order component for adding error boundary
export const withErrorBoundary = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) => {
  return React.forwardRef<any, P>((props, ref) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <WrappedComponent {...props} ref={ref} />
    </ErrorBoundary>
  ));
};

export default ErrorBoundary;
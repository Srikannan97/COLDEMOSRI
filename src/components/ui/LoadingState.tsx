import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../hooks/ui/useTheme';

// Loading types
export type LoadingType = 'spinner' | 'pulse' | 'skeleton' | 'dots' | 'progress' | 'heartbeat';

// Loading size options
export type LoadingSize = 'small' | 'medium' | 'large';

interface LoadingStateProps {
  type?: LoadingType;
  size?: LoadingSize;
  message?: string;
  progress?: number; // 0-100 for progress type
  overlay?: boolean;
  fullscreen?: boolean;
  timeout?: number; // Auto-hide timeout in ms
  onTimeout?: () => void;
  className?: string;
  color?: string;
  backgroundColor?: string;
}

// Spinner component
const Spinner: React.FC<{ size: LoadingSize; color: string }> = ({ size, color }) => {
  const sizeMap = { small: 20, medium: 32, large: 48 };
  const radius = sizeMap[size];
  
  return (
    <motion.div
      className="loading-spinner"
      style={{ width: radius, height: radius }}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <svg width={radius} height={radius} viewBox={`0 0 ${radius} ${radius}`}>
        <circle
          cx={radius / 2}
          cy={radius / 2}
          r={radius / 2 - 2}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${radius * 1.5} ${radius * 0.75}`}
        />
      </svg>
    </motion.div>
  );
};

// Pulse component
const Pulse: React.FC<{ size: LoadingSize; color: string }> = ({ size, color }) => {
  const sizeMap = { small: 16, medium: 24, large: 32 };
  const radius = sizeMap[size];
  
  return (
    <div className="loading-pulse" style={{ width: radius, height: radius }}>
      <motion.div
        className="pulse-dot"
        style={{ 
          width: radius, 
          height: radius, 
          borderRadius: '50%',
          backgroundColor: color 
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [1, 0.5, 1]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </div>
  );
};

// Dots component
const Dots: React.FC<{ size: LoadingSize; color: string }> = ({ size, color }) => {
  const sizeMap = { small: 6, medium: 8, large: 12 };
  const dotSize = sizeMap[size];
  
  return (
    <div className="loading-dots" style={{ gap: dotSize / 2 }}>
      {[0, 1, 2].map(index => (
        <motion.div
          key={index}
          className="dot"
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            backgroundColor: color
          }}
          animate={{
            y: [0, -dotSize, 0],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: index * 0.2,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// Progress bar component
const ProgressBar: React.FC<{ 
  progress: number; 
  size: LoadingSize; 
  color: string;
  backgroundColor: string;
}> = ({ progress, size, color, backgroundColor }) => {
  const heightMap = { small: 4, medium: 6, large: 8 };
  const height = heightMap[size];
  
  return (
    <div className="loading-progress" style={{ width: '100%', maxWidth: 200 }}>
      <div
        className="progress-track"
        style={{
          width: '100%',
          height,
          backgroundColor,
          borderRadius: height / 2,
          overflow: 'hidden'
        }}
      >
        <motion.div
          className="progress-fill"
          style={{
            height: '100%',
            backgroundColor: color,
            borderRadius: height / 2
          }}
          initial={{ width: '0%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>
      <div className="progress-text" style={{ textAlign: 'center', marginTop: 8 }}>
        {Math.round(progress)}%
      </div>
    </div>
  );
};

// Heartbeat component (HeartConnect themed)
const Heartbeat: React.FC<{ size: LoadingSize; color: string }> = ({ size, color }) => {
  const sizeMap = { small: 20, medium: 28, large: 36 };
  const heartSize = sizeMap[size];
  
  return (
    <motion.div
      className="loading-heartbeat"
      style={{ 
        fontSize: heartSize,
        color,
        textAlign: 'center'
      }}
      animate={{
        scale: [1, 1.3, 1, 1.1, 1],
      }}
      transition={{
        duration: 1.2,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      ❤️
    </motion.div>
  );
};

// Skeleton component
const Skeleton: React.FC<{ size: LoadingSize; backgroundColor: string }> = ({ size, backgroundColor }) => {
  const heights = { small: 60, medium: 80, large: 120 };
  const height = heights[size];
  
  return (
    <div className="loading-skeleton" style={{ width: '100%', maxWidth: 300 }}>
      {/* Title skeleton */}
      <motion.div
        className="skeleton-line"
        style={{
          width: '60%',
          height: size === 'small' ? 16 : size === 'medium' ? 20 : 24,
          backgroundColor,
          borderRadius: 4,
          marginBottom: 12
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Content skeleton */}
      <motion.div
        className="skeleton-block"
        style={{
          width: '100%',
          height: height - 40,
          backgroundColor,
          borderRadius: 6,
          marginBottom: 12
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
      />
      
      {/* Additional lines */}
      <motion.div
        className="skeleton-line"
        style={{
          width: '80%',
          height: 12,
          backgroundColor,
          borderRadius: 4,
          marginBottom: 8
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      />
      <motion.div
        className="skeleton-line"
        style={{
          width: '40%',
          height: 12,
          backgroundColor,
          borderRadius: 4
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      />
    </div>
  );
};

// Main loading state component
export const LoadingState: React.FC<LoadingStateProps> = ({
  type = 'spinner',
  size = 'medium',
  message,
  progress = 0,
  overlay = false,
  fullscreen = false,
  timeout,
  onTimeout,
  className = '',
  color,
  backgroundColor
}) => {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(true);
  
  // Default colors based on theme
  const defaultColor = color || (theme === 'dark' ? '#4ecdc4' : '#45b7d1');
  const defaultBackgroundColor = backgroundColor || (theme === 'dark' ? '#2d3748' : '#e2e8f0');
  
  // Handle timeout
  useEffect(() => {
    if (timeout) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onTimeout?.();
      }, timeout);
      
      return () => clearTimeout(timer);
    }
  }, [timeout, onTimeout]);
  
  // Render loading component based on type
  const renderLoadingComponent = () => {
    switch (type) {
      case 'pulse':
        return <Pulse size={size} color={defaultColor} />;
      case 'dots':
        return <Dots size={size} color={defaultColor} />;
      case 'progress':
        return (
          <ProgressBar 
            progress={progress} 
            size={size} 
            color={defaultColor}
            backgroundColor={defaultBackgroundColor}
          />
        );
      case 'heartbeat':
        return <Heartbeat size={size} color={defaultColor} />;
      case 'skeleton':
        return <Skeleton size={size} backgroundColor={defaultBackgroundColor} />;
      case 'spinner':
      default:
        return <Spinner size={size} color={defaultColor} />;
    }
  };
  
  if (!isVisible) return null;
  
  const containerClasses = [
    'loading-state',
    theme,
    size,
    type,
    overlay && 'overlay',
    fullscreen && 'fullscreen',
    className
  ].filter(Boolean).join(' ');
  
  return (
    <AnimatePresence>
      <motion.div
        className={containerClasses}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className="loading-content">
          {renderLoadingComponent()}
          
          {message && (
            <motion.div
              className="loading-message"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {message}
            </motion.div>
          )}
          
          {type === 'progress' && progress > 0 && (
            <motion.div
              className="loading-details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Loading... {Math.round(progress)}% complete
            </motion.div>
          )}
        </div>
        
        {(overlay || fullscreen) && <div className="loading-backdrop" />}
      </motion.div>
    </AnimatePresence>
  );
};

// Higher-order component for wrapping components with loading state
export const withLoadingState = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  loadingProps?: Partial<LoadingStateProps>
) => {
  return React.forwardRef<any, P & { loading?: boolean }>((props, ref) => {
    const { loading, ...restProps } = props;
    
    if (loading) {
      return <LoadingState {...loadingProps} />;
    }
    
    return <WrappedComponent {...(restProps as P)} ref={ref} />;
  });
};

export default LoadingState;
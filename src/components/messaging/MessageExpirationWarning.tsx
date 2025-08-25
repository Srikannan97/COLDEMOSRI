import React from 'react';
import { AlertTriangle, Clock, Timer } from 'lucide-react';

interface MessageExpirationWarningProps {
  hoursLeft: number;
  className?: string;
  showIcon?: boolean;
  variant?: 'compact' | 'full' | 'banner';
}

const MessageExpirationWarning: React.FC<MessageExpirationWarningProps> = ({
  hoursLeft,
  className = '',
  showIcon = true,
  variant = 'compact'
}) => {
  const getUrgencyLevel = () => {
    if (hoursLeft <= 1) return 'critical';
    if (hoursLeft <= 6) return 'high';
    if (hoursLeft <= 24) return 'medium';
    return 'low';
  };

  const urgency = getUrgencyLevel();

  const getUrgencyColors = () => {
    switch (urgency) {
      case 'critical':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-800 dark:text-red-300',
          icon: 'text-red-600 dark:text-red-400'
        };
      case 'high':
        return {
          bg: 'bg-orange-50 dark:bg-orange-900/20',
          border: 'border-orange-200 dark:border-orange-800',
          text: 'text-orange-800 dark:text-orange-300',
          icon: 'text-orange-600 dark:text-orange-400'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          text: 'text-yellow-800 dark:text-yellow-300',
          icon: 'text-yellow-600 dark:text-yellow-400'
        };
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          text: 'text-blue-800 dark:text-blue-300',
          icon: 'text-blue-600 dark:text-blue-400'
        };
    }
  };

  const colors = getUrgencyColors();

  const formatTimeLeft = () => {
    if (hoursLeft < 1) {
      const minutesLeft = Math.max(1, Math.floor(hoursLeft * 60));
      return `${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}`;
    }
    return `${hoursLeft} hour${hoursLeft !== 1 ? 's' : ''}`;
  };

  const getMessage = () => {
    switch (urgency) {
      case 'critical':
        return `This message expires in ${formatTimeLeft()}!`;
      case 'high':
        return `Expires in ${formatTimeLeft()}`;
      case 'medium':
        return `Expires in ${formatTimeLeft()}`;
      default:
        return `Auto-deletes in ${formatTimeLeft()}`;
    }
  };

  const getIcon = () => {
    switch (urgency) {
      case 'critical':
        return <AlertTriangle className="h-3 w-3" />;
      case 'high':
        return <Timer className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  if (variant === 'banner') {
    return (
      <div className={`${colors.bg} ${colors.border} border rounded-lg p-3 mb-3 ${className}`}>
        <div className="flex items-center gap-2">
          {showIcon && (
            <div className={colors.icon}>
              {getIcon()}
            </div>
          )}
          <div>
            <p className={`text-sm font-medium ${colors.text}`}>
              Privacy Protection Notice
            </p>
            <p className={`text-xs ${colors.text} opacity-80`}>
              {getMessage()} for your security and privacy.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`${colors.bg} ${colors.border} border rounded px-3 py-2 ${className}`}>
        <div className="flex items-center gap-2">
          {showIcon && (
            <div className={colors.icon}>
              {getIcon()}
            </div>
          )}
          <span className={`text-xs font-medium ${colors.text}`}>
            {getMessage()}
          </span>
        </div>
      </div>
    );
  }

  // Compact variant (default)
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {showIcon && (
        <div className={colors.icon}>
          {getIcon()}
        </div>
      )}
      <span className={`text-xs ${colors.text}`}>
        {formatTimeLeft()} left
      </span>
    </div>
  );
};

export default MessageExpirationWarning;
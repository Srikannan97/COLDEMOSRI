import React from 'react';
import { User, EyeOff } from 'lucide-react';

interface TypingIndicatorProps {
  isAnonymous?: boolean;
  userName?: string;
  className?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  isAnonymous = false,
  userName = 'Someone',
  className = ''
}) => {
  return (
    <div className={`flex justify-start ${className}`}>
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-3 max-w-xs">
        <div className="flex items-center gap-2 mb-2">
          {isAnonymous ? (
            <EyeOff className="h-3 w-3 text-gray-500" />
          ) : (
            <User className="h-3 w-3 text-gray-500" />
          )}
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
            {isAnonymous ? 'Anonymous Match' : userName}
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          <span className="text-sm text-gray-500 dark:text-gray-400">typing</span>
          <div className="flex gap-1">
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
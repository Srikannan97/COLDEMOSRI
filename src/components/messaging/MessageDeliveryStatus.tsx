import React from 'react';
import { Check, CheckCheck, Clock, AlertCircle, Loader } from 'lucide-react';

interface MessageDeliveryStatusProps {
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  deliveredAt?: string;
  readAt?: string;
  className?: string;
  showText?: boolean;
}

const MessageDeliveryStatus: React.FC<MessageDeliveryStatusProps> = ({
  status,
  deliveredAt,
  readAt,
  className = '',
  showText = false
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return <Loader className="h-3 w-3 animate-spin opacity-60" />;
      case 'sent':
        return <Check className="h-3 w-3 opacity-60" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 opacity-60" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="h-3 w-3 text-red-500" />;
      default:
        return <Clock className="h-3 w-3 opacity-60" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'sending':
        return 'Sending...';
      case 'sent':
        return 'Sent';
      case 'delivered':
        return deliveredAt 
          ? `Delivered ${new Date(deliveredAt).toLocaleTimeString()}`
          : 'Delivered';
      case 'read':
        return readAt 
          ? `Read ${new Date(readAt).toLocaleTimeString()}`
          : 'Read';
      case 'failed':
        return 'Failed to send';
      default:
        return 'Pending';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'sending':
        return 'text-gray-400';
      case 'sent':
        return 'text-gray-400';
      case 'delivered':
        return 'text-gray-500';
      case 'read':
        return 'text-blue-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className={getStatusColor()}>
        {getStatusIcon()}
      </div>
      {showText && (
        <span className={`text-xs ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      )}
    </div>
  );
};

export default MessageDeliveryStatus;
import React, { useState } from 'react';
import { Heart, Copy, Check, Share2 } from 'lucide-react';

interface PairCodeSetupProps {
  pairCode: string;
}

const PairCodeSetup: React.FC<PairCodeSetupProps> = ({ pairCode }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(pairCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
            <Heart className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Share this code with your partner</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">They can use it during signup to join your account.</p>
        <div className="flex items-center justify-center gap-2 mb-6">
          <code className="text-2xl font-mono text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 select-all">
            {pairCode}
          </code>
          <button
            onClick={copyCode}
            className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
            title="Copy pair code"
            aria-label="Copy pair code"
          >
            {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
          <Share2 className="h-4 w-4" /> Copy and share this code with your partner
        </p>
      </div>
    </div>
  );
};

export default PairCodeSetup;

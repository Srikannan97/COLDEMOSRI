import React, { useState } from 'react';
import { Stars, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { astroAnalysisService } from '../../services/astroAnalysis';

export const AstroAnalysisDemo: React.FC = () => {
  const [demoState, setDemoState] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [demoResults, setDemoResults] = useState<string | null>(null);

  const runDemo = async () => {
    setDemoState('running');
    setDemoResults(null);

    try {
      // Create a mock analysis request
      const mockRequest = {
        userId: 'demo-user-123',
        birthDate: '1990-07-15',
        birthTime: '14:30',
        birthPlace: 'San Francisco, CA, USA',
        timezone: 'America/Los_Angeles'
      };

      // Submit for analysis (this will use the mock OpenAI service)
      const result = await astroAnalysisService.submitForAnalysis(mockRequest);
      
      setDemoResults(`Analysis submitted successfully! Analysis ID: ${result.analysisId}`);
      setDemoState('completed');
      
      // In a real scenario, you would poll for results
      setTimeout(() => {
        setDemoResults(prev => prev + '\n\nNote: This demo uses mock AI responses. In production, this would connect to OpenAI for real astrological analysis.');
      }, 2000);
      
    } catch (error) {
      console.error('Demo error:', error);
      setDemoResults(`Demo error: ${error.message || 'Unknown error occurred'}`);
      setDemoState('error');
    }
  };

  const getStatusIcon = () => {
    switch (demoState) {
      case 'running':
        return <div className="animate-spin h-5 w-5 border-2 border-purple-600 border-t-transparent rounded-full" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Stars className="h-5 w-5 text-purple-600" />;
    }
  };

  const getStatusText = () => {
    switch (demoState) {
      case 'running':
        return 'Running demo...';
      case 'completed':
        return 'Demo completed!';
      case 'error':
        return 'Demo encountered an error';
      default:
        return 'Ready to run demo';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center space-x-2 mb-4">
            {getStatusIcon()}
            <h2 className="text-2xl font-bold text-gray-900">Astro Analysis Demo</h2>
          </div>
          <p className="text-gray-600">{getStatusText()}</p>
        </div>

        <div className="space-y-4">
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-semibold text-purple-900 mb-2">Demo Configuration:</h3>
            <ul className="text-sm text-purple-800 space-y-1">
              <li>• Birth Date: July 15, 1990</li>
              <li>• Birth Time: 2:30 PM</li>
              <li>• Birth Place: San Francisco, CA, USA</li>
              <li>• Uses mock AI responses for development</li>
            </ul>
          </div>

          {!demoResults && (
            <button
              onClick={runDemo}
              disabled={demoState === 'running'}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <Play className="h-4 w-4" />
              <span>{demoState === 'running' ? 'Running...' : 'Run Demo'}</span>
            </button>
          )}

          {demoResults && (
            <div className={`p-4 rounded-lg ${
              demoState === 'error' 
                ? 'bg-red-50 border border-red-200' 
                : 'bg-green-50 border border-green-200'
            }`}>
              <h3 className={`font-semibold mb-2 ${
                demoState === 'error' ? 'text-red-900' : 'text-green-900'
              }`}>
                Demo Results:
              </h3>
              <pre className={`text-sm whitespace-pre-wrap ${
                demoState === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {demoResults}
              </pre>
            </div>
          )}

          {demoState !== 'idle' && (
            <button
              onClick={() => {
                setDemoState('idle');
                setDemoResults(null);
              }}
              className="w-full px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Reset Demo
            </button>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">Implementation Status:</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Astro Analysis Form Component</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Astro Analysis Service</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Database Schema Design</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Dashboard Integration</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Results Display Component</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-800">Routing Configuration</span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <span className="text-orange-800">Database Migration (Pending - needs remote Supabase)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
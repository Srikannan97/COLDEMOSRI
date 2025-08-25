import React, { useState } from 'react';
import { BarChart3, Heart, MessageCircle, Waves, Brain, Volume2 } from 'lucide-react';

interface VoiceAnalysisResult {
  audioBlob: Blob;
  duration: number;
  transcription?: string;
  voicePatterns: {
    pitch: number[];
    energy: number[];
    pace: number;
    pauses: number[];
    tonalQuality: string;
    emotionalUndertone: string;
  };
  spiritualInsights: {
    communicationStyle: string;
    emotionalExpression: string;
    personalityIndicators: string[];
    relationshipCompatibility: string;
  };
}

interface VoiceAnalysisDisplayProps {
  analysis: VoiceAnalysisResult;
  spiritualContext: string;
}

export const VoiceAnalysisDisplay: React.FC<VoiceAnalysisDisplayProps> = ({
  analysis,
  spiritualContext
}) => {
  const [activeTab, setActiveTab] = useState<'patterns' | 'insights' | 'compatibility'>('patterns');

  const averagePitch = analysis.voicePatterns.pitch.reduce((a, b) => a + b, 0) / analysis.voicePatterns.pitch.length;
  const averageEnergy = analysis.voicePatterns.energy.reduce((a, b) => a + b, 0) / analysis.voicePatterns.energy.length;
  
  const getPitchCategory = (pitch: number) => {
    if (pitch < 120) return 'Deep';
    if (pitch < 180) return 'Medium';
    return 'High';
  };

  const getEnergyCategory = (energy: number) => {
    if (energy < 30) return 'Calm';
    if (energy < 70) return 'Balanced';
    return 'Dynamic';
  };

  const getPaceCategory = (pace: number) => {
    if (pace < 120) return 'Thoughtful';
    if (pace < 160) return 'Natural';
    return 'Energetic';
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6">
        <div className="flex items-center space-x-3">
          <Volume2 className="w-6 h-6" />
          <div>
            <h3 className="text-xl font-semibold">Voice Analysis Results</h3>
            <p className="text-purple-100">
              {spiritualContext.charAt(0).toUpperCase() + spiritualContext.slice(1)} • {formatDuration(analysis.duration)}
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex">
          {[
            { id: 'patterns', label: 'Voice Patterns', icon: Waves },
            { id: 'insights', label: 'Spiritual Insights', icon: Brain },
            { id: 'compatibility', label: 'Compatibility', icon: Heart }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'patterns' && (
          <div className="space-y-6">
            {/* Voice Pattern Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-900">Average Pitch</p>
                    <p className="text-2xl font-bold text-blue-700">{Math.round(averagePitch)} Hz</p>
                    <p className="text-xs text-blue-600">{getPitchCategory(averagePitch)}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-500" />
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-900">Energy Level</p>
                    <p className="text-2xl font-bold text-green-700">{Math.round(averageEnergy)}%</p>
                    <p className="text-xs text-green-600">{getEnergyCategory(averageEnergy)}</p>
                  </div>
                  <Waves className="w-8 h-8 text-green-500" />
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-900">Speaking Pace</p>
                    <p className="text-2xl font-bold text-orange-700">{Math.round(analysis.voicePatterns.pace)}</p>
                    <p className="text-xs text-orange-600">{getPaceCategory(analysis.voicePatterns.pace)} WPM</p>
                  </div>
                  <MessageCircle className="w-8 h-8 text-orange-500" />
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-900">Pauses</p>
                    <p className="text-2xl font-bold text-purple-700">{analysis.voicePatterns.pauses.length}</p>
                    <p className="text-xs text-purple-600">Natural flow</p>
                  </div>
                  <Brain className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            {/* Voice Qualities */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Tonal Quality</h4>
                <p className="text-2xl font-bold text-indigo-600 capitalize">
                  {analysis.voicePatterns.tonalQuality}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Your voice has a {analysis.voicePatterns.tonalQuality} quality that suggests confidence and authenticity.
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Emotional Undertone</h4>
                <p className="text-2xl font-bold text-indigo-600 capitalize">
                  {analysis.voicePatterns.emotionalUndertone}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Your emotional undertone is {analysis.voicePatterns.emotionalUndertone}, indicating your natural communication style.
                </p>
              </div>
            </div>

            {/* Transcription */}
            {analysis.transcription && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">What You Said</h4>
                <p className="text-blue-800 italic">
                  "{analysis.transcription}"
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-6">
            {/* Communication Style */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Communication Style
              </h4>
              <p className="text-blue-800">
                {analysis.spiritualInsights.communicationStyle}
              </p>
            </div>

            {/* Emotional Expression */}
            <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg">
              <h4 className="font-semibold text-pink-900 mb-2 flex items-center">
                <Heart className="w-5 h-5 mr-2" />
                Emotional Expression
              </h4>
              <p className="text-pink-800">
                {analysis.spiritualInsights.emotionalExpression}
              </p>
            </div>

            {/* Personality Indicators */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
                <Brain className="w-5 h-5 mr-2" />
                Personality Indicators
              </h4>
              <div className="flex flex-wrap gap-2">
                {analysis.spiritualInsights.personalityIndicators.map((indicator, index) => (
                  <span
                    key={index}
                    className="bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {indicator}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compatibility' && (
          <div className="space-y-6">
            {/* Relationship Compatibility */}
            <div className="bg-gradient-to-r from-pink-50 to-red-50 p-6 rounded-lg">
              <h4 className="font-semibold text-pink-900 mb-3 flex items-center">
                <Heart className="w-5 h-5 mr-2" />
                Relationship Compatibility Profile
              </h4>
              <p className="text-pink-800 text-lg leading-relaxed">
                {analysis.spiritualInsights.relationshipCompatibility}
              </p>
            </div>

            {/* Voice-Based Compatibility Factors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h5 className="font-medium text-green-900 mb-2">Communication Strengths</h5>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• {analysis.voicePatterns.tonalQuality} vocal quality builds trust</li>
                  <li>• {analysis.voicePatterns.emotionalUndertone} tone creates connection</li>
                  <li>• Natural speaking pace indicates good listening skills</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-medium text-blue-900 mb-2">Ideal Partner Traits</h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Appreciates {analysis.voicePatterns.emotionalUndertone} communication</li>
                  <li>• Values emotional depth in conversations</li>
                  <li>• Comfortable with {getPaceCategory(analysis.voicePatterns.pace).toLowerCase()} dialogue</li>
                </ul>
              </div>
            </div>

            {/* Spiritual Context Integration */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg">
              <h5 className="font-medium text-orange-900 mb-2">
                {spiritualContext.charAt(0).toUpperCase() + spiritualContext.slice(1)} Integration
              </h5>
              <p className="text-orange-800">
                Your voice analysis combined with {spiritualContext} reveals a unique communication profile that can guide relationship compatibility and spiritual connection.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
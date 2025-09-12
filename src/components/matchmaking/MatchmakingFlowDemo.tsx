import React, { useState } from 'react';
import {
  Heart,
  User,
  Users,
  ArrowRight,
  CheckCircle,
  Star,
  MessageCircle,
  Shield,
  Target,
  Sparkles,
  Clock,
  MapPin
} from 'lucide-react';

/**
 * MatchmakingFlowDemo - Demonstrates the complete singles matchmaking user journey
 * 
 * This component shows the step-by-step flow:
 * 1. Profile completion → 2. Matchmaking readiness → 3. Browse matches → 4. Connect
 */
const MatchmakingFlowDemo: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [profileComplete, setProfileComplete] = useState(false);
  const [matchingEnabled, setMatchingEnabled] = useState(false);

  const steps = [
    {
      id: 1,
      title: 'Complete Your Profile',
      description: 'Fill out psychological assessment and spiritual insights',
      icon: User,
      color: 'blue',
      requirement: 'At least 80% profile completion required'
    },
    {
      id: 2,
      title: 'Enable Matchmaking',
      description: 'Set your availability and privacy preferences',
      icon: Heart,
      color: 'purple',
      requirement: 'Profile must be complete and verified'
    },
    {
      id: 3,
      title: 'Browse Compatible Singles',
      description: 'View anonymous profiles with compatibility scores',
      icon: Users,
      color: 'green',
      requirement: 'Matchmaking must be enabled'
    },
    {
      id: 4,
      title: 'Connect & Communicate',
      description: 'Express interest and start meaningful conversations',
      icon: MessageCircle,
      color: 'pink',
      requirement: 'Mutual interest required'
    }
  ];

  const mockMatches = [
    {
      id: '1',
      anonymousId: 'Anonymous#3847',
      age: '28-32',
      location: 'San Francisco Bay Area',
      compatibility: 94,
      highlights: ['Empathetic', 'Creative', 'Adventurous'],
      lookingFor: 'Serious relationship leading to marriage',
      lastActive: 'Online now'
    },
    {
      id: '2',
      anonymousId: 'Anonymous#5612',
      age: '25-29',
      location: 'Seattle Metropolitan',
      compatibility: 87,
      highlights: ['Ambitious', 'Caring', 'Intellectual'],
      lookingFor: 'Committed relationship with growth potential',
      lastActive: '2 hours ago'
    }
  ];

  const renderStep = (step: typeof steps[0], isActive: boolean, isCompleted: boolean) => (
    <div 
      key={step.id}
      className={`relative p-6 rounded-xl border-2 transition-all duration-300 ${
        isActive 
          ? `border-${step.color}-500 bg-${step.color}-50 shadow-lg` 
          : isCompleted
            ? `border-green-500 bg-green-50`
            : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
          isCompleted 
            ? 'bg-green-500 text-white' 
            : isActive 
              ? `bg-${step.color}-500 text-white` 
              : 'bg-gray-300 text-gray-600'
        }`}>
          {isCompleted ? (
            <CheckCircle className="w-6 h-6" />
          ) : (
            <step.icon className="w-6 h-6" />
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg text-gray-900">{step.title}</h3>
          <p className="text-gray-600">{step.description}</p>
        </div>
        <div className="text-right">
          <span className={`text-sm px-3 py-1 rounded-full ${
            isCompleted 
              ? 'bg-green-100 text-green-800' 
              : isActive 
                ? `bg-${step.color}-100 text-${step.color}-800` 
                : 'bg-gray-100 text-gray-600'
          }`}>
            {isCompleted ? 'Completed' : isActive ? 'Active' : 'Pending'}
          </span>
        </div>
      </div>
      
      <p className="text-sm text-gray-500 mb-4">{step.requirement}</p>
      
      {isActive && (
        <div className="mt-4 p-4 bg-white rounded-lg border">
          {step.id === 1 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Profile Completeness</span>
                <span className="text-sm font-medium">{profileComplete ? '85%' : '45%'}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    profileComplete ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                  style={{ width: profileComplete ? '85%' : '45%' }}
                />
              </div>
              <button
                onClick={() => {
                  setProfileComplete(true);
                  setTimeout(() => setCurrentStep(2), 500);
                }}
                disabled={profileComplete}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-green-600 text-white py-2 rounded-lg transition-colors"
              >
                {profileComplete ? 'Profile Complete!' : 'Complete Profile Assessment'}
              </button>
            </div>
          )}

          {step.id === 2 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <Shield className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-xs text-purple-800">Privacy Settings</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-xs text-purple-800">Match Preferences</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setMatchingEnabled(true);
                  setTimeout(() => setCurrentStep(3), 500);
                }}
                disabled={matchingEnabled}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-green-600 text-white py-2 rounded-lg transition-colors"
              >
                {matchingEnabled ? 'Matchmaking Enabled!' : 'Enable Matchmaking'}
              </button>
            </div>
          )}

          {step.id === 3 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-3">Your compatible matches:</p>
              {mockMatches.map((match) => (
                <div key={match.id} className="p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{match.anonymousId}</p>
                        <p className="text-xs text-gray-500">{match.age} • {match.location}</p>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold">
                      {match.compatibility}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {match.highlights.map((trait, idx) => (
                      <span key={idx} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        {trait}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{match.lookingFor}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-green-600 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {match.lastActive}
                    </span>
                    <button
                      onClick={() => setCurrentStep(4)}
                      className="text-xs bg-purple-600 text-white px-3 py-1 rounded-full hover:bg-purple-700 transition-colors"
                    >
                      Express Interest
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step.id === 4 && (
            <div className="space-y-3">
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Interest Expressed!</span>
                </div>
                <p className="text-sm text-green-700">
                  Anonymous#3847 will be notified of your interest. If they're interested too, 
                  you'll be able to start a conversation with guided ice breakers.
                </p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">Next Steps</span>
                </div>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Wait for mutual interest confirmation</li>
                  <li>• Use guided conversation starters</li>
                  <li>• Schedule video dates when ready</li>
                  <li>• Get relationship coaching support</li>
                </ul>
              </div>
              <button className="w-full bg-pink-600 hover:bg-pink-700 text-white py-2 rounded-lg transition-colors">
                View All Matches
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Singles Matchmaking Journey
        </h1>
        <p className="text-lg text-gray-600 mb-6">
          Experience the complete flow from profile completion to meaningful connections
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-green-600">
          <CheckCircle className="w-4 h-4" />
          <span>Privacy-first • Anonymous browsing • Research-based compatibility</span>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">Journey Progress</h3>
        <div className="flex items-center gap-4">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  currentStep > step.id 
                    ? 'bg-green-500 text-white' 
                    : currentStep === step.id 
                      ? `bg-${step.color}-500 text-white` 
                      : 'bg-gray-200 text-gray-600'
                }`}>
                  {currentStep > step.id ? '✓' : step.id}
                </div>
                <span className={`text-sm font-medium ${
                  currentStep >= step.id ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <ArrowRight className="w-4 h-4 text-gray-400" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-6">
        {steps.map((step) => 
          renderStep(
            step, 
            currentStep === step.id, 
            currentStep > step.id
          )
        )}
      </div>

      {/* Summary */}
      {currentStep > 4 && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Matchmaking Journey Complete!
          </h3>
          <p className="text-gray-600 mb-4">
            You've successfully set up your matchmaking profile and expressed interest in compatible matches. 
            The system will now work in the background to facilitate meaningful connections based on deep compatibility.
          </p>
          <button 
            onClick={() => {
              setCurrentStep(1);
              setProfileComplete(false);
              setMatchingEnabled(false);
            }}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Reset Demo
          </button>
        </div>
      )}
    </div>
  );
};

export default MatchmakingFlowDemo;
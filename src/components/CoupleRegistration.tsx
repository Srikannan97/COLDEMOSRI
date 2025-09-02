import React, { useState } from 'react';
import { Heart, Users, ArrowRight, Copy, Check, UserPlus } from 'lucide-react';

interface CoupleRegistrationProps {
  onComplete: (coupleId: string, partnerLabel: 'A' | 'B') => void;
}

const CoupleRegistration: React.FC<CoupleRegistrationProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'choose' | 'create' | 'join'>('choose');
  const [isCreating, setIsCreating] = useState(false);
  const [pairCode, setPairCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    joinCode: ''
  });

  const handleCreateCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    
    try {
      // TODO: Implement actual Supabase registration and couple creation
      // 1. Sign up user with email/password
      // 2. Create couple record (generates pair_code automatically)
      // 3. Create couple_members entry with label 'A'
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock generated pair code
      const mockCode = 'heart2024';
      setGeneratedCode(mockCode);
      
      // In real implementation, this would come from the API response
      onComplete('mock-couple-id', 'A');
    } catch (error) {
      console.error('Registration failed:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    
    try {
      // TODO: Implement actual Supabase registration and couple joining
      // 1. Sign up user with email/password
      // 2. Find couple by pair_code
      // 3. Create couple_members entry with label 'B'
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      onComplete('mock-couple-id', 'B');
    } catch (error) {
      console.error('Join failed:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (step === 'choose') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome to Your Journey
            </h1>
            <p className="text-gray-600">
              Relationship insights work best as a couple. Choose how you'd like to get started.
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => setStep('create')}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl transition-colors duration-200 flex items-center gap-3"
            >
              <UserPlus className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Create New Couple Account</div>
                <div className="text-sm text-teal-100">You'll get a code to share with your partner</div>
              </div>
              <ArrowRight className="h-5 w-5" />
            </button>

            <button
              onClick={() => setStep('join')}
              className="w-full border-2 border-gray-300 hover:border-teal-600 hover:bg-teal-50 text-gray-700 hover:text-teal-600 p-4 rounded-xl transition-all duration-200 flex items-center gap-3"
            >
              <Users className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Join Your Partner</div>
                <div className="text-sm text-gray-500">I have a pair code from my partner</div>
              </div>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Both partners need to complete the setup for the full experience
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'create') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <button
              onClick={() => setStep('choose')}
              className="text-gray-500 hover:text-gray-700 text-sm mb-4"
            >
              ← Back to options
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Create Couple Account
            </h2>
            <p className="text-gray-600">
              You'll be Partner A and get a code to share
            </p>
          </div>

          {generatedCode ? (
            <div className="text-center space-y-6">
              <div className="bg-teal-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-2">Your Pair Code</h3>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <code className="text-2xl font-mono bg-white px-4 py-2 rounded-lg border-2 border-teal-200">
                    {generatedCode}
                  </code>
                  <button
                    onClick={copyToClipboard}
                    className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors duration-200"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  Share this code with your partner so they can join your account
                </p>
              </div>
              
              <button
                onClick={() => onComplete('mock-couple-id', 'A')}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200"
              >
                Continue to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateCouple} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                  placeholder="Create a strong password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                  placeholder="Confirm your password"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (step === 'join') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <button
              onClick={() => setStep('choose')}
              className="text-gray-500 hover:text-gray-700 text-sm mb-4"
            >
              ← Back to options
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Join Your Partner
            </h2>
            <p className="text-gray-600">
              Enter the pair code your partner shared with you
            </p>
          </div>

          <form onSubmit={handleJoinCouple} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pair Code
              </label>
              <input
                type="text"
                name="joinCode"
                required
                value={formData.joinCode}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-center text-lg font-mono"
                placeholder="heart2024"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900"
                placeholder="Create a strong password"
              />
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Joining...
                </>
              ) : (
                <>
                  Join Partner
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
};

export default CoupleRegistration
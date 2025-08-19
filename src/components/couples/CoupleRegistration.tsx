import React, { useState } from 'react';
import { Heart, Users, ArrowRight, Copy, Check, UserPlus, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import * as database from '../../lib/database';

interface CoupleRegistrationProps {
  onComplete: (coupleId: string, partnerLabel: 'A' | 'B') => void;
}

const CoupleRegistration: React.FC<CoupleRegistrationProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'choose' | 'create' | 'join'>('choose');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    joinCode: ''
  });

  const handleCreateCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            firstName: formData.firstName,
            lastName: formData.lastName
          }
        }
      });

      if (authError) throw authError;
      
      if (!authData.user) throw new Error('Failed to create user');

      // Create user profiles
      await database.createUserProfile(authData.user.id, formData.email, {
        firstName: formData.firstName,
        lastName: formData.lastName
      });

      // Create couple
      const couple = await database.createCouple(authData.user.id);
      
      // Add as Partner A
      await database.addCoupleCreator(couple.id, authData.user.id);

      setGeneratedCode(couple.pair_code);
      
      // Auto-complete after showing code
      setTimeout(() => {
        onComplete(couple.id, 'A');
      }, 3000);

    } catch (error: any) {
      console.error('Registration failed:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      if (!formData.joinCode.trim()) {
        throw new Error('Please enter a pair code');
      }

      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            firstName: formData.firstName,
            lastName: formData.lastName
          }
        }
      });

      if (authError) throw authError;
      
      if (!authData.user) throw new Error('Failed to create user');

      // Create user profiles
      await database.createUserProfile(authData.user.id, formData.email, {
        firstName: formData.firstName,
        lastName: formData.lastName
      });

      // Join couple
      const { couple } = await database.joinCouple(formData.joinCode, authData.user.id);

      onComplete(couple.id, 'B');

    } catch (error: any) {
      console.error('Join failed:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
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
              className="w-full bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl transition-colors duration-200 flex items-center gap-3 group"
            >
              <UserPlus className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Create New Couple Account</div>
                <div className="text-sm text-teal-100">You'll get a code to share with your partner</div>
              </div>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setStep('join')}
              className="w-full border-2 border-gray-300 hover:border-teal-600 hover:bg-teal-50 text-gray-700 hover:text-teal-600 p-4 rounded-xl transition-all duration-200 flex items-center gap-3 group"
            >
              <Users className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Join Your Partner</div>
                <div className="text-sm text-gray-500">I have a pair code from my partner</div>
              </div>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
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
              className="text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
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

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {generatedCode ? (
            <div className="text-center space-y-6">
              <div className="bg-teal-50 rounded-xl p-6 border border-teal-200">
                <h3 className="font-semibold text-gray-900 mb-2">Your Pair Code</h3>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <code className="text-2xl font-mono bg-white px-4 py-2 rounded-lg border-2 border-teal-200 select-all">
                    {generatedCode}
                  </code>
                  <button
                    onClick={copyToClipboard}
                    className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors duration-200"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  Share this code with your partner so they can join your account
                </p>
              </div>
              
              <div className="text-sm text-gray-500">
                Redirecting to dashboard in 3 seconds...
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreateCouple} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    placeholder="Last name"
                  />
                </div>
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  placeholder="Confirm your password"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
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
              className="text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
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

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-center text-lg font-mono uppercase transition-colors"
                placeholder="HEART2024"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  placeholder="First name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  placeholder="Last name"
                />
              </div>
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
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

export default CoupleRegistration;
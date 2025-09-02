import React, { useState } from 'react';
import { Heart, Users, ArrowRight, Copy, Check, UserPlus, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { createCouple, joinCouple } from '../lib/database';
import { logger } from '../lib/logger';

interface CoupleRegistrationProps {
  onComplete: (coupleId: string, partnerLabel: 'A' | 'B') => void;
}

interface RegistrationError {
  type: 'auth' | 'database' | 'validation' | 'network';
  message: string;
  code?: string;
  suggestedAction?: string;
}

const CoupleRegistration: React.FC<CoupleRegistrationProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'choose' | 'create' | 'join'>('choose');
  const [isCreating, setIsCreating] = useState(false);
  const [pairCode, setPairCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<RegistrationError | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isCheckingExistingUser, setIsCheckingExistingUser] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    joinCode: ''
  });

  const checkUserExists = async (email: string): Promise<boolean> => {
    try {
      // Check if user exists in auth.users via a simple sign-in attempt with dummy password
      // This is safer than querying the users table directly
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: 'dummy_password_for_check'
      });
      
      // If user exists but password is wrong, we get an error but can identify the user exists
      if (error) {
        // Invalid login credentials error means user exists
        if (error.message?.includes('Invalid login credentials')) {
          return true;
        }
        // Any other error (like user not found) means user doesn't exist
        return false;
      }
      
      // If no error, user exists and password was somehow correct (unlikely with dummy)
      return true;
    } catch (error) {
      logger.warn('auth', 'Error checking user existence', { error, email });
      return false; // Assume user doesn't exist if check fails
    }
  };

  const validateForm = (): RegistrationError | null => {
    if (!formData.fullName.trim()) {
      return {
        type: 'validation',
        message: 'Full name is required',
        suggestedAction: 'Please enter your full name'
      };
    }
    
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return {
        type: 'validation',
        message: 'Valid email address is required',
        suggestedAction: 'Please enter a valid email address'
      };
    }
    
    if (formData.password.length < 6) {
      return {
        type: 'validation',
        message: 'Password must be at least 6 characters',
        suggestedAction: 'Please choose a longer password'
      };
    }
    
    if (formData.password !== formData.confirmPassword) {
      return {
        type: 'validation',
        message: 'Passwords do not match',
        suggestedAction: 'Please make sure both password fields match'
      };
    }
    
    return null;
  };

  const handleCreateCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Validate form data
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setIsCreating(true);
    logger.info('couple', 'Starting couple creation process', { email: formData.email });
    
    try {
      // Step 1: Check if user already exists
      setIsCheckingExistingUser(true);
      const userExists = await checkUserExists(formData.email);
      setIsCheckingExistingUser(false);
      
      if (userExists) {
        setError({
          type: 'auth',
          message: 'An account with this email already exists',
          code: 'USER_ALREADY_EXISTS',
          suggestedAction: 'Try signing in instead, or use the "Join Partner" option if your partner created the account'
        });
        return;
      }
      
      // Step 2: Create new user account
      logger.info('couple', 'Creating new user account', { email: formData.email });
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            firstName: formData.fullName.split(' ')[0] || '',
            lastName: formData.fullName.split(' ').slice(1).join(' ') || ''
          }
        }
      });

      if (signUpError) {
        logger.error('couple', 'Sign up failed', { error: signUpError.message, email: formData.email });
        
        if (signUpError.message?.includes('User already registered')) {
          setError({
            type: 'auth',
            message: 'An account with this email already exists',
            code: 'USER_ALREADY_REGISTERED',
            suggestedAction: 'Try signing in instead, or use the "Join Partner" option if your partner created the account'
          });
        } else {
          setError({
            type: 'auth',
            message: `Registration failed: ${signUpError.message}`,
            code: signUpError.code || 'AUTH_ERROR',
            suggestedAction: 'Please try again or contact support if the problem persists'
          });
        }
        return;
      }

      if (!authData.user) {
        throw new Error('User creation succeeded but no user data returned');
      }

      logger.info('couple', 'User account created successfully', { userId: authData.user.id });
      
      // Step 3: Create couple and user profile
      logger.info('couple', 'Creating couple record and user profile');
      const coupleResult = await createCouple(authData.user, {
        firstName: formData.fullName.split(' ')[0] || '',
        lastName: formData.fullName.split(' ').slice(1).join(' ') || ''
      });
      
      if (!coupleResult?.couple?.id || !coupleResult?.pairCode) {
        throw new Error('Couple creation failed - missing couple ID or pair code');
      }

      logger.info('couple', 'Couple created successfully', { 
        coupleId: coupleResult.couple.id, 
        pairCode: coupleResult.pairCode 
      });
      
      setGeneratedCode(coupleResult.pairCode);
      setSuccess('Account created successfully! Share your pair code with your partner.');
      
      // Don't call onComplete immediately - let user see the pair code first
      
    } catch (error: any) {
      logger.error('couple', 'Couple creation process failed', { error, email: formData.email });
      
      if (error.message?.includes('Database error') || error.message?.includes('profile creation')) {
        setError({
          type: 'database',
          message: 'Failed to create your profile',
          code: 'PROFILE_CREATION_ERROR',
          suggestedAction: 'Your account was created but profile setup failed. Please try refreshing the page or contact support.'
        });
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        setError({
          type: 'network',
          message: 'Network connection error',
          code: 'NETWORK_ERROR',
          suggestedAction: 'Please check your internet connection and try again'
        });
      } else {
        setError({
          type: 'database',
          message: error.message || 'An unexpected error occurred',
          code: 'UNKNOWN_ERROR',
          suggestedAction: 'Please try again or contact support if the problem persists'
        });
      }
    } finally {
      setIsCreating(false);
      setIsCheckingExistingUser(false);
    }
  };

  const validateJoinForm = (): RegistrationError | null => {
    if (!formData.joinCode.trim()) {
      return {
        type: 'validation',
        message: 'Pair code is required',
        suggestedAction: 'Please enter the pair code your partner shared with you'
      };
    }
    
    if (!formData.fullName.trim()) {
      return {
        type: 'validation',
        message: 'Full name is required',
        suggestedAction: 'Please enter your full name'
      };
    }
    
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return {
        type: 'validation',
        message: 'Valid email address is required',
        suggestedAction: 'Please enter a valid email address'
      };
    }
    
    if (formData.password.length < 6) {
      return {
        type: 'validation',
        message: 'Password must be at least 6 characters',
        suggestedAction: 'Please choose a longer password'
      };
    }
    
    return null;
  };

  const handleJoinCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Validate form data
    const validationError = validateJoinForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setIsCreating(true);
    logger.info('couple', 'Starting join couple process', { email: formData.email, pairCode: formData.joinCode });
    
    try {
      // Step 1: Check if user already exists
      setIsCheckingExistingUser(true);
      const userExists = await checkUserExists(formData.email);
      setIsCheckingExistingUser(false);
      
      if (userExists) {
        setError({
          type: 'auth',
          message: 'An account with this email already exists',
          code: 'USER_ALREADY_EXISTS',
          suggestedAction: 'Try signing in instead. If you already have an account, you may need to create a new couple or join through your existing account.'
        });
        return;
      }
      
      // Step 2: Create new user account
      logger.info('couple', 'Creating new user account for joining', { email: formData.email });
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            firstName: formData.fullName.split(' ')[0] || '',
            lastName: formData.fullName.split(' ').slice(1).join(' ') || ''
          }
        }
      });

      if (signUpError) {
        logger.error('couple', 'Sign up failed during join', { error: signUpError.message, email: formData.email });
        
        if (signUpError.message?.includes('User already registered')) {
          setError({
            type: 'auth',
            message: 'An account with this email already exists',
            code: 'USER_ALREADY_REGISTERED',
            suggestedAction: 'Try signing in instead. If you already have an account, you may need to join through your existing account.'
          });
        } else {
          setError({
            type: 'auth',
            message: `Registration failed: ${signUpError.message}`,
            code: signUpError.code || 'AUTH_ERROR',
            suggestedAction: 'Please try again or contact support if the problem persists'
          });
        }
        return;
      }

      if (!authData.user) {
        throw new Error('User creation succeeded but no user data returned');
      }

      logger.info('couple', 'User account created for joining', { userId: authData.user.id });
      
      // Step 3: Join couple using pair code
      logger.info('couple', 'Attempting to join couple with pair code');
      const joinResult = await joinCouple(formData.joinCode, authData.user, {
        firstName: formData.fullName.split(' ')[0] || '',
        lastName: formData.fullName.split(' ').slice(1).join(' ') || ''
      });
      
      if (!joinResult?.couple?.id || !joinResult?.partnerLabel) {
        throw new Error('Join couple failed - missing couple ID or partner label');
      }

      logger.info('couple', 'Successfully joined couple', { 
        coupleId: joinResult.couple.id, 
        partnerLabel: joinResult.partnerLabel 
      });
      
      setSuccess('Successfully joined your partner! Welcome to HeartConnect.');
      
      // Complete the process
      setTimeout(() => {
        onComplete(joinResult.couple.id, joinResult.partnerLabel as 'A' | 'B');
      }, 1500);
      
    } catch (error: any) {
      logger.error('couple', 'Join couple process failed', { error, email: formData.email, pairCode: formData.joinCode });
      
      if (error.message?.includes('Invalid pair code') || error.message?.includes('not found')) {
        setError({
          type: 'validation',
          message: 'Invalid or expired pair code',
          code: 'INVALID_PAIR_CODE',
          suggestedAction: 'Please check the pair code with your partner and make sure it\'s still valid'
        });
      } else if (error.message?.includes('already has a partner')) {
        setError({
          type: 'validation',
          message: 'This couple already has both partners',
          code: 'COUPLE_FULL',
          suggestedAction: 'This couple is complete. Please ask your partner to create a new pair code.'
        });
      } else if (error.message?.includes('Database error') || error.message?.includes('profile creation')) {
        setError({
          type: 'database',
          message: 'Failed to create your profile',
          code: 'PROFILE_CREATION_ERROR',
          suggestedAction: 'Your account was created but joining failed. Please try again or contact support.'
        });
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        setError({
          type: 'network',
          message: 'Network connection error',
          code: 'NETWORK_ERROR',
          suggestedAction: 'Please check your internet connection and try again'
        });
      } else {
        setError({
          type: 'database',
          message: error.message || 'An unexpected error occurred',
          code: 'UNKNOWN_ERROR',
          suggestedAction: 'Please try again or contact support if the problem persists'
        });
      }
    } finally {
      setIsCreating(false);
      setIsCheckingExistingUser(false);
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
    
    // Clear errors when user starts typing
    if (error) {
      setError(null);
    }
  };

  const renderErrorAlert = () => {
    if (!error) return null;
    
    const getErrorIcon = () => {
      switch (error.type) {
        case 'validation':
          return <AlertCircle className="h-4 w-4" />;
        case 'auth':
          return <Info className="h-4 w-4" />;
        default:
          return <AlertCircle className="h-4 w-4" />;
      }
    };
    
    const getErrorStyle = () => {
      switch (error.type) {
        case 'validation':
          return 'bg-yellow-50 border-yellow-200 text-yellow-800';
        case 'auth':
          return 'bg-blue-50 border-blue-200 text-blue-800';
        default:
          return 'bg-red-50 border-red-200 text-red-800';
      }
    };
    
    return (
      <div className={`mb-4 p-4 rounded-lg border ${getErrorStyle()} flex items-start gap-3`}>
        {getErrorIcon()}
        <div className="flex-1">
          <p className="font-medium">{error.message}</p>
          {error.suggestedAction && (
            <p className="mt-1 text-sm opacity-80">{error.suggestedAction}</p>
          )}
          {error.code && (
            <p className="mt-1 text-xs opacity-60">Error code: {error.code}</p>
          )}
        </div>
      </div>
    );
  };
  
  const renderSuccessAlert = () => {
    if (!success) return null;
    
    return (
      <div className="mb-4 p-4 rounded-lg border bg-green-50 border-green-200 text-green-800 flex items-start gap-3">
        <CheckCircle className="h-4 w-4" />
        <div className="flex-1">
          <p className="font-medium">{success}</p>
        </div>
      </div>
    );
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

          {renderErrorAlert()}
          {renderSuccessAlert()}
          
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

          {renderErrorAlert()}
          {renderSuccessAlert()}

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
                onClick={() => {
                  // Find the actual couple ID from the database if needed, or pass the generated code info
                  onComplete('couple-created', 'A');
                }}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200"
              >
                Continue to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateCouple} className="space-y-4">
              {isCheckingExistingUser && (
                <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                    Checking if account already exists...
                  </div>
                </div>
              )}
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
                disabled={isCreating || isCheckingExistingUser}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {isCheckingExistingUser ? 'Checking Account...' : 'Creating Account...'}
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

          {renderErrorAlert()}
          {renderSuccessAlert()}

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

            {isCheckingExistingUser && (
              <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                  Checking if account already exists...
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isCreating || isCheckingExistingUser}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {isCheckingExistingUser ? 'Checking Account...' : 'Joining Partner...'}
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
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Users, ArrowRight, Copy, Check, UserPlus, Loader, AlertTriangle, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import * as database from '../../lib/database';
import { useComponentLogger } from '../../hooks/useComponentLogger';

interface CoupleRegistrationProps {
  onComplete: (coupleId: string, partnerLabel: 'A' | 'B') => void;
}

const CoupleRegistration: React.FC<CoupleRegistrationProps> = ({ onComplete }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'choose-type' | 'choose' | 'create' | 'join' | 'individual'>('individual');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [coupleData, setCoupleData] = useState<any>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    joinCode: ''
  });

  // Component logging
  const logger = useComponentLogger({ 
    componentName: 'CoupleRegistration',
    logProps: true,
    logState: true,
    logInteractions: true,
    logApiCalls: true,
    logErrors: true
  });

  // Log step changes
  useEffect(() => {
    logger.logState('registrationStep', null, step);
    logger.logInteraction('STEP_CHANGE', { newStep: step });
  }, [step, logger]);

  // Log loading state changes
  useEffect(() => {
    logger.logState('isLoading', !isLoading, isLoading);
  }, [isLoading, logger]);

  // Log error state changes
  useEffect(() => {
    if (error) {
      logger.logError(error, 'REGISTRATION_ERROR');
    }
    logger.logState('error', null, error);
  }, [error, logger]);

  const handleIndividualRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    logger.logInteraction('FORM_SUBMIT_INDIVIDUAL', {
      hasFirstName: !!formData.firstName,
      hasEmail: !!formData.email,
    });

    const endTimer = logger.startTimer('INDIVIDUAL_REGISTRATION_PROCESS');
    setIsLoading(true);
    setError(null);

    try {
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }
      if (!formData.firstName.trim()) {
        throw new Error('First name is required');
      }

      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            firstName: formData.firstName,
            lastName: formData.lastName || ''
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user account');

      logger.logInteraction('INDIVIDUAL_AUTH_SIGNUP_SUCCESS', { userId: authData.user.id });

      // Create user profile
      await database.createUserProfile(authData.user.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: 'couple_creator' // Default role, will be treated as individual
      });

      // Initialize individual user profile
      await database.initializeIndividualUserProfile(authData.user.id);

      logger.logInteraction('INDIVIDUAL_PROFILE_CREATED', { userId: authData.user.id });

      // Navigate to onboarding
      navigate('/onboarding');
    } catch (error: any) {
      logger.logError(error, 'INDIVIDUAL_REGISTRATION_FAILED');

      let errorMessage = 'Registration failed. Please try again.';
      if (error.message?.includes('duplicate key') || error.message?.includes('already exists') || error.message?.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (error.message?.includes('Invalid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message?.includes('Network') || error.message?.includes('fetch')) {
        errorMessage = 'Connection error. Please check your internet and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      setError(errorMessage);
    } finally {
      endTimer();
      setIsLoading(false);
    }
  };

  const handleCreateCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    logger.logInteraction('FORM_SUBMIT_CREATE_COUPLE', { 
      hasFirstName: !!formData.firstName,
      hasLastName: !!formData.lastName,
      hasEmail: !!formData.email,
      hasPassword: !!formData.password,
      passwordLength: formData.password.length
    });
    
    const endTimer = logger.startTimer('CREATE_COUPLE_PROCESS');
    setIsLoading(true);
    setError(null);
    
    try {
      logger.logGroup('Create Couple Registration Process');
      
      // Validation
      logger.logInteraction('FORM_VALIDATION_START', { formData: { 
        firstName: formData.firstName ? 'provided' : 'missing',
        lastName: formData.lastName ? 'provided' : 'missing',
        email: formData.email ? 'provided' : 'missing',
        passwordLength: formData.password.length
      }});
      
      if (formData.password !== formData.confirmPassword) {
        logger.logError('Password mismatch validation failed', 'FORM_VALIDATION');
        throw new Error('Passwords do not match');
      }

      if (formData.password.length < 6) {
        logger.logError('Password length validation failed', 'FORM_VALIDATION');
        throw new Error('Password must be at least 6 characters long');
      }

      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        logger.logError('Name validation failed', 'FORM_VALIDATION');
        throw new Error('First name and last name are required');
      }

      logger.logInteraction('FORM_VALIDATION_SUCCESS');
      logger.logApiCall('supabase.auth.signUp', 'POST', { email: formData.email });

      // Sign up user with Supabase Auth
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

      if (authError) {
        logger.logError(authError, 'SUPABASE_AUTH_SIGNUP_FAILED');
        throw authError;
      }
      
      if (!authData.user) {
        logger.logError('No user returned from signup', 'SUPABASE_AUTH_SIGNUP_FAILED');
        throw new Error('Failed to create user account');
      }

      logger.logInteraction('SUPABASE_AUTH_SIGNUP_SUCCESS', { userId: authData.user.id });

      // Create couple with profiles using server-side operation
      logger.logApiCall('database.createCouple', 'POST', { userId: authData.user.id });
      console.log('Creating couple for user:', authData.user.id);
      
      const result = await database.createCouple(authData.user, {
        firstName: formData.firstName,
        lastName: formData.lastName
      });

      console.log('Couple creation result:', result);
      
      logger.logInteraction('COUPLE_CREATION_SUCCESS', { 
        coupleId: result?.couple?.id,
        pairCode: result?.pairCode ? 'generated' : 'missing'
      });

      // Verify response contains expected data
      if (!result?.pairCode || !result?.couple?.id) {
        logger.logError('Invalid server response structure', 'COUPLE_CREATION_INVALID_RESPONSE');
        // Check if user was at least created successfully
        if (result?.profile && result?.message?.includes('already exists')) {
          logger.logInteraction('USER_EXISTS_ATTEMPTING_RECOVERY', { hasProfile: !!result.profile });
          // User exists but couple creation failed - try to recover
          throw new Error('User account exists but couple registration failed. Please try signing in instead or contact support.');
        } else {
          throw new Error('Couple registration incomplete. Your account was created but there was an issue setting up your couple profile. Please contact support.');
        }
      }

      // Show the generated pair code
      logger.logState('generatedCode', '', result.pairCode);
      logger.logState('coupleData', null, result.couple);
      setGeneratedCode(result.pairCode);
      setCoupleData(result.couple);

      logger.logInteraction('REGISTRATION_COMPLETE_SUCCESS', {
        coupleId: result.couple.id,
        pairCodeLength: result.pairCode.length
      });
      logger.logGroupEnd();
      // Don't auto-redirect - let user copy code and continue manually

    } catch (error: any) {
      logger.logError(error, 'REGISTRATION_PROCESS_FAILED');
      logger.logGroupEnd();
      
      // Provide more helpful error messages
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.message?.includes('personal_predictions') || error.message?.includes('relationship_predictions')) {
        errorMessage = 'Database tables are being configured. Please contact support or try again in a few minutes.';
      } else if (error.message?.includes('duplicate key') || error.message?.includes('already exists') || error.message?.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead or use a different email address.';
      } else if (error.message?.includes('Invalid email') || error.message?.includes('valid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message?.includes('Network') || error.message?.includes('fetch')) {
        errorMessage = 'Connection error. Please check your internet and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      endTimer();
      setIsLoading(false);
    }
  };

  const handleJoinCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    logger.logInteraction('FORM_SUBMIT_JOIN_COUPLE', { 
      hasFirstName: !!formData.firstName,
      hasLastName: !!formData.lastName,
      hasEmail: !!formData.email,
      hasPassword: !!formData.password,
      hasJoinCode: !!formData.joinCode,
      joinCodeLength: formData.joinCode.length
    });
    
    const endTimer = logger.startTimer('JOIN_COUPLE_PROCESS');
    setIsLoading(true);
    setError(null);
    
    try {
      logger.logGroup('Join Couple Registration Process');
      
      // Validation
      logger.logInteraction('JOIN_FORM_VALIDATION_START', { 
        joinCode: formData.joinCode ? 'provided' : 'missing',
        passwordLength: formData.password.length
      });
      
      if (formData.password !== formData.confirmPassword) {
        logger.logError('Password mismatch validation failed', 'JOIN_FORM_VALIDATION');
        throw new Error('Passwords do not match');
      }

      if (formData.password.length < 6) {
        logger.logError('Password length validation failed', 'JOIN_FORM_VALIDATION');
        throw new Error('Password must be at least 6 characters long');
      }

      if (!formData.joinCode.trim()) {
        throw new Error('Please enter a pair code');
      }

      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        throw new Error('First name and last name are required');
      }

      console.log('Starting partner registration...');

      // Sign up user with Supabase Auth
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
      
      if (!authData.user) throw new Error('Failed to create user account');

      console.log('Partner user created:', authData.user.id);

      // Join couple with profiles using server-side operation
      const result = await database.joinCouple(
        formData.joinCode.toUpperCase(),
        authData.user,
        {
          firstName: formData.firstName,
          lastName: formData.lastName,
        }
      );

      console.log('Joined couple with profiles:', result);

      // Verify response contains expected data
      if (!result?.couple?.id) {
        throw new Error('Invalid pair code or server response. Please try again.');
      }

      // Redirect to consent management
      navigate(`/consents?couple=${result.couple.id}&label=B`);

    } catch (error: any) {
      console.error('Join failed:', error);
      logger.logError(error, 'JOIN_COUPLE_PROCESS_FAILED');
      logger.logGroupEnd();
      
      // Provide more helpful error messages
      let errorMessage = 'Failed to join couple. Please check the pair code and try again.';
      
      if (error.message?.includes('personal_predictions') || error.message?.includes('relationship_predictions')) {
        errorMessage = 'Database tables are being configured. Please contact support or try again in a few minutes.';
      } else if (error.message?.includes('duplicate key') || error.message?.includes('already exists') || error.message?.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead or use a different email address.';
      } else if (error.message?.includes('Invalid email') || error.message?.includes('valid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message?.includes('Invalid pair code') || error.message?.includes('couple not found')) {
        errorMessage = 'Invalid pair code. Please check and try again.';
      } else if (error.message?.includes('already complete') || error.message?.includes('already full')) {
        errorMessage = 'This couple already has both partners registered.';
      } else if (error.message?.includes('Network') || error.message?.includes('fetch')) {
        errorMessage = 'Connection error. Please check your internet and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    logger.logInteraction('COPY_PAIR_CODE_CLICKED', { codeLength: generatedCode.length });
    const endTimer = logger.startTimer('COPY_TO_CLIPBOARD');
    
    try {
      await navigator.clipboard.writeText(generatedCode);
      logger.logInteraction('COPY_PAIR_CODE_SUCCESS');
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        logger.logState('copied', true, false);
      }, 2000);
    } catch (error) {
      logger.logError(error as Error, 'COPY_TO_CLIPBOARD_FAILED');
    } finally {
      endTimer();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const oldValue = formData[name as keyof typeof formData];
    
    logger.logInteraction('FORM_INPUT_CHANGE', { 
      fieldName: name, 
      valueLength: value.length,
      hasChanged: oldValue !== value,
      step: step
    });
    
    setFormData({
      ...formData,
      [name]: value
    });
    
    logger.logState(`formData.${name}`, oldValue, value);
    
    // Clear error when user starts typing
    if (error) {
      logger.logInteraction('ERROR_CLEARED_BY_USER_INPUT', { fieldName: name });
      setError(null);
    }
  };

  // Navigation handlers with logging
  const handleStepChange = (newStep: 'choose-type' | 'choose' | 'create' | 'join' | 'individual', context: string) => {
    logger.logInteraction('STEP_NAVIGATION', { 
      from: step, 
      to: newStep, 
      context: context 
    });
    setStep(newStep);
  };

  const handleContinueToSetup = () => {
    const continueUrl = `/consents?couple=${coupleData?.id || 'mock-couple-id'}&label=A`;
    logger.logInteraction('CONTINUE_TO_SETUP_CLICKED', { 
      coupleId: coupleData?.id,
      destination: continueUrl
    });
    navigate(continueUrl);
  };

  if (step === 'choose-type') {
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
              Welcome to HeartConnect
            </h1>
            <p className="text-gray-600">
              How would you like to get started?
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleStepChange('individual', 'EXPLORE_INDIVIDUAL_BUTTON')}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl transition-colors duration-200 flex items-center gap-3 group"
              aria-label="Explore as individual - create your personal profile and analysis"
            >
              <User className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Explore as Individual</div>
                <div className="text-sm text-teal-100">Personal analysis, invite others to compare compatibility</div>
              </div>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => handleStepChange('choose', 'COUPLE_PATH_BUTTON')}
              className="w-full border-2 border-gray-300 hover:border-teal-600 hover:bg-teal-50 text-gray-700 hover:text-teal-600 p-4 rounded-xl transition-all duration-200 flex items-center gap-3 group"
              aria-label="Register as a couple for joint compatibility assessment"
            >
              <Users className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Register as Couple</div>
                <div className="text-sm text-gray-500">Joint assessment with your partner</div>
              </div>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Individuals can invite family and friends for compatibility testing later
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'individual') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Create Your Account
            </h2>
            <p className="text-gray-600">
              Start your personal analysis journey
            </p>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleIndividualRegistration} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstNameInd" className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstNameInd"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="First name"
                />
              </div>
              <div>
                <label htmlFor="lastNameInd" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastNameInd"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="Last name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="emailInd" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                id="emailInd"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="passwordInd" className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                id="passwordInd"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="Create a strong password"
                minLength={6}
              />
            </div>

            <div>
              <label htmlFor="confirmPasswordInd" className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                id="confirmPasswordInd"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="Confirm your password"
                minLength={6}
              />
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
              <p className="text-sm text-teal-800">
                After registration you can:
              </p>
              <ul className="text-sm text-teal-700 mt-2 space-y-1">
                <li>&#x2022; Complete your personal analysis (9 modalities)</li>
                <li>&#x2022; Invite family and friends to compare compatibility</li>
                <li>&#x2022; View detailed compatibility dashboards for each person</li>
                <li>&#x2022; Get AI-powered guidance for relationship improvement</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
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

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <button
                onClick={() => navigate('/')}
                className="text-teal-600 hover:text-teal-700 font-medium"
              >
                Sign in
              </button>
            </p>
            <p className="text-xs text-gray-400">
              Need couple registration with your partner?{' '}
              <button
                onClick={() => handleStepChange('choose', 'SWITCH_TO_COUPLE')}
                className="text-teal-500 hover:text-teal-600"
              >
                Register as couple
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'choose') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <button
              onClick={() => handleStepChange('choose-type', 'BACK_TO_TYPE_BUTTON')}
              className="text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
            >
              ← Back
            </button>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Couple Registration
            </h1>
            <p className="text-gray-600">
              Choose how you'd like to get started as a couple.
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleStepChange('create', 'CREATE_NEW_COUPLE_BUTTON')}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl transition-colors duration-200 flex items-center gap-3 group"
              aria-label="Create new couple account - you'll be Partner A"
            >
              <UserPlus className="h-5 w-5" />
              <div className="text-left flex-1">
                <div className="font-semibold">Create New Couple Account</div>
                <div className="text-sm text-teal-100">You'll get a code to share with your partner</div>
              </div>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => handleStepChange('join', 'JOIN_COUPLE_BUTTON')}
              className="w-full border-2 border-gray-300 hover:border-teal-600 hover:bg-teal-50 text-gray-700 hover:text-teal-600 p-4 rounded-xl transition-all duration-200 flex items-center gap-3 group"
              aria-label="Join your partner using their pair code"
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
              onClick={() => handleStepChange('choose', 'BACK_TO_OPTIONS_BUTTON')}
              className="text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
              disabled={isLoading}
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
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {generatedCode ? (
            <div className="text-center space-y-6">
              <div className="bg-teal-50 rounded-xl p-6 border border-teal-200">
                <h3 className="font-semibold text-gray-900 mb-2">Your Pair Code</h3>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <code className="text-2xl font-mono bg-white text-gray-900 px-4 py-2 rounded-lg border-2 border-teal-200 select-all">
                    {generatedCode}
                  </code>
                  <button
                    onClick={copyToClipboard}
                    className="p-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors duration-200"
                    title="Copy pair code to clipboard"
                    aria-label="Copy pair code to clipboard"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  Share this code with your partner so they can join your account
                </p>
              </div>
              
              <button
                onClick={handleContinueToSetup}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200 animate-pulse"
              >
                Continue to Setup
              </button>

              <p className="text-sm text-gray-500 text-center">
                👆 Click to start your onboarding journey
              </p>
            </div>
          ) : (
            <form onSubmit={handleCreateCouple} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={isLoading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                    placeholder="First name"
                    aria-label="Enter your first name"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={isLoading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                    placeholder="Last name"
                    aria-label="Enter your last name"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="your@email.com"
                  aria-label="Enter your email address"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="Create a strong password"
                  aria-label="Create a password (minimum 6 characters)"
                  minLength={6}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="Confirm your password"
                  aria-label="Confirm your password"
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
                aria-label={isLoading ? "Creating your account..." : "Create couple account"}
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
              onClick={() => handleStepChange('choose', 'BACK_TO_OPTIONS_BUTTON')}
              className="text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
              disabled={isLoading}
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
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleJoinCouple} className="space-y-4">
            <div>
              <label htmlFor="joinCode" className="block text-sm font-medium text-gray-700 mb-2">
                Pair Code *
              </label>
              <input
                type="text"
                id="joinCode"
                name="joinCode"
                required
                value={formData.joinCode}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-center text-lg font-mono uppercase transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="HEART2024"
                aria-label="Enter the pair code from your partner"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstNameJoin" className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstNameJoin"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="First name"
                  aria-label="Enter your first name"
                />
              </div>
              <div>
                <label htmlFor="lastNameJoin" className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="lastNameJoin"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                  placeholder="Last name"
                  aria-label="Enter your last name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="emailJoin" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                id="emailJoin"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="your@email.com"
                aria-label="Enter your email address"
              />
            </div>

            <div>
              <label htmlFor="passwordJoin" className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                id="passwordJoin"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="Create a strong password"
                aria-label="Create a password (minimum 6 characters)"
                minLength={6}
              />
            </div>

            <div>
              <label htmlFor="confirmPasswordJoin" className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                id="confirmPasswordJoin"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-900"
                placeholder="Confirm your password"
                aria-label="Confirm your password"
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
              aria-label={isLoading ? "Joining your partner..." : "Join partner account"}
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
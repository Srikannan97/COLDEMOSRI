// =========================================================
// ENHANCED ERROR HANDLING FOR CoupleRegistration.tsx
// File: src/components/couples/CoupleRegistration.tsx
// =========================================================

// REPLACE the handleCreateCouple function with this enhanced version:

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
    
    // Enhanced validation with specific error messages
    logger.logInteraction('FORM_VALIDATION_START', { formData: { 
      firstName: formData.firstName ? 'provided' : 'missing',
      lastName: formData.lastName ? 'provided' : 'missing',
      email: formData.email ? 'provided' : 'missing',
      passwordLength: formData.password.length
    }});
    
    if (!formData.firstName.trim()) {
      throw new Error('First name is required');
    }
    
    if (!formData.lastName.trim()) {
      throw new Error('Last name is required');
    }
    
    if (!formData.email.trim()) {
      throw new Error('Email address is required');
    }
    
    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error('Please enter a valid email address');
    }
    
    if (!formData.password) {
      throw new Error('Password is required');
    }
    
    if (formData.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    if (formData.password !== formData.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    logger.logInteraction('FORM_VALIDATION_SUCCESS');
    logger.logApiCall('supabase.auth.signUp', 'POST', { email: formData.email });

    // Enhanced auth signup with better error handling
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim()
        }
      }
    });

    if (authError) {
      logger.logError(authError, 'SUPABASE_AUTH_SIGNUP_FAILED');
      
      // Enhanced auth error handling
      let authErrorMessage = 'Registration failed. Please try again.';
      
      if (authError.message?.toLowerCase().includes('email already registered') || 
          authError.message?.toLowerCase().includes('user already registered')) {
        authErrorMessage = 'This email is already registered. Please sign in instead or use a different email.';
      } else if (authError.message?.toLowerCase().includes('invalid email')) {
        authErrorMessage = 'Please enter a valid email address.';
      } else if (authError.message?.toLowerCase().includes('password')) {
        authErrorMessage = 'Password must be at least 6 characters long and contain both letters and numbers.';
      } else if (authError.message?.toLowerCase().includes('network') || 
                 authError.message?.toLowerCase().includes('fetch')) {
        authErrorMessage = 'Network error. Please check your connection and try again.';
      } else if (authError.message) {
        authErrorMessage = authError.message;
      }
      
      throw new Error(authErrorMessage);
    }
    
    if (!authData.user) {
      logger.logError('No user returned from signup', 'SUPABASE_AUTH_SIGNUP_FAILED');
      throw new Error('Failed to create user account. Please try again.');
    }

    logger.logInteraction('SUPABASE_AUTH_SIGNUP_SUCCESS', { userId: authData.user.id });

    // Enhanced couple creation with retry logic
    logger.logApiCall('database.createCouple', 'POST', { userId: authData.user.id });
    
    let result;
    let attemptCount = 0;
    const maxAttempts = 3;
    
    while (attemptCount < maxAttempts) {
      try {
        attemptCount++;
        logger.logInteraction('COUPLE_CREATION_ATTEMPT', { attempt: attemptCount, maxAttempts });
        
        result = await database.createCouple(authData.user, {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim()
        });
        
        break; // Success, exit retry loop
        
      } catch (coupleError: any) {
        logger.logError(coupleError, `COUPLE_CREATION_ATTEMPT_${attemptCount}_FAILED`);
        
        if (attemptCount >= maxAttempts) {
          // Final attempt failed, handle specific error types
          let coupleErrorMessage = 'Failed to create couple account. Please try again.';
          
          if (coupleError.message?.includes('personal_predictions') || 
              coupleError.message?.includes('relationship_predictions')) {
            coupleErrorMessage = 'Our database is being updated. Please try again in a few minutes or contact support.';
          } else if (coupleError.message?.includes('already exists') || 
                     coupleError.message?.includes('duplicate')) {
            coupleErrorMessage = 'An account with this information already exists. Please sign in instead.';
          } else if (coupleError.message?.includes('Network') || 
                     coupleError.message?.includes('fetch') ||
                     coupleError.message?.includes('503')) {
            coupleErrorMessage = 'Server is temporarily unavailable. Please try again in a few minutes.';
          } else if (coupleError.message?.includes('permission') || 
                     coupleError.message?.includes('unauthorized')) {
            coupleErrorMessage = 'Authentication error. Please refresh the page and try again.';
          } else if (coupleError.message) {
            coupleErrorMessage = coupleError.message;
          }
          
          throw new Error(coupleErrorMessage);
        }
        
        // Wait before retrying (1s, 2s, 3s)
        await new Promise(resolve => setTimeout(resolve, attemptCount * 1000));
      }
    }

    logger.logInteraction('COUPLE_CREATION_SUCCESS', { 
      coupleId: result?.couple?.id,
      pairCode: result?.pairCode ? 'generated' : 'missing',
      attempts: attemptCount
    });

    // Enhanced response validation
    if (!result) {
      logger.logError('No result from couple creation', 'COUPLE_CREATION_INVALID_RESPONSE');
      throw new Error('Server error. Please try again or contact support.');
    }
    
    if (!result.pairCode) {
      logger.logError('No pair code in response', 'COUPLE_CREATION_NO_PAIR_CODE');
      throw new Error('Failed to generate pair code. Please try again or contact support.');
    }
    
    if (!result.couple?.id) {
      logger.logError('No couple ID in response', 'COUPLE_CREATION_NO_COUPLE_ID');
      throw new Error('Failed to create couple record. Please try again or contact support.');
    }
    
    // Validate pair code format
    if (!/^[A-Z0-9]{6}$/.test(result.pairCode)) {
      logger.logError('Invalid pair code format', 'COUPLE_CREATION_INVALID_PAIR_CODE');
      throw new Error('Invalid pair code generated. Please try again or contact support.');
    }

    // Show the generated pair code
    logger.logState('generatedCode', '', result.pairCode);
    logger.logState('coupleData', null, result.couple);
    setGeneratedCode(result.pairCode);
    setCoupleData(result.couple);

    logger.logInteraction('REGISTRATION_COMPLETE_SUCCESS', {
      coupleId: result.couple.id,
      pairCodeLength: result.pairCode.length,
      attempts: attemptCount
    });
    logger.logGroupEnd();

  } catch (error: any) {
    logger.logError(error, 'REGISTRATION_PROCESS_FAILED');
    logger.logGroupEnd();
    
    // Enhanced error categorization and user-friendly messages
    let errorMessage = 'Registration failed. Please try again.';
    let errorType = 'unknown';
    
    if (error.message) {
      const msg = error.message.toLowerCase();
      
      if (msg.includes('first name') || msg.includes('last name')) {
        errorType = 'validation';
        errorMessage = error.message;
      } else if (msg.includes('email')) {
        errorType = 'email';
        errorMessage = error.message;
      } else if (msg.includes('password')) {
        errorType = 'password';
        errorMessage = error.message;
      } else if (msg.includes('already registered') || msg.includes('already exists')) {
        errorType = 'duplicate';
        errorMessage = 'This email is already registered. Please sign in instead or use a different email address.';
      } else if (msg.includes('personal_predictions') || 
                 msg.includes('relationship_predictions') ||
                 msg.includes('database is being updated')) {
        errorType = 'database_maintenance';
        errorMessage = '🔧 Our database is being updated with new features. Please try again in 5 minutes or contact support.';
      } else if (msg.includes('network') || 
                 msg.includes('fetch') || 
                 msg.includes('connection') ||
                 msg.includes('503') ||
                 msg.includes('temporarily unavailable')) {
        errorType = 'network';
        errorMessage = '🌐 Connection error. Please check your internet and try again.';
      } else if (msg.includes('server error') || 
                 msg.includes('contact support') ||
                 msg.includes('500')) {
        errorType = 'server';
        errorMessage = '⚠️ Server error. Please try again in a few minutes or contact support if the problem persists.';
      } else if (msg.includes('permission') || 
                 msg.includes('unauthorized') ||
                 msg.includes('authentication')) {
        errorType = 'auth';
        errorMessage = '🔐 Authentication error. Please refresh the page and try again.';
      } else {
        errorType = 'custom';
        errorMessage = error.message;
      }
    }
    
    // Log error type for analytics
    logger.logInteraction('ERROR_CATEGORIZED', { 
      errorType, 
      originalMessage: error.message,
      userFriendlyMessage: errorMessage
    });
    
    setError(errorMessage);
  } finally {
    endTimer();
    setIsLoading(false);
  }
};

// REPLACE the handleJoinCouple function with this enhanced version:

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
    
    // Enhanced validation
    logger.logInteraction('JOIN_FORM_VALIDATION_START', { 
      joinCode: formData.joinCode ? 'provided' : 'missing',
      passwordLength: formData.password.length
    });
    
    if (!formData.joinCode.trim()) {
      throw new Error('Please enter the pair code from your partner');
    }
    
    // Validate pair code format
    const cleanCode = formData.joinCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(cleanCode)) {
      throw new Error('Pair code must be 6 characters (letters and numbers only)');
    }
    
    if (!formData.firstName.trim()) {
      throw new Error('First name is required');
    }
    
    if (!formData.lastName.trim()) {
      throw new Error('Last name is required');
    }
    
    if (!formData.email.trim()) {
      throw new Error('Email address is required');
    }
    
    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error('Please enter a valid email address');
    }
    
    if (!formData.password) {
      throw new Error('Password is required');
    }
    
    if (formData.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    if (formData.password !== formData.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    logger.logInteraction('JOIN_FORM_VALIDATION_SUCCESS');

    // Enhanced auth signup
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim()
        }
      }
    });

    if (authError) {
      logger.logError(authError, 'JOIN_AUTH_SIGNUP_FAILED');
      
      let authErrorMessage = 'Registration failed. Please try again.';
      
      if (authError.message?.toLowerCase().includes('email already registered')) {
        authErrorMessage = 'This email is already registered. Please sign in instead or use a different email.';
      } else if (authError.message?.toLowerCase().includes('invalid email')) {
        authErrorMessage = 'Please enter a valid email address.';
      } else if (authError.message?.toLowerCase().includes('password')) {
        authErrorMessage = 'Password must be at least 6 characters long.';
      } else if (authError.message) {
        authErrorMessage = authError.message;
      }
      
      throw new Error(authErrorMessage);
    }
    
    if (!authData.user) {
      throw new Error('Failed to create user account. Please try again.');
    }

    logger.logInteraction('JOIN_AUTH_SIGNUP_SUCCESS', { userId: authData.user.id });

    // Enhanced couple joining with retry logic
    let result;
    let attemptCount = 0;
    const maxAttempts = 3;
    
    while (attemptCount < maxAttempts) {
      try {
        attemptCount++;
        logger.logInteraction('JOIN_COUPLE_ATTEMPT', { attempt: attemptCount, maxAttempts });
        
        result = await database.joinCouple(
          cleanCode,
          authData.user,
          {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
          }
        );
        
        break; // Success, exit retry loop
        
      } catch (joinError: any) {
        logger.logError(joinError, `JOIN_COUPLE_ATTEMPT_${attemptCount}_FAILED`);
        
        if (attemptCount >= maxAttempts) {
          let joinErrorMessage = 'Failed to join couple. Please check the pair code and try again.';
          
          if (joinError.message?.toLowerCase().includes('invalid pair code') || 
              joinError.message?.toLowerCase().includes('couple not found')) {
            joinErrorMessage = 'Invalid pair code. Please check with your partner and try again.';
          } else if (joinError.message?.toLowerCase().includes('already complete') || 
                     joinError.message?.toLowerCase().includes('already full')) {
            joinErrorMessage = 'This couple already has both partners registered.';
          } else if (joinError.message?.toLowerCase().includes('already a member')) {
            joinErrorMessage = 'You are already a member of this couple.';
          } else if (joinError.message?.includes('personal_predictions')) {
            joinErrorMessage = 'Database is being updated. Please try again in a few minutes.';
          } else if (joinError.message?.includes('Network') || joinError.message?.includes('503')) {
            joinErrorMessage = 'Connection error. Please check your internet and try again.';
          } else if (joinError.message) {
            joinErrorMessage = joinError.message;
          }
          
          throw new Error(joinErrorMessage);
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, attemptCount * 1000));
      }
    }

    // Enhanced response validation
    if (!result?.couple?.id) {
      throw new Error('Invalid pair code or server response. Please try again.');
    }

    logger.logInteraction('JOIN_COUPLE_SUCCESS', { 
      coupleId: result.couple.id,
      attempts: attemptCount
    });
    logger.logGroupEnd();

    // Navigate to consent management
    navigate(`/consents?couple=${result.couple.id}&label=B`);

  } catch (error: any) {
    logger.logError(error, 'JOIN_COUPLE_PROCESS_FAILED');
    logger.logGroupEnd();
    
    // Enhanced error handling
    let errorMessage = 'Failed to join couple. Please try again.';
    
    if (error.message) {
      const msg = error.message.toLowerCase();
      
      if (msg.includes('pair code') || msg.includes('invalid') || msg.includes('check with your partner')) {
        errorMessage = error.message;
      } else if (msg.includes('first name') || msg.includes('last name') || msg.includes('email') || msg.includes('password')) {
        errorMessage = error.message;
      } else if (msg.includes('already registered') || msg.includes('duplicate')) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (msg.includes('already complete') || msg.includes('already full')) {
        errorMessage = 'This couple already has both partners. Please check your pair code.';
      } else if (msg.includes('already a member')) {
        errorMessage = 'You are already registered with this couple.';
      } else if (msg.includes('database') || msg.includes('personal_predictions')) {
        errorMessage = '🔧 Database is being updated. Please try again in 5 minutes.';
      } else if (msg.includes('network') || msg.includes('connection') || msg.includes('503')) {
        errorMessage = '🌐 Connection error. Please check your internet and try again.';
      } else {
        errorMessage = error.message;
      }
    }
    
    setError(errorMessage);
  } finally {
    endTimer();
    setIsLoading(false);
  }
};

// ENHANCED ERROR DISPLAY COMPONENT (replace existing error display):

{error && (
  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
    <div className="flex items-start gap-3">
      <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm text-red-700 font-medium mb-1">Registration Error</p>
        <p className="text-sm text-red-600">{error}</p>
        
        {/* Helpful suggestions based on error type */}
        {error.includes('email is already registered') && (
          <div className="mt-2 text-xs text-red-500">
            💡 Tip: Try signing in instead, or use a different email address.
          </div>
        )}
        
        {error.includes('database is being updated') && (
          <div className="mt-2 text-xs text-red-500">
            💡 Tip: We're adding new features! Please try again in 5 minutes.
          </div>
        )}
        
        {error.includes('Invalid pair code') && (
          <div className="mt-2 text-xs text-red-500">
            💡 Tip: Pair codes are 6 characters. Check with your partner for the correct code.
          </div>
        )}
        
        {error.includes('Connection error') && (
          <div className="mt-2 text-xs text-red-500">
            💡 Tip: Check your internet connection and try again.
          </div>
        )}
      </div>
    </div>
  </div>
)}
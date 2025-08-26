// =========================================================
// DATABASE CONNECTION AND AUTHENTICATION FIXES
// File: src/lib/database.ts (IMPROVEMENTS TO ADD)
// =========================================================

// ADD these enhanced helper functions to database.ts:

// Enhanced auth token helper with retry logic
export const getAuthTokenWithRetry = async (maxAttempts: number = 3): Promise<string> => {
  let attempt = 0;
  
  while (attempt < maxAttempts) {
    try {
      attempt++;
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        return session.access_token;
      }
      
      // If no token, wait and try again
      if (attempt < maxAttempts) {
        logger.debug('auth', `No token found, attempt ${attempt}/${maxAttempts}, retrying...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
      
    } catch (error) {
      logger.error('auth', `Token retrieval attempt ${attempt} failed`, { error });
      
      if (attempt >= maxAttempts) {
        throw new Error('Failed to get authentication token after multiple attempts');
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
  
  throw new Error('Authentication required - please sign in again');
};

// Enhanced couple creation with better error handling
export const createCoupleEnhanced = async (authUser: any, userData: any) => {
  logger.info('database', 'Starting enhanced couple creation', { 
    userId: authUser?.id,
    userData: { firstName: userData?.firstName ? 'provided' : 'missing' }
  });
  
  const startTime = performance.now();
  
  try {
    // Check if user already has a couple
    const { data: existingMembership } = await supabase
      .from('couple_members')
      .select(`
        couple_id,
        couples (id, pair_code)
      `)
      .eq('user_id', authUser.id)
      .maybeSingle();
    
    if (existingMembership?.couples) {
      logger.info('database', 'User already has couple, returning existing', {
        coupleId: existingMembership.couples.id
      });
      
      return {
        couple: existingMembership.couples,
        pairCode: existingMembership.couples.pair_code,
        partnerLabel: 'A',
        isExisting: true
      };
    }
    
    // Get auth token with retry
    const token = await getAuthTokenWithRetry();
    
    // Use server-side operation with enhanced retry logic
    let result;
    let attemptCount = 0;
    const maxAttempts = 3;
    
    while (attemptCount < maxAttempts) {
      try {
        attemptCount++;
        
        result = await callTherapyOperation('create_couple_with_profiles', {
          userData: userData
        }, token);
        
        break; // Success
        
      } catch (error: any) {
        logger.error('database', `Couple creation attempt ${attemptCount} failed`, { error });
        
        if (attemptCount >= maxAttempts) {
          // Final attempt failed, throw with enhanced error message
          if (error.message?.includes('personal_predictions')) {
            throw new Error('Database tables are being configured. Please contact support or try again in a few minutes.');
          } else if (error.message?.includes('already exists')) {
            throw new Error('User profile already exists. Please try refreshing the page.');
          } else if (error.message?.includes('503') || error.message?.includes('Service Unavailable')) {
            throw new Error('Server is temporarily unavailable. Please try again in a few minutes.');
          } else {
            throw error;
          }
        }
        
        // Wait before retrying with exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attemptCount) * 1000));
      }
    }
    
    const duration = performance.now() - startTime;
    logger.performance('createCoupleEnhanced', duration);
    
    // Enhanced response validation
    if (!result) {
      throw new Error('No response from server. Please try again.');
    }
    
    if (!result.couple?.id) {
      throw new Error('Failed to create couple record. Please try again.');
    }
    
    if (!result.pairCode) {
      throw new Error('Failed to generate pair code. Please try again.');
    }
    
    logger.info('database', 'Enhanced couple creation successful', {
      coupleId: result.couple.id,
      pairCodeGenerated: !!result.pairCode,
      attempts: attemptCount,
      duration: `${duration.toFixed(2)}ms`
    });
    
    return result;
    
  } catch (error) {
    const duration = performance.now() - startTime;
    logger.error('database', 'Enhanced couple creation failed', { 
      error, 
      userId: authUser?.id,
      duration: `${duration.toFixed(2)}ms`
    });
    throw error;
  }
};

// Enhanced join couple with better error handling
export const joinCoupleEnhanced = async (pairCode: string, authUser: any, userData: any) => {
  logger.info('database', 'Starting enhanced couple join', { 
    userId: authUser?.id,
    pairCodeLength: pairCode?.length
  });
  
  const startTime = performance.now();
  
  try {
    // Validate pair code format
    const cleanCode = pairCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(cleanCode)) {
      throw new Error('Invalid pair code format. Pair codes are 6 characters long.');
    }
    
    // Check if user is already in a couple
    const { data: existingMembership } = await supabase
      .from('couple_members')
      .select('couple_id')
      .eq('user_id', authUser.id)
      .maybeSingle();
    
    if (existingMembership) {
      throw new Error('You are already registered with a couple. Please contact support if you need help.');
    }
    
    // Check if the couple exists and has space
    const { data: couple, error: coupleError } = await supabase
      .from('couples')
      .select(`
        id,
        pair_code,
        couple_members (user_id)
      `)
      .eq('pair_code', cleanCode)
      .single();
    
    if (coupleError || !couple) {
      logger.error('database', 'Couple lookup failed', { coupleError, pairCode: cleanCode });
      throw new Error('Invalid pair code. Please check with your partner and try again.');
    }
    
    if (couple.couple_members?.length >= 2) {
      throw new Error('This couple already has both partners registered.');
    }
    
    // Check if user is already a member of this couple
    const isAlreadyMember = couple.couple_members?.some(member => member.user_id === authUser.id);
    if (isAlreadyMember) {
      throw new Error('You are already a member of this couple.');
    }
    
    // Get auth token with retry
    const token = await getAuthTokenWithRetry();
    
    // Use server-side operation with retry logic
    let result;
    let attemptCount = 0;
    const maxAttempts = 3;
    
    while (attemptCount < maxAttempts) {
      try {
        attemptCount++;
        
        result = await callTherapyOperation('join_couple_with_profiles', {
          pairCode: cleanCode,
          userData: userData
        }, token);
        
        break; // Success
        
      } catch (error: any) {
        logger.error('database', `Join couple attempt ${attemptCount} failed`, { error });
        
        if (attemptCount >= maxAttempts) {
          if (error.message?.includes('personal_predictions')) {
            throw new Error('Database tables are being configured. Please try again in a few minutes.');
          } else if (error.message?.includes('already complete')) {
            throw new Error('This couple already has both partners registered.');
          } else if (error.message?.includes('503')) {
            throw new Error('Server is temporarily unavailable. Please try again in a few minutes.');
          } else {
            throw error;
          }
        }
        
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attemptCount) * 1000));
      }
    }
    
    const duration = performance.now() - startTime;
    logger.performance('joinCoupleEnhanced', duration);
    
    // Enhanced response validation
    if (!result?.couple?.id) {
      throw new Error('Failed to join couple. Please try again.');
    }
    
    logger.info('database', 'Enhanced couple join successful', {
      coupleId: result.couple.id,
      partnerLabel: result.partnerLabel,
      attempts: attemptCount,
      duration: `${duration.toFixed(2)}ms`
    });
    
    return result;
    
  } catch (error) {
    const duration = performance.now() - startTime;
    logger.error('database', 'Enhanced couple join failed', { 
      error, 
      userId: authUser?.id,
      pairCodeLength: pairCode?.length,
      duration: `${duration.toFixed(2)}ms`
    });
    throw error;
  }
};

// Enhanced therapy operation call with better error handling
export const callTherapyOperationEnhanced = async (operation: string, data: any, accessToken?: string) => {
  logger.info('api', `Starting enhanced therapy operation: ${operation}`, { 
    operation,
    hasData: !!data,
    hasAccessToken: !!accessToken
  });
  
  const startTime = performance.now();
  
  try {
    let token = accessToken;
    
    if (!token) {
      token = await getAuthTokenWithRetry();
    }
    
    const requestBody = {
      operation,
      data,
      userToken: token
    };
    
    logger.info('api', `Making enhanced therapy operation request: ${operation}`);
    
    const response = await fetch(`${supabase.supabaseUrl}/functions/v1/therapy-portal-operations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const duration = performance.now() - startTime;
    logger.performance(`api_${operation}_enhanced`, duration);

    logger.info('api', `Enhanced therapy operation response: ${operation}`, {
      status: response.status,
      ok: response.ok,
      duration: `${duration.toFixed(2)}ms`
    });

    let result;
    try {
      result = await response.json();
    } catch (parseError) {
      logger.error('api', 'Failed to parse response JSON', { parseError, status: response.status });
      throw new Error('Invalid server response format. Please try again.');
    }

    if (!response.ok) {
      logger.error('api', `Enhanced therapy operation failed: ${operation}`, {
        status: response.status,
        error: result.error || 'Unknown error',
        details: result.details
      });
      
      // Enhanced error message based on status code
      let errorMessage = result.error || 'Operation failed';
      
      if (response.status === 503) {
        errorMessage = 'Service temporarily unavailable. Please try again in a few minutes.';
      } else if (response.status === 401) {
        errorMessage = 'Authentication failed. Please sign in again.';
      } else if (response.status === 409) {
        errorMessage = result.error || 'Conflict with existing data.';
      } else if (response.status === 422) {
        errorMessage = result.error || 'Invalid data provided.';
      }
      
      throw new Error(errorMessage);
    }

    logger.info('api', `Enhanced therapy operation successful: ${operation}`, {
      hasData: !!result.data,
      operation,
      duration: `${duration.toFixed(2)}ms`
    });

    return result.data;
    
  } catch (error) {
    const duration = performance.now() - startTime;
    logger.error('api', `Enhanced therapy operation error: ${operation}`, { 
      error, 
      operation,
      duration: `${duration.toFixed(2)}ms`
    });
    throw error;
  }
};

// Enhanced connection health check
export const checkDatabaseConnection = async (): Promise<{
  isConnected: boolean;
  tablesExist: boolean;
  authWorking: boolean;
  serverWorking: boolean;
  missingTables: string[];
}> => {
  try {
    // Check basic connection
    const { data: basicTest, error: basicError } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1);
    
    const isConnected = !basicError;
    
    // Check required tables
    const requiredTables = [
      'couples',
      'couple_members',
      'user_profiles',
      'personal_predictions',
      'relationship_predictions'
    ];
    
    const missingTables: string[] = [];
    let tablesExist = true;
    
    for (const table of requiredTables) {
      try {
        const { error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error) {
          missingTables.push(table);
          tablesExist = false;
        }
      } catch (tableError) {
        missingTables.push(table);
        tablesExist = false;
      }
    }
    
    // Check auth
    let authWorking = false;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      authWorking = true; // If this doesn't throw, auth is working
    } catch (authError) {
      authWorking = false;
    }
    
    // Check server functions
    let serverWorking = false;
    try {
      // Try a lightweight server operation
      const response = await fetch(`${supabase.supabaseUrl}/functions/v1/therapy-portal-operations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: 'health_check' })
      });
      
      serverWorking = response.status !== 404; // Even if it fails, 404 means the function doesn't exist
    } catch (serverError) {
      serverWorking = false;
    }
    
    return {
      isConnected,
      tablesExist,
      authWorking,
      serverWorking,
      missingTables
    };
    
  } catch (error) {
    logger.error('database', 'Connection health check failed', { error });
    
    return {
      isConnected: false,
      tablesExist: false,
      authWorking: false,
      serverWorking: false,
      missingTables: []
    };
  }
};

// REPLACE existing functions in database.ts with these enhanced versions:
// - Replace createCouple with createCoupleEnhanced
// - Replace joinCouple with joinCoupleEnhanced  
// - Replace callTherapyOperation with callTherapyOperationEnhanced
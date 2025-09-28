import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { createUserProfile } from '../lib/database';
import { getUserRole, isCoach, isAdmin } from '../lib/config';
import { logger } from '../lib/logger';
import { getUserDisplayName as getDisplayName } from '../lib/encryption/user-data-encryption';
import type { UserRole, AuthUser } from '../types/auth';

interface UserJourneyInfo {
  journeyType: 'individual' | 'couples' | 'matchmaking';
  dashboardPath: string;
  landingSource?: string;
  isTransition: boolean;
  completionStatus: {
    profileComplete: boolean;
    assessmentComplete: boolean;
    spiritualDataComplete: boolean;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isCoach: boolean;
  isAdmin: boolean;
  isCouple: boolean;
  userJourney: UserJourneyInfo | null;
  signUp: (email: string, password: string, userData: any) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  determineUserJourney: (user: AuthUser, forceRefresh?: boolean) => Promise<UserJourneyInfo>;
  updateUserJourney: (journeyType: 'individual' | 'couples' | 'matchmaking') => void;
  getUserDisplayName: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [userJourney, setUserJourney] = useState<UserJourneyInfo | null>(null);

  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          logger.error('auth', 'Session retrieval failed', { error: error.message });
          setLoading(false);
          return;
        }

        if (session?.user) {
          await loadUserProfile(session.user);
        } else {
          setLoading(false);
        }
      } catch (error) {
        logger.error('auth', 'Auth initialization failed', { error });
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      logger.authEvent(event, session?.user?.id, { email: session?.user?.email });
      logger.info('auth', `Auth state change: ${event}`, {
        hasSession: !!session,
        hasUser: !!session?.user,
        userId: session?.user?.id
      });

      // Add timeout protection for TOKEN_REFRESHED events to prevent hanging
      if (event === 'TOKEN_REFRESHED') {
        try {
          // Add aggressive timeout protection for token refresh scenarios
          const authStatePromise = (async () => {
            if (session?.user && !profileLoaded) {
              await loadUserProfile(session.user, session);
            } else if (session?.user && profileLoaded) {
              // User already loaded, just update loading state
              setLoading(false);

              // Update journey info if user changed
              if (user && user.id === session.user.id) {
                const journey = await determineUserJourney(user);
                setUserJourney(journey);
              }
            } else {
              logger.info('auth', 'No session/user - setting user to null');
              setUser(null);
              setUserJourney(null);
              setProfileLoaded(false);
              setLoading(false);
            }
          })();

          // 3-second timeout for token refresh scenarios
          await Promise.race([
            authStatePromise,
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Token refresh timeout')), 3000)
            )
          ]);
        } catch (tokenRefreshError) {
          logger.warn('auth', 'Token refresh auth state handling timed out, using fallback', {
            error: tokenRefreshError.message,
            userId: session?.user?.id
          });

          // Set minimal state to prevent UI hanging
          if (session?.user && user?.id === session.user.id) {
            // User is already loaded, just clear loading state
            setLoading(false);
            logger.info('auth', 'Token refresh fallback: keeping existing user state');
          } else if (session?.user) {
            // Need to set user state with minimal profile
            const fallbackRole = getUserRole(session.user.email || '');
            const fallbackUser = {
              id: session.user.id,
              email: session.user.email || '',
              role: fallbackRole,
              profile: {
                id: session.user.id,
                email: session.user.email || '',
                role: fallbackRole,
                created_at: new Date().toISOString()
              }
            };

            setUser(fallbackUser);
            setProfileLoaded(true);
            setLoading(false);
            logger.info('auth', 'Token refresh fallback: set minimal user state', {
              userId: session.user.id,
              role: fallbackRole
            });
          } else {
            setUser(null);
            setUserJourney(null);
            setProfileLoaded(false);
            setLoading(false);
          }
        }
        return;
      }

      // Handle other auth events normally
      if (session?.user && !profileLoaded) {
        await loadUserProfile(session.user, session);
      } else if (session?.user && profileLoaded) {
        // User already loaded, just update loading state
        setLoading(false);

        // Update journey info if user changed
        if (user && user.id === session.user.id) {
          const journey = await determineUserJourney(user);
          setUserJourney(journey);
        }
      } else {
        logger.info('auth', 'No session/user - setting user to null');
        setUser(null);
        setUserJourney(null);
        setProfileLoaded(false);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser: User, session?: any) => {
    // Prevent loading if already loaded for this user
    if (profileLoaded && user?.id === authUser.id) {
      setLoading(false);
      return;
    }
    
    try {
      logger.info('auth', 'Loading user profile', { userId: authUser.id, email: authUser.email });
      setLoading(true);

      // Get user profile from user_profiles table
      // Add timeout to prevent hanging
      const profileQuery = supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      // Set timeout for database query - reduced to 2 seconds to fail faster
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database query timeout')), 2000)
      );

      let profile, error;
      try {
        const result = await Promise.race([profileQuery, timeoutPromise]);
        profile = result.data;
        error = result.error;
      } catch (timeoutError) {
        logger.warn('database', 'Profile query timeout, using fallback', { userId: authUser.id });

        // Set immediate user state to prevent long loading during fallback attempts
        const immediateRole = getUserRole(authUser.email || '');
        const immediateUser = {
          id: authUser.id,
          email: authUser.email || '',
          role: immediateRole,
          profile: {
            id: authUser.id,
            email: authUser.email || '',
            role: immediateRole,
            created_at: new Date().toISOString()
          }
        };

        // Set user immediately to prevent UI freezing
        setUser(immediateUser);
        setProfileLoaded(true);
        setLoading(false);

        logger.info('auth', 'Set immediate user state during fallback', {
          userId: authUser.id,
          role: immediateRole
        });
        // Try a simpler query as fallback with even shorter timeout
        try {
          const simpleFallbackPromise = supabase
            .from('user_profiles')
            .select('id, email, role, created_at')
            .eq('id', authUser.id)
            .single();

          const fallbackResult = await Promise.race([
            simpleFallbackPromise,
            new Promise((_, reject) => setTimeout(() => reject(new Error('Fallback timeout')), 1000))
          ]);

          profile = fallbackResult.data;
          error = fallbackResult.error;
          logger.info('database', 'Fallback query succeeded', { hasProfile: !!profile });
        } catch (fallbackError) {
          // If even the simple query fails, create a minimal profile from auth data
          profile = {
            id: authUser.id,
            email: authUser.email,
            role: getUserRole(authUser.email || ''),
            created_at: new Date().toISOString()
          };
          error = null;
          logger.warn('database', 'Using auth-based profile fallback', {
            userId: authUser.id,
            email: authUser.email,
            fallbackError: fallbackError.message
          });

          // User state already set above during timeout, so we can return early
          return;
        }
      }

      logger.debug('database', 'Profile query completed', { hasProfile: !!profile, error: error?.message });
      
      if (error) {
        logger.warn('database', 'Profile load error (non-critical)', { error: error.message });
      }

      // Determine user role immediately
      const role = getUserRole(authUser.email || '');
      logger.info('auth', 'User role determined', { role, email: authUser.email });

      // If no profile exists or is incomplete, create/complete one
      if (!profile || !profile.role) {
        const effectiveRole = role || getUserRole(authUser.email || '');
        logger.info('auth', 'Creating/completing user profile', {
          userId: authUser.id,
          role: effectiveRole,
          hasPartialProfile: !!profile
        });

        // Set user state IMMEDIATELY with available data - don't wait for database operations
        const immediateUser = {
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          profile: {
            id: authUser.id,
            email: authUser.email || '',
            role: role,
            first_name: authUser.user_metadata?.firstName || authUser.user_metadata?.first_name || '',
            last_name: authUser.user_metadata?.lastName || authUser.user_metadata?.last_name || '',
            company_name: authUser.user_metadata?.company_name || '',
            tier: role === 'coach' || role === 'admin' ? 'professional' : 'free',
            tier_limits: {
              ai_tools: role === 'coach' || role === 'admin',
              campaigns: role === 'coach' || role === 'admin',
              max_webinars: role === 'coach' || role === 'admin' ? 10 : 1,
              max_customers: role === 'coach' || role === 'admin' ? 1000 : 10
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        };
        
        logger.info('auth', 'User state initialized', { userId: authUser.id, role });
        setUser(immediateUser);
        setProfileLoaded(true);
        setLoading(false);
        
        // Determine user journey
        const journey = await determineUserJourney(immediateUser);
        setUserJourney(journey);
        
        // Create profile in background (don't await)
        createProfileInBackground(authUser, session);
        
        return;
      } else {
        logger.info('auth', 'Loaded existing profile', { userId: authUser.id, role: profile.role });
        const completeUser = {
          id: authUser.id,
          email: authUser.email || '',
          role: profile.role as UserRole,
          profile: profile
        };
        
        setUser(completeUser);
        
        // Determine user journey
        const journey = await determineUserJourney(completeUser);
        setUserJourney(journey);
      }
      
      logger.debug('auth', 'Profile load completed successfully');
    } catch (error) {
      logger.error('auth', 'Profile load failed, using fallback', { error, userId: authUser.id });
      const role = getUserRole(authUser.email || '');
        
      setUser({
        id: authUser.id,
        email: authUser.email || '',
        role: role,
        profile: {
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          first_name: authUser.user_metadata?.firstName || authUser.user_metadata?.first_name || '',
          last_name: authUser.user_metadata?.lastName || authUser.user_metadata?.last_name || '',
          company_name: authUser.user_metadata?.company_name || '',
          tier: role === 'coach' || role === 'admin' ? 'professional' : 'free',
          tier_limits: {
            ai_tools: role === 'coach' || role === 'admin',
            campaigns: role === 'coach' || role === 'admin',
            max_webinars: role === 'coach' || role === 'admin' ? 10 : 1,
            max_customers: role === 'coach' || role === 'admin' ? 1000 : 10
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      });
    } finally {
      logger.debug('auth', 'Profile loading completed');
      setLoading(false);
    }
  };

  // Background profile creation - doesn't block UI  
  const createProfileInBackground = async (authUser: User, session?: any) => {
    try {
      logger.info('auth', 'Creating profile via edge function', { userId: authUser.id, email: authUser.email });

      await createUserProfile(authUser, {
        firstName: authUser.user_metadata?.firstName || authUser.user_metadata?.first_name || '',
        lastName: authUser.user_metadata?.lastName || authUser.user_metadata?.last_name || ''
      }, session?.access_token);

      logger.info('auth', 'Profile creation completed successfully', { userId: authUser.id });
    } catch (error) {
      logger.warn('auth', 'Background profile creation failed (non-critical)', { error, userId: authUser.id });
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    logger.info('auth', 'Starting user signup', { email });

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });

    if (error) {
      logger.error('auth', 'Signup failed', { error: error.message, email });
      throw error;
    }
    logger.info('auth', 'Signup successful', { userId: data.user?.id, email });

    // Don't create profile here - let auth state change handle it
    logger.debug('auth', 'Signup complete, profile creation deferred to auth state change');

    return data;
  };

  const signIn = async (email: string, password: string) => {
    logger.info('auth', 'Starting user signin', { email });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      logger.error('auth', 'Signin failed', { error: error.message, email });
      throw error;
    }
    logger.info('auth', 'Signin successful', { userId: data.user?.id, email });
    
    // Let the auth state listener handle profile loading
    // Don't await here to avoid blocking the UI
    
    return data;
  };

  const signOut = async () => {
    logger.info('auth', 'User signing out');
    setProfileLoaded(false);

    // Clear journey data
    if (user?.id) {
      try {
        localStorage.removeItem(`userJourney_${user.id}`);
      } catch (e) {
        // Ignore localStorage errors
      }
    }

    try {
      // Add timeout to prevent hanging
      const signOutPromise = supabase.auth.signOut();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('SignOut timeout')), 5000)
      );

      const { error } = await Promise.race([signOutPromise, timeoutPromise]);

      if (error) {
        logger.error('auth', 'Signout failed', { error: error.message });
        throw error;
      }

      logger.info('auth', 'Signout successful');
    } catch (error: any) {
      logger.error('auth', 'Signout process failed', { error: error.message });
      // Continue with logout process even if Supabase signOut fails
    }

    // Clear auth state regardless of Supabase result
    setUser(null);
    setUserJourney(null);
    setProfileLoaded(false);

    // Clear all auth-related storage
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      logger.warn('auth', 'Failed to clear storage during logout');
    }

    // Force navigation to home page
    logger.info('auth', 'Forcing navigation to home page');
    window.location.href = '/';
  };

  const refreshUser = async () => {
    logger.debug('auth', 'Refreshing user profile');
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      await loadUserProfile(authUser);
      if (user) {
        const journey = await determineUserJourney(user, true);
        setUserJourney(journey);
      }
    } else {
      logger.warn('auth', 'No user found during refresh');
    }
  };

  const determineUserJourney = async (authUser: AuthUser, forceRefresh = false): Promise<UserJourneyInfo> => {
    try {
      logger.info('auth', 'Determining user journey', { userId: authUser.id });

      // Check for existing journey preference (stored in localStorage for persistence)
      let storedJourney = null;
      try {
        const stored = localStorage.getItem(`userJourney_${authUser.id}`);
        if (stored && !forceRefresh) {
          storedJourney = JSON.parse(stored);
          logger.debug('auth', 'Found stored user journey', storedJourney);
        }
      } catch (e) {
        logger.warn('auth', 'Failed to parse stored journey preference');
      }

      // Check registration context first - if user came from couples registration
      const registrationContext = sessionStorage.getItem('registrationContext');
      const urlParams = new URLSearchParams(window.location.search);
      const coupleParam = urlParams.get('couple');
      const labelParam = urlParams.get('label');

      logger.info('auth', 'Registration context detected', {
        registrationContext,
        coupleParam,
        labelParam,
        currentPath: window.location.pathname
      });

      // Get profile data to make intelligent routing decisions
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      // Check if user is part of a couple
      const { data: coupleData } = await supabase
        .from('couple_members')
        .select('couple_id, label')
        .eq('user_id', authUser.id)
        .maybeSingle();

      // Check assessment completion
      const { data: assessmentData } = await supabase
        .from('submissions')
        .select('status')
        .eq('user_id', authUser.id)
        .eq('status', 'complete')
        .limit(1);

      // Check spiritual data completion
      const { data: spiritualData } = await supabase
        .from('user_spiritual_profiles')
        .select('has_palmistry, has_astrology, has_numerology, has_handwriting_analysis')
        .eq('user_id', authUser.id)
        .maybeSingle();

      const completionStatus = {
        profileComplete: (profileData?.profile_completeness_score || 0) >= 80,
        assessmentComplete: (assessmentData?.length || 0) > 0,
        spiritualDataComplete: spiritualData ? 
          (spiritualData.has_palmistry || spiritualData.has_astrology || 
           spiritualData.has_numerology || spiritualData.has_handwriting_analysis) : false
      };

      // Determine journey type based on data and intent
      let journeyType: 'individual' | 'couples' | 'matchmaking';
      let dashboardPath: string;
      let isTransition = false;

      // IMPORTANT: Users are only "couples" if they have actual compatibility results with partners
      // Priority 1: Check if user has compatibility results (not just couple membership)
      let hasCompatibilityResults = false;

      if (coupleData?.couple_id) {
        try {
          // Check if this couple has completed assessments and has compatibility results
          const { data: compatibilityResults } = await supabase
            .from('couple_compatibility_analysis')
            .select('id')
            .eq('couple_id', coupleData.couple_id)
            .limit(1);

          // Also check for couple members count (need at least 2 for compatibility)
          const { data: membersList } = await supabase
            .from('couple_members')
            .select('user_id')
            .eq('couple_id', coupleData.couple_id);

          hasCompatibilityResults = (compatibilityResults?.length > 0) && (membersList?.length >= 2);

          logger.info('auth', 'Couple compatibility check', {
            coupleId: coupleData.couple_id,
            hasCompatibilityResults,
            compatibilityCount: compatibilityResults?.length || 0,
            memberCount: membersList?.length || 0
          });
        } catch (compatibilityError) {
          logger.warn('auth', 'Error checking compatibility results', { error: compatibilityError });
          hasCompatibilityResults = false;
        }
      }

      if (hasCompatibilityResults) {
        journeyType = 'couples';
        dashboardPath = '/dashboard';
        logger.info('auth', 'User has compatibility results - couples journey', { coupleId: coupleData.couple_id });
      }
      // Priority 2: Check if user is actively looking for matchmaking (has indicated interest)
      else if (profileData?.matchmaking_status === 'available' &&
               profileData?.profile_completeness_score >= 80) {
        journeyType = 'matchmaking';
        dashboardPath = '/individual/dashboard';
        logger.info('auth', 'User is actively seeking matches - matchmaking journey');
      }
      // Priority 3: ALL other users are individual users (including couple_creators without compatibility results)
      // Users remain individual until they have actual compatibility results with partners
      else {
        journeyType = 'individual';
        dashboardPath = '/individual/dashboard';

        // Special case: User has couple_id but no compatibility results yet (partner hasn't joined)
        if (coupleData?.couple_id) {
          logger.info('auth', 'User has couple ID but no compatibility results - remaining individual until partner joins', {
            coupleId: coupleData.couple_id,
            userLabel: coupleData.label
          });

          // Store couple context for when partner joins
          try {
            sessionStorage.setItem('pendingCoupleId', coupleData.couple_id);
            sessionStorage.setItem('pendingCoupleLabel', coupleData.label);
          } catch (e) {
            logger.warn('auth', 'Failed to store couple context');
          }
        }

        // Store the registration context for later use (but user is still individual)
        if (registrationContext === 'couples' || coupleParam || labelParam) {
          logger.info('auth', 'User came from couples registration but remains individual until paired', {
            registrationContext,
            coupleParam,
            labelParam
          });
          // Store this context for when they need to invite or join their partner
          try {
            sessionStorage.setItem('pendingCouplesJourney', 'true');
            if (labelParam) {
              sessionStorage.setItem('pendingCoupleLabel', labelParam);
            }
          } catch (e) {
            logger.warn('auth', 'Failed to store pending couples journey context');
          }
        }

        logger.info('auth', 'User is individual (not yet paired with partner)', {
          journeyType,
          hasPendingCouplesIntent: !!(registrationContext === 'couples' || coupleParam || labelParam)
        });
      }

      const journeyInfo: UserJourneyInfo = {
        journeyType,
        dashboardPath,
        landingSource: storedJourney?.landingSource,
        isTransition,
        completionStatus
      };

      // Store journey preference for persistence
      try {
        localStorage.setItem(`userJourney_${authUser.id}`, JSON.stringify(journeyInfo));
      } catch (e) {
        logger.warn('auth', 'Failed to store journey preference');
      }

      logger.info('auth', 'Journey determination complete', journeyInfo);
      return journeyInfo;
      
    } catch (error) {
      logger.error('auth', 'Failed to determine user journey', { error });
      // Return safe default
      return {
        journeyType: 'individual',
        dashboardPath: '/individual/dashboard',
        isTransition: false,
        completionStatus: {
          profileComplete: false,
          assessmentComplete: false,
          spiritualDataComplete: false
        }
      };
    }
  };

  const updateUserJourney = (journeyType: 'individual' | 'couples' | 'matchmaking') => {
    if (!user) return;
    
    const newJourney: UserJourneyInfo = {
      journeyType,
      dashboardPath: journeyType === 'couples' ? '/dashboard' : '/individual/dashboard',
      isTransition: userJourney?.journeyType !== journeyType,
      completionStatus: userJourney?.completionStatus || {
        profileComplete: false,
        assessmentComplete: false,
        spiritualDataComplete: false
      }
    };

    setUserJourney(newJourney);
    
    // Store updated preference
    try {
      localStorage.setItem(`userJourney_${user.id}`, JSON.stringify(newJourney));
    } catch (e) {
      logger.warn('auth', 'Failed to store updated journey preference');
    }
    
    logger.info('auth', 'User journey updated', { 
      from: userJourney?.journeyType,
      to: journeyType,
      isTransition: newJourney.isTransition
    });
  };

  const value = {
    user,
    loading,
    isCoach: user?.role === 'coach',
    isAdmin: user?.role === 'admin',
    isCouple: user?.role === 'couple_creator' || user?.role === 'couple_invitee',
    userJourney,
    signUp,
    signIn,
    signOut,
    refreshUser,
    determineUserJourney,
    updateUserJourney,
    getUserDisplayName: () => getDisplayName(user, user?.profile)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
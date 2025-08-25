import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { createUserProfile } from '../lib/database';
import { getUserRole, isCoach, isAdmin } from '../lib/config';
import { logger } from '../lib/logger';
import type { UserRole, AuthUser } from '../types/auth';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isCoach: boolean;
  isAdmin: boolean;
  isCouple: boolean;
  signUp: (email: string, password: string, userData: any) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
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
      
      if (session?.user) {
        await loadUserProfile(session.user, session);
      } else {
        logger.info('auth', 'No session/user - setting user to null');
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser: User, session?: any) => {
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

      // Set timeout for database query
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), 5000)
      );

      let profile, error;
      try {
        const result = await Promise.race([profileQuery, timeoutPromise]);
        profile = result.data;
        error = result.error;
      } catch (timeoutError) {
        logger.warn('database', 'Profile query timeout, using fallback', { userId: authUser.id });
        profile = null;
        error = null;
      }

      logger.debug('database', 'Profile query completed', { hasProfile: !!profile, error: error?.message });
      
      if (error) {
        logger.warn('database', 'Profile load error (non-critical)', { error: error.message });
      }

      // Determine user role immediately
      const role = getUserRole(authUser.email || '');
      logger.info('auth', 'User role determined', { role, email: authUser.email });

      // If no profile exists, create one (for existing users)
      if (!profile) {
        logger.info('auth', 'Creating new user profile', { userId: authUser.id, role });
        
        // Set user state IMMEDIATELY - don't wait for database operations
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
        setLoading(false);
        
        // Create profile in background (don't await)
        createProfileInBackground(authUser, session);
        
        return;
      } else {
        logger.info('auth', 'Loaded existing profile', { userId: authUser.id, role: profile.role });
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: profile.role as UserRole,
          profile: profile
        });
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
    const { error } = await supabase.auth.signOut();
    if (error) {
      logger.error('auth', 'Signout failed', { error: error.message });
      throw error;
    }
    logger.info('auth', 'Signout successful');
    setUser(null);
  };

  const refreshUser = async () => {
    logger.debug('auth', 'Refreshing user profile');
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      await loadUserProfile(authUser);
    } else {
      logger.warn('auth', 'No user found during refresh');
    }
  };

  const value = {
    user,
    loading,
    isCoach: user?.role === 'coach',
    isAdmin: user?.role === 'admin',
    isCouple: user?.role === 'couple_creator' || user?.role === 'couple_invitee',
    signUp,
    signIn,
    signOut,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
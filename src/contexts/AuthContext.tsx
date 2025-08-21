import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { createUserProfile } from '../lib/database';
import { getUserRole, isCoach, isAdmin } from '../lib/config';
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
          console.error('Session error:', error);
          setLoading(false);
          return;
        }

        if (session?.user) {
          await loadUserProfile(session.user);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change:', event, session?.user?.email);
      
      if (session?.user) {
        await loadUserProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser: User) => {
    try {
      console.log('Loading user profile for:', authUser.email);
      setLoading(true);
      
      console.log('Step 1: Getting profile from database...');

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
        console.log('Step 2: Database query timed out, proceeding with fallback');
        profile = null;
        error = null;
      }

      console.log('Step 2: Profile query result:', { profile, error });
      
      if (error) {
        console.error('Error loading profile:', error);
        console.log('Step 3: Non-critical error, continuing with user creation...');
      }

      // Determine user role immediately
      const role = getUserRole(authUser.email || '');
      console.log('Step 3: Calculated role:', role);

      // If no profile exists, create one (for existing users)
      if (!profile) {
        console.log('Step 4: No profile found, setting user state immediately and creating profile in background...');
        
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
        
        console.log('Step 5: Setting user state immediately:', immediateUser);
        setUser(immediateUser);
        setLoading(false);
        
        // Create profile in background (don't await)
        createProfileInBackground(authUser, role);
        
        return;
      } else {
        console.log('Step 4: Found existing profile:', profile);
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: profile.role as UserRole,
          profile: profile
        });
      }
      
      console.log('Step FINAL: User state should be set, finishing profile load...');
    } catch (error) {
      console.error('ERROR in loadUserProfile:', error);
      const role = getUserRole(authUser.email || '');
      console.log('FALLBACK: Setting user with basic data due to error, role:', role);
        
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
      console.log('FINAL STEP: Setting loading to false');
      setLoading(false);
    }
  };

  // Background profile creation - doesn't block UI
  const createProfileInBackground = async (authUser: User, role: UserRole) => {
    try {
      console.log('BACKGROUND: Creating profile for:', authUser.email);
      
      // Try direct database insert first
      const { data: directProfile, error: directError } = await supabase
        .from('user_profiles')
        .insert({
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
          }
        })
        .select()
        .single();
        
      if (directError) {
        console.log('BACKGROUND: Direct profile creation failed:', directError);
        // Try edge function as fallback
        try {
          await createUserProfile(authUser, {
            firstName: authUser.user_metadata?.firstName || authUser.user_metadata?.first_name || '',
            lastName: authUser.user_metadata?.lastName || authUser.user_metadata?.last_name || ''
          });
          console.log('BACKGROUND: Edge function profile creation succeeded');
        } catch (edgeError) {
          console.log('BACKGROUND: Edge function also failed:', edgeError);
        }
      } else {
        console.log('BACKGROUND: Direct profile creation succeeded:', directProfile);
      }
    } catch (error) {
      console.log('BACKGROUND: Profile creation completely failed:', error);
      // This is fine - user can still use the app with in-memory profile
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    console.log('Starting signUp for:', email);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });

    if (error) throw error;
    console.log('Auth signup successful:', data.user?.id);

    // Don't create profile here - let auth state change handle it
    console.log('Signup complete, letting auth state change handle profile creation');

    return data;
  };

  const signIn = async (email: string, password: string) => {
    console.log('Starting signIn for:', email);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    console.log('Auth signin successful:', data.user?.id);
    // Ensure user profile is loaded before proceeding
    if (data.user) {
      await loadUserProfile(data.user);
    }

    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      await loadUserProfile(authUser);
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
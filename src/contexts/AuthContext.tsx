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

      // Get user profile from user_profiles table
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        throw error;
      }

      // If no profile exists, create one (for existing users)
      if (!profile) {
        console.log('No profile found, creating one...');
        const role = getUserRole(authUser.email || '');
        const newProfile = await createUserProfile(authUser, {
          firstName: authUser.user_metadata?.firstName || '',
          lastName: authUser.user_metadata?.lastName || ''
        });
        
        console.log('Created new profile:', newProfile);
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          profile: newProfile
        });
      } else {
        console.log('Found existing profile:', profile);
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: profile.role as UserRole,
          profile: profile
        });
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
      // Set user anyway if we have auth data
      const role = getUserRole(authUser.email || '');
      setUser({
        id: authUser.id,
        email: authUser.email || '',
        role: role,
        profile: {
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          first_name: authUser.user_metadata?.firstName || '',
          last_name: authUser.user_metadata?.lastName || '',
          tier: isCoach(authUser.email || '') || isAdmin(authUser.email || '') ? 'professional' : 'free',
          tier_limits: {
            ai_tools: isCoach(authUser.email || '') || isAdmin(authUser.email || ''),
            campaigns: isCoach(authUser.email || '') || isAdmin(authUser.email || ''),
            max_webinars: isCoach(authUser.email || '') || isAdmin(authUser.email || '') ? 10 : 1,
            max_customers: isCoach(authUser.email || '') || isAdmin(authUser.email || '') ? 1000 : 10
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      });
    } finally {
      setLoading(false);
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

    // Create user profile
    if (data.user) {
      console.log('Creating user profile...');
      await createUserProfile(data.user, userData);
    }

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
    
    // Let the auth state listener handle profile loading
    // Don't await here to avoid blocking the UI
    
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
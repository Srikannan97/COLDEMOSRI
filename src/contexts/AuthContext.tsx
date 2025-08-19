import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { createUserProfile } from '../lib/database';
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

const ADMIN_EMAIL = 'support@poojabharat.com';
const COACH_EMAILS = ['poojaset@gmail.com', 'bharat.consultant@gmail.com'];

const getUserRole = (email: string): UserRole => {
  if (email === ADMIN_EMAIL) return 'admin';
  if (COACH_EMAILS.includes(email)) return 'coach';
  return 'couple_creator'; // Default, will be updated when joining
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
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
      // Get user profile from user_profiles table
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // If no profile exists, create one (for existing users)
      if (!profile) {
        const role = getUserRole(authUser.email || '');
        const newProfile = await createUserProfile(authUser.id, authUser.email || '', {
          firstName: authUser.user_metadata?.firstName || '',
          lastName: authUser.user_metadata?.lastName || ''
        });
        
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          profile: newProfile
        });
      } else {
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: profile.role as UserRole,
          profile: profile
        });
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    // Validate email for coaches
    if (COACH_EMAILS.includes(email) || email === ADMIN_EMAIL) {
      // Coaches can register
    } else {
      // Regular couple registration - no validation needed
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });

    if (error) throw error;

    // Create user profile
    if (data.user) {
      await createUserProfile(data.user.id, email, userData);
    }

    return data;
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    
    // After successful login, redirect based on role
    if (data.user) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();
      
      // Set redirect path in sessionStorage for post-login navigation
      if (profile?.role === 'coach' || profile?.role === 'admin') {
        sessionStorage.setItem('post_login_redirect', '/coach/dashboard');
      } else {
        sessionStorage.setItem('post_login_redirect', '/dashboard');
      }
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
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
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle(); // Use maybeSingle to avoid 406 error

      console.log('Step 2: Profile query result:', { profile, error });
      
      if (error) {
        console.error('Error loading profile:', error);
        console.log('Step 3: Non-critical error, continuing with user creation...');
      }

      // If no profile exists, create one (for existing users)
      if (!profile) {
        console.log('No profile found, creating one...');
        console.log('Step 4: Creating new profile with role calculation...');
        const role = getUserRole(authUser.email || '');
        console.log('Step 5: Calculated role:', role);
        
        try {
          // For coaches, don't create couple - just create profile
          if (role === 'coach' || role === 'admin') {
            console.log('Step 6: Creating coach/admin profile directly...');
            const { data: directProfile, error: directError } = await supabase
              .from('user_profiles')
              .insert({
                id: authUser.id,
                email: authUser.email || '',
                role: role,
                first_name: authUser.user_metadata?.firstName || '',
                last_name: authUser.user_metadata?.lastName || '',
                tier: 'professional',
                tier_limits: {
                  ai_tools: true,
                  campaigns: true,
                  max_webinars: 10,
                  max_customers: 1000
                }
              })
              .select()
              .single();
              
            if (directError) {
              console.error('Direct profile creation error:', directError);
              throw directError;
            }
            
            console.log('Step 7: Coach profile created directly:', directProfile);
            setUser({
              id: authUser.id,
              email: authUser.email || '',
              role: role,
              profile: directProfile
            });
          } else {
            // For couples, use the edge function
            console.log('Step 6: Creating couple profile via edge function...');
            const newProfile = await createUserProfile(authUser, {
              firstName: authUser.user_metadata?.firstName || '',
              lastName: authUser.user_metadata?.lastName || ''
            });
            console.log('Step 7: Created new profile via edge function:', newProfile);
            
            setUser({
              id: authUser.id,
              email: authUser.email || '',
              role: role,
              profile: newProfile.profile || newProfile
            });
          }
        } catch (profileError) {
          console.error('Step 6-7 ERROR: Profile creation failed:', profileError);
          // Fallback: Set user without server profile
          console.log('Step 8: Using fallback profile creation...');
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
        }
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
      console.error('CRITICAL ERROR in loadUserProfile:', error);
      // Always set user state even if profile operations fail
      const role = getUserRole(authUser.email || '');
      console.log('FALLBACK: Setting user with basic data, role:', role);
        
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          role: role,
          profile: {
            id: authUser.id,
            email: authUser.email || '',
            role: role,
            firstName: authUser.user_metadata?.firstName || '',
            lastName: authUser.user_metadata?.lastName || ''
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
      console.log('FINAL STEP: Setting loading to false');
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
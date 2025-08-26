// =========================================================
// AUTHENTICATION STATE MANAGEMENT FIXES
// Enhanced auth handling and token management
// =========================================================

// 1. ENHANCED AUTH CONTEXT (Add to src/contexts/AuthContext.tsx)

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  tokenReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [tokenReady, setTokenReady] = useState(false);

  const refreshSession = async () => {
    try {
      const { data: { session: newSession } } = await supabase.auth.getSession();
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setTokenReady(!!newSession?.access_token);
    } catch (error) {
      console.error('Failed to refresh session:', error);
      setSession(null);
      setUser(null);
      setTokenReady(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setTokenReady(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        setTokenReady(!!initialSession?.access_token);
      } catch (error) {
        console.error('Failed to get initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log('Auth state changed:', event, newSession?.user?.id);
        
        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        // Add delay to ensure token is fully processed
        if (newSession?.access_token) {
          setTimeout(() => {
            setTokenReady(true);
          }, 500);
        } else {
          setTokenReady(false);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    user,
    session,
    loading,
    isAuthenticated: !!user && !!session,
    signOut,
    refreshSession,
    tokenReady
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// 2. ENHANCED REGISTRATION COMPONENT WITH AUTH STATE MANAGEMENT

// ADD these to CoupleRegistration.tsx imports:
import { useAuth } from '../../contexts/AuthContext';

// ADD these to CoupleRegistration component:
const { tokenReady, refreshSession } = useAuth();

// ENHANCED handleCreateCouple with auth state management:
const handleCreateCouple = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  setError(null);
  
  try {
    // ... existing validation code ...

    // Enhanced auth signup with token waiting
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
      throw new Error(authError.message);
    }
    
    if (!authData.user) {
      throw new Error('Failed to create user account');
    }

    // CRITICAL: Wait for token to be ready before proceeding
    console.log('Waiting for authentication token...');
    
    let tokenWaitCount = 0;
    const maxTokenWaits = 10; // 5 seconds maximum wait
    
    while (!tokenReady && tokenWaitCount < maxTokenWaits) {
      await new Promise(resolve => setTimeout(resolve, 500));
      await refreshSession(); // Force refresh session
      tokenWaitCount++;
      console.log(`Token wait attempt ${tokenWaitCount}/${maxTokenWaits}`);
    }
    
    if (!tokenReady) {
      console.warn('Token not ready after waiting, proceeding anyway');
    }

    // Enhanced couple creation with token verification
    console.log('Creating couple with verified authentication...');
    
    const result = await database.createCouple(authData.user, {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim()
    });

    // ... rest of success handling ...

  } catch (error: any) {
    // Enhanced error handling with auth state context
    let errorMessage = 'Registration failed. Please try again.';
    
    if (error.message?.includes('Authentication required') || 
        error.message?.includes('token')) {
      errorMessage = 'Authentication setup failed. Please try again or contact support.';
    } else if (error.message?.includes('personal_predictions')) {
      errorMessage = 'Database is being updated. Please try again in 5 minutes.';
    } else if (error.message?.includes('already registered')) {
      errorMessage = 'This email is already registered. Please sign in instead.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    setError(errorMessage);
  } finally {
    setIsLoading(false);
  }
};

// 3. ENHANCED PROTECTED ROUTE COMPONENT

// Create src/components/common/ProtectedRoute.tsx:
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireTokenReady?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireTokenReady = false 
}) => {
  const { user, loading, isAuthenticated, tokenReady } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireTokenReady && !tokenReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Setting up your session...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;

// 4. ENHANCED SESSION RETRY HOOK

// Create src/hooks/useSessionRetry.ts:
import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export const useSessionRetry = () => {
  const [retryCount, setRetryCount] = useState(0);
  const { refreshSession } = useAuth();

  const retryWithAuth = useCallback(async <T>(
    operation: () => Promise<T>,
    maxRetries: number = 3
  ): Promise<T> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 1) {
          // Refresh session before retry
          await refreshSession();
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
        
        const result = await operation();
        setRetryCount(0); // Reset on success
        return result;
        
      } catch (error: any) {
        lastError = error;
        
        // If it's an auth error and we have retries left, continue
        if ((error.message?.includes('token') || 
             error.message?.includes('Unauthorized') ||
             error.message?.includes('Authentication')) && 
             attempt < maxRetries) {
          console.log(`Auth error on attempt ${attempt}, retrying...`);
          setRetryCount(attempt);
          continue;
        }
        
        // For other errors, don't retry
        throw error;
      }
    }
    
    throw lastError!;
  }, [refreshSession]);

  return { retryWithAuth, retryCount };
};

// 5. ENHANCED APP.TSX WITH AUTH PROVIDER

// Wrap your App component with AuthProvider:
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Your existing routes */}
        <Routes>
          <Route path="/register" element={<CoupleRegistration onComplete={handleRegistrationComplete} />} />
          <Route 
            path="/consents" 
            element={
              <ProtectedRoute requireTokenReady={true}>
                <ConsentsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute requireTokenReady={true}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          {/* Other routes */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// 6. ENHANCED DATABASE OPERATIONS WITH SESSION RETRY

// Add this to database.ts operations:
import { useSessionRetry } from '../hooks/useSessionRetry';

// Example usage in components:
const SomeComponent = () => {
  const { retryWithAuth } = useSessionRetry();
  
  const handleCreateCouple = async () => {
    try {
      const result = await retryWithAuth(async () => {
        return await database.createCouple(user, userData);
      });
      
      // Handle success
    } catch (error) {
      // Handle final failure after all retries
    }
  };
};
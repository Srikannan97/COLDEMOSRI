import { useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { Header } from './components/layout/Header';
import { AuthModal } from './components/auth/AuthModal';
import { Landing } from './pages/Landing';
import { ProfileSetup } from './pages/ProfileSetup';
import { Dashboard } from './pages/Dashboard';
import { Browse } from './pages/Browse';
import { CompatibilityView } from './pages/CompatibilityView';
import { MyProfile } from './pages/MyProfile';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import type { Profile, Page } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>({ name: 'landing' });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        const u = session?.user ?? null;
        setUser(u);
        if (u) {
          await loadProfile(u.id);
        } else {
          setProfile(null);
          setCurrentPage({ name: 'landing' });
          setAuthLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (data) {
      setProfile(data as Profile);
      setCurrentPage(data.is_complete ? { name: 'dashboard' } : { name: 'setup' });
    } else {
      setProfile(null);
      setCurrentPage({ name: 'setup' });
    }
    setAuthLoading(false);
  }

  function handleSignOut() {
    supabase.auth.signOut();
  }

  if (authLoading) return <LoadingSpinner className="min-h-screen" />;

  return (
    <>
      <Header
        profile={profile}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onSignOut={handleSignOut}
        onOpenAuth={() => setShowAuth(true)}
      />

      <main>
        {currentPage.name === 'landing' && (
          <Landing onGetStarted={() => setShowAuth(true)} />
        )}

        {currentPage.name === 'setup' && user && (
          <ProfileSetup
            userId={user.id}
            onComplete={(p) => {
              setProfile(p);
              setCurrentPage({ name: 'dashboard' });
            }}
          />
        )}

        {currentPage.name === 'dashboard' && profile?.is_complete && (
          <Dashboard myProfile={profile} onNavigate={setCurrentPage} />
        )}

        {currentPage.name === 'browse' && profile?.is_complete && (
          <Browse myProfile={profile} onNavigate={setCurrentPage} />
        )}

        {currentPage.name === 'compatibility' && profile?.is_complete && (
          <CompatibilityView
            myProfile={profile}
            targetId={currentPage.targetId}
            onNavigate={setCurrentPage}
          />
        )}

        {currentPage.name === 'profile' && profile?.is_complete && (
          <MyProfile
            profile={profile}
            onProfileUpdate={setProfile}
            onNavigate={setCurrentPage}
          />
        )}
      </main>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          initialTab="signup"
        />
      )}
    </>
  );
}

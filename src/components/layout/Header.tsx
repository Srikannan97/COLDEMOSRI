import { Heart, Compass, LayoutDashboard, LogOut } from 'lucide-react';
import type { Page, Profile } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';

interface HeaderProps {
  profile: Profile | null;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onSignOut: () => void;
  onOpenAuth: () => void;
}

export function Header({ profile, currentPage, onNavigate, onSignOut, onOpenAuth }: HeaderProps) {
  const isLanding = currentPage.name === 'landing';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isLanding
          ? 'bg-white/80 backdrop-blur-md border-b border-cream-200'
          : 'bg-white border-b border-cream-200'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate(profile?.is_complete ? { name: 'dashboard' } : { name: 'landing' })}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-display font-semibold text-gray-900 text-lg">Heart Connect</span>
        </button>

        {profile?.is_complete ? (
          <nav className="flex items-center gap-1">
            <NavButton
              active={currentPage.name === 'dashboard'}
              onClick={() => onNavigate({ name: 'dashboard' })}
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Dashboard"
            />
            <NavButton
              active={currentPage.name === 'browse'}
              onClick={() => onNavigate({ name: 'browse' })}
              icon={<Compass className="w-4 h-4" />}
              label="Discover"
            />
            <button
              onClick={() => onNavigate({ name: 'profile' })}
              className="ml-2 hover:opacity-80 transition-opacity"
            >
              <Avatar name={profile.display_name} seed={profile.avatar_seed} size="sm" />
            </button>
            <button
              onClick={onSignOut}
              className="ml-1 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-cream-100 transition-all"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
        ) : (
          <Button variant="primary" size="sm" onClick={onOpenAuth}>
            Get Started
          </Button>
        )}
      </div>
    </header>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
        active
          ? 'bg-primary-50 text-primary-700'
          : 'text-gray-600 hover:text-gray-900 hover:bg-cream-100'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

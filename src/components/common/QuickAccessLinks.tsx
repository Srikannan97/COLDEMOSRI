import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TestTube, MessageCircle, HelpCircle, Settings, BarChart3 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface QuickAccessLinksProps {
  variant?: 'horizontal' | 'vertical' | 'dropdown';
  showLabels?: boolean;
  className?: string;
}

interface AccessLink {
  key: string;
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  description: string;
  roles?: string[];
  color: string;
}

const accessLinks: AccessLink[] = [
  {
    key: 'test',
    label: 'Testing Center',
    path: '/test',
    icon: TestTube,
    description: 'Manual testing and quality assurance',
    roles: ['admin', 'tester', 'developer', 'support'],
    color: 'bg-purple-100 text-purple-600 hover:bg-purple-200'
  },
  {
    key: 'support',
    label: 'Support Tickets',
    path: '/issue',
    icon: MessageCircle,
    description: 'Report issues and get help',
    color: 'bg-blue-100 text-blue-600 hover:bg-blue-200'
  },
  {
    key: 'help',
    label: 'Help Center',
    path: '/test?tab=help',
    icon: HelpCircle,
    description: 'Documentation and guides',
    color: 'bg-green-100 text-green-600 hover:bg-green-200'
  }
];

export const QuickAccessLinks: React.FC<QuickAccessLinksProps> = ({
  variant = 'horizontal',
  showLabels = true,
  className = ''
}) => {
  const { user } = useAuth();
  const location = useLocation();

  // Mock user role check - replace with actual role checking logic
  const getUserRoles = (): string[] => {
    // This would typically come from user metadata or a roles table
    if (user?.email?.includes('admin')) return ['admin', 'tester', 'developer', 'support'];
    if (user?.email?.includes('tester')) return ['tester'];
    if (user?.email?.includes('dev')) return ['developer', 'tester'];
    if (user?.email?.includes('support')) return ['support'];
    return ['user']; // Default user role
  };

  const userRoles = getUserRoles();

  const hasAccess = (linkRoles?: string[]): boolean => {
    if (!linkRoles) return true; // No role restriction
    return linkRoles.some(role => userRoles.includes(role));
  };

  const filteredLinks = accessLinks.filter(link => hasAccess(link.roles));

  if (filteredLinks.length === 0) {
    return null; // Don't render if user has no access to any links
  }

  const isCurrentPath = (path: string): boolean => {
    const basePath = path.split('?')[0]; // Remove query params for comparison
    return location.pathname === basePath;
  };

  const getLayoutClasses = () => {
    switch (variant) {
      case 'vertical':
        return 'flex flex-col space-y-2';
      case 'dropdown':
        return 'flex flex-col space-y-1 min-w-48';
      case 'horizontal':
      default:
        return 'flex flex-wrap gap-3';
    }
  };

  const getLinkClasses = (link: AccessLink) => {
    const baseClasses = 'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200';
    const activeClasses = isCurrentPath(link.path) ? 'ring-2 ring-offset-2 ring-purple-500' : '';
    
    if (variant === 'dropdown') {
      return `${baseClasses} ${link.color} w-full text-left ${activeClasses}`;
    }
    
    return `${baseClasses} ${link.color} ${activeClasses}`;
  };

  return (
    <div className={`quick-access-links ${getLayoutClasses()} ${className}`}>
      {filteredLinks.map((link) => {
        const Icon = link.icon;
        
        return (
          <Link
            key={link.key}
            to={link.path}
            className={getLinkClasses(link)}
            title={link.description}
          >
            <Icon size={variant === 'dropdown' ? 16 : 18} />
            {showLabels && (
              <span className={variant === 'dropdown' ? 'text-sm' : ''}>
                {link.label}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
};

// Floating Action Button for Quick Access
export const QuickAccessFAB: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Main FAB Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center ${
          isOpen ? 'rotate-45' : 'rotate-0'
        }`}
        aria-label="Quick access menu"
      >
        {isOpen ? (
          <span className="text-xl">×</span>
        ) : (
          <Settings size={20} />
        )}
      </button>

      {/* Quick Access Menu */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 mb-2">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 py-2 px-1 min-w-48">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100 mb-2">
              Quick Access
            </div>
            <QuickAccessLinks 
              variant="dropdown" 
              showLabels={true}
              className="px-2"
            />
          </div>
        </div>
      )}

      {/* Overlay to close menu */}
      {isOpen && (
        <div 
          className="fixed inset-0 -z-10" 
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

// Header Quick Access (for dashboards)
export const HeaderQuickAccess: React.FC = () => {
  return (
    <div className="flex items-center gap-4">
      <div className="text-sm text-gray-600 hidden md:block">Quick Access:</div>
      <QuickAccessLinks variant="horizontal" showLabels={false} />
    </div>
  );
};

// Sidebar Quick Access (for navigation menus)
export const SidebarQuickAccess: React.FC = () => {
  return (
    <div className="border-t border-gray-200 pt-4 mt-4">
      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
        Testing & Support
      </div>
      <QuickAccessLinks variant="vertical" showLabels={true} />
    </div>
  );
};

export default QuickAccessLinks;
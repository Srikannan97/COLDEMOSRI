import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  User,
  BarChart3,
  Star,
  Hand,
  Target,
  QrCode,
  Image as Gallery,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowRight,
  Home,
  ChevronRight,
  Crystal
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  description?: string;
  badge?: string;
  children?: NavigationItem[];
}

interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ComponentType<any>;
}

interface EnhancedNavigationProps {
  title?: string;
  showBreadcrumbs?: boolean;
  customBreadcrumbs?: BreadcrumbItem[];
  className?: string;
}

const EnhancedNavigation: React.FC<EnhancedNavigationProps> = ({
  title,
  showBreadcrumbs = true,
  customBreadcrumbs,
  className = ''
}) => {
  const { user, signOut, getUserDisplayName } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: Home,
      description: 'Your main hub'
    },
    {
      id: 'analysis-hub',
      label: 'Analysis Hub',
      path: '/analysis-hub',
      icon: BarChart3,
      description: 'Complete your profile',
      badge: 'New',
      children: [
        {
          id: 'personality',
          label: 'Personality Assessment',
          path: '/dashboard/personality-assessment',
          icon: User,
          description: 'Core personality traits'
        },
        {
          id: 'astro',
          label: 'Astro Analysis',
          path: '/astro-analysis',
          icon: Star,
          description: 'Cosmic influences'
        },
        {
          id: 'palmistry',
          label: 'Palmistry Reading',
          path: '/palmistry-analysis',
          icon: Hand,
          description: 'Hand line insights'
        }
      ]
    },
    {
      id: 'compatibility',
      label: 'Compatibility',
      path: '/compatibility',
      icon: Target,
      description: 'Find your matches',
      children: [
        {
          id: 'pair-codes',
          label: 'Pair Code Centre',
          path: '/pair-codes',
          icon: QrCode,
          description: 'Generate connection codes'
        },
        {
          id: 'gallery',
          label: 'Compatibility Gallery',
          path: '/compatibility-gallery',
          icon: Gallery,
          description: 'Browse anonymous results'
        }
      ]
    },
    {
      id: 'insights',
      label: 'Future Insights',
      path: '/insights',
      icon: Crystal,
      description: 'AI-powered predictions'
    },
    {
      id: 'profile',
      label: 'Profile Settings',
      path: '/profile',
      icon: Settings,
      description: 'Manage your account'
    }
  ];

  // Generate breadcrumbs from current path
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    if (customBreadcrumbs) {
      return customBreadcrumbs;
    }

    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Home', path: '/', icon: Home }
    ];

    // Map path segments to user-friendly labels
    const pathLabels: { [key: string]: { label: string; icon?: React.ComponentType<any> } } = {
      'dashboard': { label: 'Dashboard', icon: Home },
      'analysis-hub': { label: 'Analysis Hub', icon: BarChart3 },
      'personality-assessment': { label: 'Personality Assessment', icon: User },
      'personality-results': { label: 'Results', icon: BarChart3 },
      'astro-analysis': { label: 'Astro Analysis', icon: Star },
      'palmistry-analysis': { label: 'Palmistry Reading', icon: Hand },
      'profile': { label: 'Profile', icon: Settings }
    };

    let currentPath = '';
    for (const segment of pathSegments) {
      currentPath += `/${segment}`;
      const pathInfo = pathLabels[segment];
      if (pathInfo) {
        breadcrumbs.push({
          label: pathInfo.label,
          path: currentPath,
          icon: pathInfo.icon
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = showBreadcrumbs ? generateBreadcrumbs() : [];

  const isActivePath = (path: string): boolean => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className={`bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Heart className="h-8 w-8 text-pink-600" />
                <span className="text-xl font-bold text-gray-900 dark:text-white">HeartConnect</span>
              </div>
              {title && (
                <>
                  <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
                  <span className="text-lg font-medium text-gray-700 dark:text-gray-300">{title}</span>
                </>
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = isActivePath(item.path);
              
              return (
                <div key={item.id} className="relative group">
                  <button
                    onClick={() => navigate(item.path)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <IconComponent className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="px-2 py-0.5 bg-pink-500 text-white text-xs rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                  
                  {/* Dropdown for children */}
                  {item.children && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="p-2">
                        <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide px-3 py-2">
                          {item.label}
                        </div>
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <button
                              key={child.id}
                              onClick={() => navigate(child.path)}
                              className="w-full flex items-start space-x-3 px-3 py-2 rounded-md text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                            >
                              <ChildIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                              <div>
                                <div className="font-medium">{child.label}</div>
                                {child.description && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {child.description}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {getUserDisplayName()}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:block text-sm">Logout</span>
            </button>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Breadcrumbs */}
        {showBreadcrumbs && breadcrumbs.length > 1 && (
          <div className="py-2 border-t border-gray-100 dark:border-gray-700">
            <nav className="flex items-center space-x-2 text-sm">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                const IconComponent = crumb.icon;
                
                return (
                  <React.Fragment key={index}>
                    {index > 0 && (
                      <ChevronRight className="h-3 w-3 text-gray-400" />
                    )}
                    {crumb.path && !isLast ? (
                      <button
                        onClick={() => navigate(crumb.path!)}
                        className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                      >
                        {IconComponent && <IconComponent className="h-3 w-3" />}
                        <span>{crumb.label}</span>
                      </button>
                    ) : (
                      <span className={`flex items-center space-x-1 ${
                        isLast 
                          ? 'text-gray-900 dark:text-white font-medium' 
                          : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {IconComponent && <IconComponent className="h-3 w-3" />}
                        <span>{crumb.label}</span>
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="px-4 py-4 space-y-2">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = isActivePath(item.path);
              
              return (
                <div key={item.id}>
                  <button
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left ${
                      isActive
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <IconComponent className="h-5 w-5" />
                    <div className="flex-1">
                      <div className="font-medium">{item.label}</div>
                      {item.description && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {item.description}
                        </div>
                      )}
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 bg-pink-500 text-white text-xs rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                  
                  {/* Mobile submenu */}
                  {item.children && (
                    <div className="ml-8 mt-2 space-y-1">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        return (
                          <button
                            key={child.id}
                            onClick={() => {
                              navigate(child.path);
                              setIsMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
                          >
                            <ChildIcon className="h-4 w-4" />
                            <span>{child.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};

export default EnhancedNavigation;
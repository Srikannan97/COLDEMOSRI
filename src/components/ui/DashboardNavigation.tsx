import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useSearch } from '../../hooks/ui/useSearch';
import { useKeyboard } from '../../hooks/ui/useKeyboard';
import { InteractiveTooltip } from './InteractiveTooltip';

// Navigation item interface
interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  path?: string;
  badge?: string | number;
  children?: NavigationItem[];
  disabled?: boolean;
  external?: boolean;
  onClick?: () => void;
}

// Breadcrumb item
interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: string;
}

// Quick action
interface QuickAction {
  id: string;
  label: string;
  icon: string;
  shortcut?: string;
  onClick: () => void;
  color?: string;
}

interface DashboardNavigationProps {
  title?: string;
  subtitle?: string;
  navigationItems?: NavigationItem[];
  breadcrumbs?: BreadcrumbItem[];
  quickActions?: QuickAction[];
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string, results: any[]) => void;
  showThemeToggle?: boolean;
  showNotifications?: boolean;
  notificationCount?: number;
  onNotificationClick?: () => void;
  className?: string;
  compact?: boolean;
}

// Search result item
interface SearchResult {
  id: string;
  title: string;
  description?: string;
  path?: string;
  icon?: string;
  category?: string;
  score?: number;
}

// Navigation menu component
const NavigationMenu: React.FC<{
  items: NavigationItem[];
  onItemClick: (item: NavigationItem) => void;
}> = ({ items, onItemClick }) => {
  const { theme } = useTheme();
  const location = useLocation();
  
  const isActiveItem = useCallback((item: NavigationItem): boolean => {
    if (!item.path) return false;
    return location.pathname === item.path || location.pathname.startsWith(item.path + '/');
  }, [location.pathname]);
  
  return (
    <div className={`navigation-menu ${theme}`}>
      {items.map((item) => (
        <div key={item.id} className="nav-item-container">
          <motion.div
            className={`nav-item ${isActiveItem(item) ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
            whileHover={{ scale: item.disabled ? 1 : 1.02 }}
            whileTap={{ scale: item.disabled ? 1 : 0.98 }}
            onClick={() => !item.disabled && onItemClick(item)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.badge && (
              <span className="nav-badge">{item.badge}</span>
            )}
            {item.children && (
              <span className="nav-arrow">▼</span>
            )}
          </motion.div>
          
          {item.children && isActiveItem(item) && (
            <motion.div
              className="nav-submenu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {item.children.map((child) => (
                <div
                  key={child.id}
                  className={`nav-subitem ${isActiveItem(child) ? 'active' : ''}`}
                  onClick={() => onItemClick(child)}
                >
                  <span className="nav-icon">{child.icon}</span>
                  <span className="nav-label">{child.label}</span>
                  {child.badge && (
                    <span className="nav-badge">{child.badge}</span>
                  )}
                </div>
              ))}
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
};

// Search component
const SearchComponent: React.FC<{
  placeholder: string;
  onSearch: (query: string, results: SearchResult[]) => void;
}> = ({ placeholder, onSearch }) => {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  
  // Mock search data - in real app, this would come from API
  const searchData = useMemo(() => [
    { id: '1', title: 'Relationship Health', description: 'View your relationship health metrics', path: '/health', icon: '❤️', category: 'Dashboard' },
    { id: '2', title: 'Communication Score', description: 'Track communication improvements', path: '/communication', icon: '💬', category: 'Analytics' },
    { id: '3', title: 'Goals & Milestones', description: 'Manage relationship goals', path: '/goals', icon: '🎯', category: 'Planning' },
    { id: '4', title: 'Coaching Sessions', description: 'Schedule and manage coaching', path: '/coaching', icon: '👥', category: 'Support' },
    { id: '5', title: 'Profile Settings', description: 'Update your profile information', path: '/profile', icon: '⚙️', category: 'Settings' }
  ], []);
  
  const { results: searchResults, search } = useSearch({
    data: searchData,
    searchFields: ['title', 'description', 'category'],
    threshold: 0.3
  });
  
  // Handle search input
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    
    if (newQuery.trim()) {
      const results = search(newQuery);
      setResults(results);
      setShowResults(true);
      setSelectedIndex(-1);
      onSearch(newQuery, results);
    } else {
      setResults([]);
      setShowResults(false);
    }
  }, [search, onSearch]);
  
  // Keyboard navigation
  useKeyboard({
    onArrowUp: () => {
      if (showResults && results.length > 0) {
        setSelectedIndex(prev => prev <= 0 ? results.length - 1 : prev - 1);
      }
    },
    onArrowDown: () => {
      if (showResults && results.length > 0) {
        setSelectedIndex(prev => prev >= results.length - 1 ? 0 : prev + 1);
      }
    },
    onEnter: () => {
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        const selectedResult = results[selectedIndex];
        if (selectedResult.path) {
          // Navigate to result
          setShowResults(false);
          setQuery('');
        }
      }
    },
    onEscape: () => {
      setShowResults(false);
      setSelectedIndex(-1);
    }
  });
  
  // Focus search with keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Click outside to close results
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  return (
    <div className={`search-container ${theme}`} ref={resultsRef}>
      <div className="search-input-container">
        <span className="search-icon">🔍</span>
        <input
          ref={searchRef}
          type="text"
          value={query}
          onChange={handleSearchChange}
          placeholder={placeholder}
          className="search-input"
        />
        <span className="search-shortcut">⌘K</span>
      </div>
      
      <AnimatePresence>
        {showResults && results.length > 0 && (
          <motion.div
            className="search-results"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {results.map((result, index) => (
              <motion.div
                key={result.id}
                className={`search-result-item ${selectedIndex === index ? 'selected' : ''}`}
                whileHover={{ backgroundColor: 'rgba(0,0,0,0.05)' }}
                onClick={() => {
                  // Navigate to result
                  setShowResults(false);
                  setQuery('');
                }}
              >
                <span className="result-icon">{result.icon}</span>
                <div className="result-content">
                  <h4 className="result-title">{result.title}</h4>
                  {result.description && (
                    <p className="result-description">{result.description}</p>
                  )}
                  {result.category && (
                    <span className="result-category">{result.category}</span>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Breadcrumb component
const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  
  return (
    <nav className={`breadcrumbs ${theme}`} aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        {items.map((item, index) => (
          <li key={index} className="breadcrumb-item">
            {index > 0 && <span className="breadcrumb-separator">›</span>}
            {item.path ? (
              <button
                className="breadcrumb-link"
                onClick={() => navigate(item.path!)}
              >
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            ) : (
              <span className="breadcrumb-current">
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

// Quick actions component
const QuickActions: React.FC<{ actions: QuickAction[] }> = ({ actions }) => {
  const { theme } = useTheme();
  
  return (
    <div className={`quick-actions ${theme}`}>
      {actions.map((action) => (
        <InteractiveTooltip
          key={action.id}
          content={`${action.label}${action.shortcut ? ` (${action.shortcut})` : ''}`}
          placement="bottom"
        >
          <motion.button
            className="quick-action-btn"
            style={{ backgroundColor: action.color }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={action.onClick}
          >
            <span className="action-icon">{action.icon}</span>
          </motion.button>
        </InteractiveTooltip>
      ))}
    </div>
  );
};

// Main dashboard navigation component
export const DashboardNavigation: React.FC<DashboardNavigationProps> = ({
  title,
  subtitle,
  navigationItems = [],
  breadcrumbs = [],
  quickActions = [],
  showSearch = true,
  searchPlaceholder = 'Search dashboard...',
  onSearch,
  showThemeToggle = true,
  showNotifications = true,
  notificationCount = 0,
  onNotificationClick,
  className = '',
  compact = false
}) => {
  const { effectiveTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Handle navigation item clicks
  const handleNavigationItemClick = useCallback((item: NavigationItem) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      if (item.external) {
        window.open(item.path, '_blank');
      } else {
        navigate(item.path);
      }
    }
    setShowMobileMenu(false);
  }, [navigate]);
  
  // Handle search
  const handleSearch = useCallback((query: string, results: SearchResult[]) => {
    onSearch?.(query, results);
  }, [onSearch]);
  
  return (
    <nav className={`dashboard-navigation ${effectiveTheme} ${compact ? 'compact' : ''} ${className}`}>
      <div className="nav-container">
        {/* Header section */}
        <div className="nav-header">
          {/* Mobile menu button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            aria-label="Toggle mobile menu"
          >
            <span className={`hamburger ${showMobileMenu ? 'active' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
          
          {/* Title section */}
          <div className="nav-title-section">
            {(title || subtitle) && (
              <div className="page-header">
                {title && <h1 className="page-title">{title}</h1>}
                {subtitle && <p className="page-subtitle">{subtitle}</p>}
              </div>
            )}
            
            {breadcrumbs.length > 0 && (
              <Breadcrumbs items={breadcrumbs} />
            )}
          </div>
          
          {/* Actions section */}
          <div className="nav-actions">
            {showSearch && (
              <SearchComponent
                placeholder={searchPlaceholder}
                onSearch={handleSearch}
              />
            )}
            
            {quickActions.length > 0 && (
              <QuickActions actions={quickActions} />
            )}
            
            {showNotifications && (
              <InteractiveTooltip content="Notifications">
                <button
                  className="notification-btn"
                  onClick={onNotificationClick}
                  aria-label={`Notifications${notificationCount > 0 ? ` (${notificationCount})` : ''}`}
                >
                  <span className="notification-icon">🔔</span>
                  {notificationCount > 0 && (
                    <span className="notification-badge">{notificationCount}</span>
                  )}
                </button>
              </InteractiveTooltip>
            )}
            
            {showThemeToggle && (
              <InteractiveTooltip content="Toggle theme">
                <button
                  className="theme-toggle-btn"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                >
                  <span className="theme-icon">
                    {theme === 'dark' ? '☀️' : '🌙'}
                  </span>
                </button>
              </InteractiveTooltip>
            )}
          </div>
        </div>
        
        {/* Main navigation */}
        {navigationItems.length > 0 && (
          <div className={`nav-main ${showMobileMenu ? 'mobile-open' : ''}`}>
            <NavigationMenu
              items={navigationItems}
              onItemClick={handleNavigationItemClick}
            />
          </div>
        )}
      </div>
      
      {/* Mobile menu overlay */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            className="mobile-menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowMobileMenu(false)}
          />
        )}
      </AnimatePresence>
    </nav>
  );
};

export default DashboardNavigation;
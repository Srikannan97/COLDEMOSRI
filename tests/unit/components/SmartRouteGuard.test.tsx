import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock AuthContext
const mockUser = {
  id: 'test-user-id',
  role: 'couple_creator',
  email: 'test@example.com'
};

const mockUserJourney = {
  journeyType: 'individual',
  completionStatus: {
    assessmentComplete: false,
    profileComplete: true
  }
};

const mockDetermineUserJourney = jest.fn();

jest.mock('../../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn(() => ({
    user: mockUser,
    loading: false,
    userJourney: mockUserJourney,
    determineUserJourney: mockDetermineUserJourney
  }))
}));

// Mock React Router hooks
const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: jest.fn(() => ({
    pathname: '/individual/dashboard',
    search: ''
  })),
  Navigate: jest.fn(() => null)
}));

// Mock logger
jest.mock('../../../src/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));

// Mock JourneyTransitionManager
jest.mock('../../../src/components/journey/JourneyTransitionManager', () => {
  return function MockJourneyTransitionManager({ onClose }: { onClose: () => void }) {
    return (
      <div data-testid="journey-transition-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    );
  };
});

import SmartRouteGuard from '../../../src/components/routing/SmartRouteGuard';

describe('SmartRouteGuard Component', () => {
  // Store original sessionStorage so we can restore it
  const originalSessionStorage = window.sessionStorage;

  beforeEach(() => {
    jest.clearAllMocks();
    mockDetermineUserJourney.mockResolvedValue(mockUserJourney);

    // Reset useAuth to default
    jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
      user: mockUser,
      loading: false,
      userJourney: mockUserJourney,
      determineUserJourney: mockDetermineUserJourney
    });

    // Reset useLocation to default
    jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
      pathname: '/individual/dashboard',
      search: ''
    });

    // Reset Navigate mock
    jest.mocked(require('react-router-dom').Navigate).mockImplementation(() => null);

    // Restore real sessionStorage by default
    Object.defineProperty(window, 'sessionStorage', {
      value: originalSessionStorage,
      configurable: true,
      writable: true
    });
  });

  const TestChild = () => <div data-testid="test-child">Test Content</div>;

  const renderWithRouter = (
    children: React.ReactElement,
    initialPath = '/individual/dashboard'
  ) => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        {children}
      </MemoryRouter>
    );
  };

  describe('Route Journey Mapping', () => {
    test('should allow individual journey users on individual dashboard', async () => {
      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow individual/matchmaking users on compatibility routes', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/compatibility/partner123',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/compatibility/partner123'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow individual/matchmaking users on partners overview', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/partners',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/partners'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on assessment routes', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/assessment',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/assessment'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on enhanced assessment routes', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/enhanced-assessment',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/enhanced-assessment'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on profile routes', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/profile',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/profile'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on consent management', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/consents',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/consents'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on onboarding', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/onboarding',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/onboarding'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should allow any journey type on spiritual data collection', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/spiritual-data',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/spiritual-data'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Journey Mismatch Handling', () => {
    test('should redirect couples journey user from individual dashboard to couples dashboard', async () => {
      // Mock couples journey user
      const couplesJourney = { ...mockUserJourney, journeyType: 'couples' };
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        loading: false,
        userJourney: couplesJourney,
        determineUserJourney: mockDetermineUserJourney
      });

      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard'
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard?reason=journey_mismatch');
      });
    });

    test('should redirect individual journey user from couples dashboard', async () => {
      // Reset to individual journey user explicitly
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        loading: false,
        userJourney: mockUserJourney, // journeyType: 'individual'
        determineUserJourney: mockDetermineUserJourney
      });

      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/dashboard',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/dashboard'
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?reason=journey_mismatch');
      });
    });

    test('should not redirect for non-critical journey mismatches', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/assessment',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/assessment'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  describe('Parameterized Route Handling', () => {
    test('should handle partner-specific compatibility routes', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/compatibility/partner123',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/compatibility/partner123'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should extract partner context from compatibility URLs', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/compatibility/abc123',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/compatibility/abc123'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should handle nested partner routes correctly', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/compatibility/partner123/analysis',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/compatibility/partner123/analysis'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Role-Based Access Control', () => {
    test('should allow access when user has required role', async () => {
      renderWithRouter(
        <SmartRouteGuard allowedRoles={['couple_creator', 'admin']}>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should deny access when user lacks required role', async () => {
      // Mock Navigate component
      const MockNavigate = () => <div data-testid="navigate-redirect">Redirected</div>;
      jest.mocked(require('react-router-dom').Navigate).mockImplementation(MockNavigate);

      renderWithRouter(
        <SmartRouteGuard allowedRoles={['admin']}>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('navigate-redirect')).toBeInTheDocument();
      });
    });

    test('should allow access when no roles are specified', async () => {
      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Journey Requirements', () => {
    test('should allow access when journey matches requirement', async () => {
      renderWithRouter(
        <SmartRouteGuard requiresJourney="individual">
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should redirect when journey does not match requirement', async () => {
      const MockNavigate = () => <div data-testid="navigate-redirect">Redirected</div>;
      jest.mocked(require('react-router-dom').Navigate).mockImplementation(MockNavigate);

      renderWithRouter(
        <SmartRouteGuard requiresJourney="couples">
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('navigate-redirect')).toBeInTheDocument();
      });
    });

    test('should allow access when journey requirement is "any"', async () => {
      renderWithRouter(
        <SmartRouteGuard requiresJourney="any">
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Loading States', () => {
    test('should show loading state when auth is loading', async () => {
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: null,
        loading: true,
        userJourney: null,
        determineUserJourney: mockDetermineUserJourney
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.queryByTestId('test-child')).not.toBeInTheDocument();
    });

    test('should redirect to home when no user and on protected route', async () => {
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: null,
        loading: false,
        userJourney: null,
        determineUserJourney: mockDetermineUserJourney
      });

      const MockNavigate = () => <div data-testid="navigate-redirect">Redirected to Home</div>;
      jest.mocked(require('react-router-dom').Navigate).mockImplementation(MockNavigate);

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard'
      );

      await waitFor(() => {
        expect(screen.getByTestId('navigate-redirect')).toBeInTheDocument();
      });
    });

    test('should allow access to public routes without user', async () => {
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: null,
        loading: false,
        userJourney: null,
        determineUserJourney: mockDetermineUserJourney
      });

      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/',
        search: ''
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/'
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Special Routing Scenarios', () => {
    test('should handle assessment completion routing with highlights', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: '?source=assessment_complete&type=personality&highlight=communication'
      });

      // Mock sessionStorage with configurable: true
      const mockSessionStorage = {
        setItem: jest.fn(),
        getItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
        length: 0,
        key: jest.fn()
      };
      Object.defineProperty(window, 'sessionStorage', {
        value: mockSessionStorage,
        configurable: true,
        writable: true
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard?source=assessment_complete&type=personality&highlight=communication'
      );

      await waitFor(() => {
        expect(mockSessionStorage.setItem).toHaveBeenCalledWith('dashboardHighlight', 'communication');
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should handle new user onboarding scenarios', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: '?source=registration'
      });

      const incompleteJourney = {
        ...mockUserJourney,
        completionStatus: { assessmentComplete: false }
      };

      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        loading: false,
        userJourney: incompleteJourney,
        determineUserJourney: mockDetermineUserJourney
      });

      const mockSessionStorage = {
        setItem: jest.fn(),
        getItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
        length: 0,
        key: jest.fn()
      };
      Object.defineProperty(window, 'sessionStorage', {
        value: mockSessionStorage,
        configurable: true,
        writable: true
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard?source=registration'
      );

      await waitFor(() => {
        expect(mockSessionStorage.setItem).toHaveBeenCalledWith('showOnboarding', 'true');
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should handle journey mismatch from URL parameters', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: '?reason=journey_mismatch&suggested=couples'
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard?reason=journey_mismatch&suggested=couples'
      );

      await waitFor(() => {
        expect(screen.getByTestId('journey-transition-modal')).toBeInTheDocument();
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Journey Transition Modal', () => {
    test('should show journey transition modal when suggested journey differs', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: '?reason=journey_mismatch&suggested=couples'
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard?reason=journey_mismatch&suggested=couples'
      );

      await waitFor(() => {
        expect(screen.getByTestId('journey-transition-modal')).toBeInTheDocument();
      });
    });

    test('should close journey transition modal when close button is clicked', async () => {
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/individual/dashboard',
        search: '?reason=journey_mismatch&suggested=couples'
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>,
        '/individual/dashboard?reason=journey_mismatch&suggested=couples'
      );

      await waitFor(() => {
        expect(screen.getByTestId('journey-transition-modal')).toBeInTheDocument();
      });

      const closeButton = screen.getByText('Close Modal');
      await act(async () => {
        closeButton.click();
      });

      await waitFor(() => {
        expect(screen.queryByTestId('journey-transition-modal')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    test('should handle journey determination errors gracefully', async () => {
      mockDetermineUserJourney.mockRejectedValue(new Error('Journey determination failed'));

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should handle missing user journey gracefully', async () => {
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        loading: false,
        userJourney: null,
        determineUserJourney: mockDetermineUserJourney
      });

      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });

    test('should handle analysis state during route transition', async () => {
      // Mock a scenario where user is analyzing and route guard needs to handle state
      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });

  describe('Performance and State Management', () => {
    test('should not re-analyze route unnecessarily', async () => {
      renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });

      // Component should not trigger unnecessary re-analysis
      expect(mockDetermineUserJourney).toHaveBeenCalledTimes(0); // Should not be called when journey exists
    });

    test('should handle multiple route changes efficiently', async () => {
      const { rerender } = renderWithRouter(
        <SmartRouteGuard>
          <TestChild />
        </SmartRouteGuard>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });

      // Simulate route change
      jest.mocked(require('react-router-dom').useLocation).mockReturnValue({
        pathname: '/partners',
        search: ''
      });

      rerender(
        <MemoryRouter initialEntries={['/partners']}>
          <SmartRouteGuard>
            <TestChild />
          </SmartRouteGuard>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByTestId('test-child')).toBeInTheDocument();
      });
    });
  });
});

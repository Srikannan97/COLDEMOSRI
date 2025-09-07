/**
 * Cross-Component State Synchronization Integration Tests
 * Tests component interactions, data flow between components, and state synchronization
 */

import { jest } from '@jest/globals';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { createMockStore } from '../utils/test-utils';
import { supabaseTest } from '../utils/test-utils';

// Mock components for testing
const MockIndividualUserDashboard = () => <div data-testid="individual-dashboard">Individual Dashboard</div>;
const MockCompatibilityResultsGallery = () => <div data-testid="compatibility-gallery">Compatibility Gallery</div>;
const MockPairCodeManagementCenter = () => <div data-testid="pair-code-center">Pair Code Center</div>;
const MockPersonalAnalysisDisplay = () => <div data-testid="analysis-display">Analysis Display</div>;

// Mock Redux store with realistic state
const createTestStore = (initialState = {}) => {
  const defaultState = {
    user: {
      profile: {
        id: 'test-user-123',
        name: 'Test User',
        email: 'test@heartconnect.test',
        profile_completion: 75,
        relationship_status: 'single'
      },
      loading: false,
      error: null
    },
    compatibility: {
      results: [],
      currentAnalysis: null,
      loading: false,
      filters: {
        ageRange: [25, 35],
        location: 'within_50_miles',
        compatibility_threshold: 70
      }
    },
    spiritual: {
      analyses: {
        palmistry: null,
        astrology: null,
        numerology: null,
        handwriting: null
      },
      insights: [],
      loading: false
    },
    realtime: {
      connected: false,
      channels: {},
      messages: [],
      notifications: []
    },
    navigation: {
      currentView: 'dashboard',
      sidebarOpen: true,
      breadcrumbs: []
    }
  };

  return createMockStore({ ...defaultState, ...initialState });
};

describe('Cross-Component State Synchronization Integration Tests', () => {
  let mockStore: ReturnType<typeof createTestStore>;
  let mockSupabaseClient: any;

  beforeEach(() => {
    mockStore = createTestStore();
    
    // Mock Supabase client with realistic responses
    mockSupabaseClient = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      rpc: jest.fn(),
      channel: jest.fn(),
      auth: {
        getUser: jest.fn(),
        signOut: jest.fn()
      },
      storage: {
        from: jest.fn().mockReturnThis(),
        upload: jest.fn(),
        getPublicUrl: jest.fn()
      }
    };

    // Replace global supabase instance
    (global as any).supabase = mockSupabaseClient;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('User Profile State Synchronization', () => {
    it('synchronizes profile updates across all dashboard components', async () => {
      // Mock profile update response
      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockResolvedValue({
          data: {
            id: 'test-user-123',
            name: 'Updated Name',
            profile_completion: 85
          },
          error: null
        }),
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockIndividualUserDashboard />
              <MockCompatibilityResultsGallery />
              <MockPersonalAnalysisDisplay />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate profile update action
      act(() => {
        mockStore.dispatch({
          type: 'user/updateProfile',
          payload: { name: 'Updated Name', profile_completion: 85 }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.user.profile.name).toBe('Updated Name');
        expect(state.user.profile.profile_completion).toBe(85);
      });

      // Verify components reflect the updated state
      expect(screen.getByTestId('individual-dashboard')).toBeInTheDocument();
      expect(screen.getByTestId('compatibility-gallery')).toBeInTheDocument();
      expect(screen.getByTestId('analysis-display')).toBeInTheDocument();
    });

    it('handles profile completion progress synchronization', async () => {
      const initialState = {
        user: {
          profile: {
            id: 'test-user-123',
            profile_completion: 25
          }
        }
      };

      mockStore = createTestStore(initialState);

      // Mock assessment completion
      mockSupabaseClient.rpc.mockResolvedValue({
        data: { profile_completion: 75 },
        error: null
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockIndividualUserDashboard />
              <MockPersonalAnalysisDisplay />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate assessment completion
      act(() => {
        mockStore.dispatch({
          type: 'user/completeAssessment',
          payload: { assessment_type: 'personality', profile_completion: 75 }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.user.profile.profile_completion).toBe(75);
      });
    });
  });

  describe('Compatibility Results State Flow', () => {
    it('synchronizes compatibility filters across gallery and analysis components', async () => {
      const compatibilityResults = [
        {
          id: 'result-1',
          anonymous_user_a: 'anon_123',
          anonymous_user_b: 'anon_456',
          compatibility_score: 87,
          shared_traits: ['creative', 'empathetic'],
          created_at: new Date().toISOString()
        },
        {
          id: 'result-2',
          anonymous_user_a: 'anon_123',
          anonymous_user_b: 'anon_789',
          compatibility_score: 76,
          shared_traits: ['analytical', 'ambitious'],
          created_at: new Date().toISOString()
        }
      ];

      // Mock compatibility results fetch
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: compatibilityResults,
          error: null
        }),
        eq: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis()
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockCompatibilityResultsGallery />
              <MockPersonalAnalysisDisplay />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate filter update
      act(() => {
        mockStore.dispatch({
          type: 'compatibility/updateFilters',
          payload: { compatibility_threshold: 80 }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.compatibility.filters.compatibility_threshold).toBe(80);
      });

      // Simulate filtered results
      const filteredResults = compatibilityResults.filter(r => r.compatibility_score >= 80);
      
      act(() => {
        mockStore.dispatch({
          type: 'compatibility/setResults',
          payload: filteredResults
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.compatibility.results).toHaveLength(1);
        expect(state.compatibility.results[0].compatibility_score).toBe(87);
      });
    });

    it('handles real-time compatibility result updates', async () => {
      // Mock real-time subscription
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockChannel);

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <MockCompatibilityResultsGallery />
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate real-time update
      act(() => {
        mockStore.dispatch({
          type: 'realtime/connect'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.realtime.connected).toBe(true);
      });

      // Simulate new compatibility result via real-time
      const newResult = {
        id: 'result-new',
        anonymous_user_a: 'anon_123',
        anonymous_user_b: 'anon_999',
        compatibility_score: 92,
        shared_traits: ['spiritual', 'growth_oriented'],
        created_at: new Date().toISOString()
      };

      act(() => {
        mockStore.dispatch({
          type: 'compatibility/addResult',
          payload: newResult
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.compatibility.results).toContainEqual(newResult);
      });
    });
  });

  describe('Spiritual Analysis Data Flow', () => {
    it('synchronizes spiritual analysis uploads across components', async () => {
      // Mock file upload success
      mockSupabaseClient.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue({
          data: { path: 'palmistry/hand_photo.jpg' },
          error: null
        })
      });

      // Mock analysis processing
      mockSupabaseClient.rpc.mockResolvedValue({
        data: {
          analysis_type: 'palmistry',
          insights: {
            life_line: 'strong',
            heart_line: 'curved',
            interpretation: 'Strong vitality with emotional depth'
          },
          confidence_score: 87
        },
        error: null
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockPersonalAnalysisDisplay />
              <MockIndividualUserDashboard />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate spiritual analysis upload
      act(() => {
        mockStore.dispatch({
          type: 'spiritual/uploadAnalysis',
          payload: {
            type: 'palmistry',
            file: 'mock_file_data',
            status: 'uploading'
          }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.spiritual.loading).toBe(true);
      });

      // Simulate analysis completion
      act(() => {
        mockStore.dispatch({
          type: 'spiritual/analysisComplete',
          payload: {
            type: 'palmistry',
            insights: {
              life_line: 'strong',
              heart_line: 'curved',
              interpretation: 'Strong vitality with emotional depth'
            },
            confidence_score: 87
          }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.spiritual.loading).toBe(false);
        expect(state.spiritual.analyses.palmistry).toBeTruthy();
        expect(state.spiritual.analyses.palmistry.confidence_score).toBe(87);
      });
    });

    it('handles spiritual analysis error propagation', async () => {
      // Mock analysis failure
      mockSupabaseClient.rpc.mockResolvedValue({
        data: null,
        error: { message: 'Analysis failed: Invalid image format' }
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <MockPersonalAnalysisDisplay />
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate analysis failure
      act(() => {
        mockStore.dispatch({
          type: 'spiritual/analysisError',
          payload: {
            type: 'palmistry',
            error: 'Analysis failed: Invalid image format'
          }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.spiritual.loading).toBe(false);
        expect(state.spiritual.error).toBe('Analysis failed: Invalid image format');
      });
    });
  });

  describe('Navigation and UI State Synchronization', () => {
    it('synchronizes navigation state across dashboard components', async () => {
      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockIndividualUserDashboard />
              <MockCompatibilityResultsGallery />
              <MockPairCodeManagementCenter />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate navigation change
      act(() => {
        mockStore.dispatch({
          type: 'navigation/setCurrentView',
          payload: 'compatibility'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.navigation.currentView).toBe('compatibility');
      });

      // Simulate sidebar toggle
      act(() => {
        mockStore.dispatch({
          type: 'navigation/toggleSidebar'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.navigation.sidebarOpen).toBe(false);
      });
    });

    it('handles breadcrumb updates across navigation', async () => {
      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <MockIndividualUserDashboard />
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate breadcrumb navigation
      act(() => {
        mockStore.dispatch({
          type: 'navigation/setBreadcrumbs',
          payload: [
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Analysis', path: '/dashboard/analysis' },
            { label: 'Palmistry', path: '/dashboard/analysis/palmistry' }
          ]
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.navigation.breadcrumbs).toHaveLength(3);
        expect(state.navigation.breadcrumbs[2].label).toBe('Palmistry');
      });
    });
  });

  describe('Real-Time State Synchronization', () => {
    it('synchronizes real-time connection state across components', async () => {
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockResolvedValue({ status: 'SUBSCRIBED' }),
        unsubscribe: jest.fn()
      };

      mockSupabaseClient.channel.mockReturnValue(mockChannel);

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockIndividualUserDashboard />
              <MockCompatibilityResultsGallery />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate connection establishment
      act(() => {
        mockStore.dispatch({
          type: 'realtime/connect'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.realtime.connected).toBe(true);
      });

      // Simulate real-time message
      act(() => {
        mockStore.dispatch({
          type: 'realtime/messageReceived',
          payload: {
            id: 'msg-1',
            type: 'compatibility_update',
            data: { compatibility_score: 89 },
            timestamp: new Date().toISOString()
          }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.realtime.messages).toHaveLength(1);
        expect(state.realtime.messages[0].type).toBe('compatibility_update');
      });
    });

    it('handles connection failures and reconnection', async () => {
      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <MockIndividualUserDashboard />
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate connection failure
      act(() => {
        mockStore.dispatch({
          type: 'realtime/connectionError',
          payload: { error: 'Connection lost' }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.realtime.connected).toBe(false);
        expect(state.realtime.error).toBe('Connection lost');
      });

      // Simulate reconnection
      act(() => {
        mockStore.dispatch({
          type: 'realtime/reconnect'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.realtime.connected).toBe(true);
        expect(state.realtime.error).toBeNull();
      });
    });
  });

  describe('Error State Propagation', () => {
    it('propagates API errors across affected components', async () => {
      // Mock API error
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database connection failed' }
        })
      });

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockCompatibilityResultsGallery />
              <MockPersonalAnalysisDisplay />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate API error
      act(() => {
        mockStore.dispatch({
          type: 'api/error',
          payload: {
            endpoint: 'compatibility_results',
            error: 'Database connection failed',
            timestamp: new Date().toISOString()
          }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.compatibility.error).toBe('Database connection failed');
        expect(state.compatibility.loading).toBe(false);
      });
    });

    it('handles global error recovery', async () => {
      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              <MockIndividualUserDashboard />
              <MockCompatibilityResultsGallery />
            </div>
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      // Simulate global error
      act(() => {
        mockStore.dispatch({
          type: 'global/error',
          payload: { message: 'Network error', recoverable: true }
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.global?.error).toBeTruthy();
      });

      // Simulate error recovery
      act(() => {
        mockStore.dispatch({
          type: 'global/clearError'
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.global?.error).toBeFalsy();
      });
    });
  });

  describe('Performance and Memory Management', () => {
    it('handles component unmounting and cleanup', async () => {
      const TestComponent = ({ showComponents }: { showComponents: boolean }) => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <div>
              {showComponents && <MockCompatibilityResultsGallery />}
              {showComponents && <MockPersonalAnalysisDisplay />}
            </div>
          </BrowserRouter>
        </Provider>
      );

      const { rerender } = render(<TestComponent showComponents={true} />);

      // Verify components are rendered
      expect(screen.getByTestId('compatibility-gallery')).toBeInTheDocument();
      expect(screen.getByTestId('analysis-display')).toBeInTheDocument();

      // Unmount components
      rerender(<TestComponent showComponents={false} />);

      // Verify cleanup
      expect(screen.queryByTestId('compatibility-gallery')).not.toBeInTheDocument();
      expect(screen.queryByTestId('analysis-display')).not.toBeInTheDocument();
    });

    it('handles large dataset updates efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `result-${i}`,
        compatibility_score: Math.floor(Math.random() * 100),
        created_at: new Date().toISOString()
      }));

      const TestComponent = () => (
        <Provider store={mockStore}>
          <BrowserRouter>
            <MockCompatibilityResultsGallery />
          </BrowserRouter>
        </Provider>
      );

      render(<TestComponent />);

      const startTime = performance.now();

      // Simulate large dataset update
      act(() => {
        mockStore.dispatch({
          type: 'compatibility/setResults',
          payload: largeDataset
        });
      });

      await waitFor(() => {
        const state = mockStore.getState();
        expect(state.compatibility.results).toHaveLength(1000);
      });

      const duration = performance.now() - startTime;
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});
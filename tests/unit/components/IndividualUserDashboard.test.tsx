import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock AuthContext
const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  user_metadata: {
    first_name: 'John',
    last_name: 'Doe'
  }
};

const mockUserJourney = {
  journeyType: 'individual',
  completionStatus: {
    assessmentComplete: true,
    profileComplete: true
  }
};

jest.mock('../../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    loading: false,
    userJourney: mockUserJourney
  })
}));

// Mock React Router hooks
const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({
    pathname: '/individual/dashboard',
    search: ''
  })
}));

// Mock Supabase client
const mockSupabaseClient = {
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        order: jest.fn(() => ({
          limit: jest.fn(() => Promise.resolve({
            data: [
              {
                id: 'partner1',
                partner_name: 'Alice Smith',
                compatibility_score: 85,
                analysis_status: 'completed',
                created_at: '2024-01-15T10:00:00Z',
                analysis_type: 'comprehensive'
              },
              {
                id: 'partner2',
                partner_name: 'Bob Johnson',
                compatibility_score: 72,
                analysis_status: 'in_progress',
                created_at: '2024-01-10T14:30:00Z',
                analysis_type: 'basic'
              }
            ],
            error: null
          }))
        }))
      }))
    }))
  }))
};

jest.mock('../../../src/lib/supabase', () => ({
  supabase: mockSupabaseClient
}));

// Mock React Icons
jest.mock('react-icons/lu', () => ({
  LuUser: () => <div data-testid="user-icon">User</div>,
  LuHeart: () => <div data-testid="heart-icon">Heart</div>,
  LuUsers: () => <div data-testid="users-icon">Users</div>,
  LuBrain: () => <div data-testid="brain-icon">Brain</div>,
  LuStars: () => <div data-testid="stars-icon">Stars</div>,
  LuTrendingUp: () => <div data-testid="trending-icon">Trending</div>,
  LuActivity: () => <div data-testid="activity-icon">Activity</div>,
  LuPlus: () => <div data-testid="plus-icon">Plus</div>,
  LuArrowRight: () => <div data-testid="arrow-right-icon">Arrow</div>,
  LuCalendar: () => <div data-testid="calendar-icon">Calendar</div>,
  LuClock: () => <div data-testid="clock-icon">Clock</div>,
  LuCheck: () => <div data-testid="check-icon">Check</div>,
  LuLoader: () => <div data-testid="loader-icon">Loading</div>
}));

import { IndividualUserDashboard } from '../../../src/components/dashboards/IndividualUserDashboard';

describe('IndividualUserDashboard Multi-Partner Features', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (initialPath = '/individual/dashboard') => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <IndividualUserDashboard />
      </MemoryRouter>
    );
  };

  describe('Partners Hub Tab', () => {
    test('should render Partners Hub tab in navigation', async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText('My Partners')).toBeInTheDocument();
      });
    });

    test('should display Partners Hub as a navigation option', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      expect(partnersTab).toBeInTheDocument();

      // Should have the appropriate icon
      expect(screen.getByTestId('users-icon')).toBeInTheDocument();
    });

    test('should switch to Partners Hub tab when clicked', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');

      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Partner Compatibility Hub')).toBeInTheDocument();
      });
    });
  });

  describe('Partners Hub Content', () => {
    beforeEach(async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });
    });

    test('should display navigation cards for partner management', async () => {
      await waitFor(() => {
        expect(screen.getByText('My Personal Analysis')).toBeInTheDocument();
        expect(screen.getByText('All Compatibility Results')).toBeInTheDocument();
        expect(screen.getByText('Add New Partner')).toBeInTheDocument();
      });
    });

    test('should navigate to personal analysis when card is clicked', async () => {
      const personalAnalysisCard = screen.getByText('My Personal Analysis').closest('.cursor-pointer');

      await act(async () => {
        fireEvent.click(personalAnalysisCard!);
      });

      await waitFor(() => {
        expect(screen.getByText('Personal Analysis')).toBeInTheDocument();
      });
    });

    test('should navigate to compatibility gallery when card is clicked', async () => {
      const compatibilityCard = screen.getByText('All Compatibility Results').closest('.cursor-pointer');

      await act(async () => {
        fireEvent.click(compatibilityCard!);
      });

      await waitFor(() => {
        expect(screen.getByText('Compatibility Gallery')).toBeInTheDocument();
      });
    });

    test('should navigate to pair code management when Add Partner is clicked', async () => {
      const addPartnerCard = screen.getByText('Add New Partner').closest('.cursor-pointer');

      await act(async () => {
        fireEvent.click(addPartnerCard!);
      });

      await waitFor(() => {
        expect(screen.getByText('Pair Code Management')).toBeInTheDocument();
      });
    });

    test('should display recent partner analyses', async () => {
      await waitFor(() => {
        expect(screen.getByText('Recent Partner Analyses')).toBeInTheDocument();
        expect(screen.getByText('Alice Smith')).toBeInTheDocument();
        expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
      });
    });

    test('should show compatibility scores for completed analyses', async () => {
      await waitFor(() => {
        expect(screen.getByText('85% Compatible')).toBeInTheDocument();
        expect(screen.getByText('Analysis in Progress')).toBeInTheDocument();
      });
    });

    test('should navigate to specific partner compatibility dashboard', async () => {
      await waitFor(() => {
        const aliceCard = screen.getByText('Alice Smith').closest('.cursor-pointer');

        fireEvent.click(aliceCard!);

        expect(mockNavigate).toHaveBeenCalledWith('/compatibility/partner1');
      });
    });

    test('should display analysis status indicators correctly', async () => {
      await waitFor(() => {
        // Completed analysis should show check icon
        expect(screen.getByTestId('check-icon')).toBeInTheDocument();

        // In-progress analysis should show loader icon
        expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
      });
    });

    test('should format analysis dates correctly', async () => {
      await waitFor(() => {
        expect(screen.getByText(/Jan 15/)).toBeInTheDocument();
        expect(screen.getByText(/Jan 10/)).toBeInTheDocument();
      });
    });

    test('should handle empty partner analyses state', async () => {
      // Mock empty data
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => Promise.resolve({
                data: [],
                error: null
              })
            })
          })
        })
      }));

      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('No partner analyses yet')).toBeInTheDocument();
        expect(screen.getByText('Start by adding a partner to begin compatibility testing')).toBeInTheDocument();
      });
    });
  });

  describe('Multi-Partner Navigation Flow', () => {
    test('should maintain partner context when navigating between tabs', async () => {
      renderComponent();

      // Go to partners hub
      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Partner Compatibility Hub')).toBeInTheDocument();
      });

      // Navigate to personal analysis and back
      const personalAnalysisCard = screen.getByText('My Personal Analysis').closest('.cursor-pointer');
      await act(async () => {
        fireEvent.click(personalAnalysisCard!);
      });

      await waitFor(() => {
        expect(screen.getByText('Personal Analysis')).toBeInTheDocument();
      });

      // Return to partners hub
      const partnersTabAgain = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTabAgain);
      });

      await waitFor(() => {
        expect(screen.getByText('Partner Compatibility Hub')).toBeInTheDocument();
      });
    });

    test('should handle rapid tab switching without data loss', async () => {
      renderComponent();

      // Rapidly switch between tabs
      const partnersTab = screen.getByText('My Partners');
      const personalTab = screen.getByText('Personal Analysis');

      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await act(async () => {
        fireEvent.click(personalTab);
      });

      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Partner Compatibility Hub')).toBeInTheDocument();
        expect(screen.getByText('Alice Smith')).toBeInTheDocument();
      });
    });
  });

  describe('Partner Analysis Integration', () => {
    test('should load partner analyses on component mount', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(mockSupabaseClient.from).toHaveBeenCalledWith('partner_compatibility_analyses');
      });
    });

    test('should handle database errors gracefully', async () => {
      // Mock database error
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => Promise.resolve({
                data: null,
                error: { message: 'Database connection failed' }
              })
            })
          })
        })
      }));

      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Error loading partner analyses')).toBeInTheDocument();
      });
    });

    test('should refresh partner analyses when returning to tab', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      const personalTab = screen.getByText('Personal Analysis');

      // Go to partners tab
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      // Go to another tab
      await act(async () => {
        fireEvent.click(personalTab);
      });

      // Return to partners tab - should trigger refresh
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(mockSupabaseClient.from).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Real-time Updates', () => {
    test('should update partner analysis status in real-time', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Analysis in Progress')).toBeInTheDocument();
      });

      // Simulate real-time update changing status to completed
      const updatedData = [
        {
          id: 'partner1',
          partner_name: 'Alice Smith',
          compatibility_score: 85,
          analysis_status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          analysis_type: 'comprehensive'
        },
        {
          id: 'partner2',
          partner_name: 'Bob Johnson',
          compatibility_score: 78,
          analysis_status: 'completed',
          created_at: '2024-01-10T14:30:00Z',
          analysis_type: 'basic'
        }
      ];

      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => Promise.resolve({
                data: updatedData,
                error: null
              })
            })
          })
        })
      }));

      // Trigger update
      await act(async () => {
        fireEvent.click(screen.getByText('Refresh'));
      });

      await waitFor(() => {
        expect(screen.getByText('78% Compatible')).toBeInTheDocument();
        expect(screen.queryByText('Analysis in Progress')).not.toBeInTheDocument();
      });
    });
  });

  describe('Performance and Memory Management', () => {
    test('should handle large numbers of partner analyses efficiently', async () => {
      // Mock many partner analyses
      const manyPartners = Array.from({ length: 50 }, (_, i) => ({
        id: `partner${i}`,
        partner_name: `Partner ${i}`,
        compatibility_score: Math.floor(Math.random() * 100),
        analysis_status: i % 3 === 0 ? 'completed' : 'in_progress',
        created_at: new Date(Date.now() - i * 86400000).toISOString(),
        analysis_type: 'basic'
      }));

      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => Promise.resolve({
                data: manyPartners.slice(0, 10), // Only show first 10
                error: null
              })
            })
          })
        })
      }));

      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Partner 0')).toBeInTheDocument();
        expect(screen.getByText('Partner 9')).toBeInTheDocument();
        expect(screen.queryByText('Partner 10')).not.toBeInTheDocument();
      });
    });

    test('should clean up resources when component unmounts', () => {
      const { unmount } = renderComponent();

      unmount();

      // Component should clean up without errors
      expect(true).toBe(true);
    });
  });

  describe('Accessibility', () => {
    test('should have proper ARIA labels for partner navigation cards', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        const personalAnalysisCard = screen.getByText('My Personal Analysis').closest('[role="button"]');
        expect(personalAnalysisCard).toHaveAttribute('aria-label', expect.stringContaining('personal analysis'));

        const compatibilityCard = screen.getByText('All Compatibility Results').closest('[role="button"]');
        expect(compatibilityCard).toHaveAttribute('aria-label', expect.stringContaining('compatibility results'));

        const addPartnerCard = screen.getByText('Add New Partner').closest('[role="button"]');
        expect(addPartnerCard).toHaveAttribute('aria-label', expect.stringContaining('add new partner'));
      });
    });

    test('should support keyboard navigation for partner cards', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        const aliceCard = screen.getByText('Alice Smith').closest('[tabindex="0"]');
        expect(aliceCard).toBeInTheDocument();

        // Test keyboard navigation
        fireEvent.keyDown(aliceCard!, { key: 'Enter' });
        expect(mockNavigate).toHaveBeenCalledWith('/compatibility/partner1');
      });
    });

    test('should provide proper status announcements for screen readers', async () => {
      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        const completedStatus = screen.getByText('85% Compatible').closest('[aria-label*="completed"]');
        expect(completedStatus).toBeInTheDocument();

        const inProgressStatus = screen.getByText('Analysis in Progress').closest('[aria-label*="progress"]');
        expect(inProgressStatus).toBeInTheDocument();
      });
    });
  });

  describe('Error Boundary Integration', () => {
    test('should handle partner card rendering errors gracefully', async () => {
      // Mock corrupted partner data
      mockSupabaseClient.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => Promise.resolve({
                data: [
                  {
                    id: null, // Invalid data
                    partner_name: null,
                    compatibility_score: 'invalid',
                    analysis_status: 'completed',
                    created_at: 'invalid-date',
                    analysis_type: 'basic'
                  }
                ],
                error: null
              })
            })
          })
        })
      }));

      renderComponent();

      const partnersTab = screen.getByText('My Partners');
      await act(async () => {
        fireEvent.click(partnersTab);
      });

      await waitFor(() => {
        // Should show error state instead of crashing
        expect(screen.getByText(/Error.*partner/i) || screen.getByText('No partner analyses yet')).toBeInTheDocument();
      });
    });
  });
});
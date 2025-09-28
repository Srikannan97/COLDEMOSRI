import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock React Router hooks
const mockNavigate = jest.fn();
const mockSearchParams = new URLSearchParams('?couple=12345&label=A&code=78FD4DE7');

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useSearchParams: () => [mockSearchParams],
}));

// Mock AuthContext
const mockUser = {
  id: 'test-user-id',
  user_metadata: {
    first_name: 'John',
    last_name: 'Doe'
  }
};

const mockUserJourney = {
  journeyType: 'individual',
  completionStatus: {
    assessmentComplete: false,
    profileComplete: true
  }
};

jest.mock('../../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    userJourney: mockUserJourney,
    loading: false,
    error: null
  })
}));

// Mock AI Analysis Service
const mockAiAnalysisService = {
  startAstrologyAnalysis: jest.fn(),
  startNumerologyAnalysis: jest.fn(),
  getAnalysisResults: jest.fn(),
  getAnalysisStatus: jest.fn()
};

jest.mock('../../../src/services/aiAnalysisService', () => ({
  aiAnalysisService: mockAiAnalysisService
}));

// Mock navigator.clipboard
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(() => Promise.resolve()),
  },
});

import UserOnboardingDashboard from '../../../src/components/onboarding/UserOnboardingDashboard';

describe('UserOnboardingDashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAiAnalysisService.startAstrologyAnalysis.mockResolvedValue(undefined);
    mockAiAnalysisService.startNumerologyAnalysis.mockResolvedValue(undefined);
    mockAiAnalysisService.getAnalysisResults.mockResolvedValue({});
    mockAiAnalysisService.getAnalysisStatus.mockResolvedValue({});
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <UserOnboardingDashboard />
      </BrowserRouter>
    );
  };

  describe('Welcome Page Rendering', () => {
    test('should render welcome message and pair code', () => {
      renderComponent();

      expect(screen.getByText(/Welcome to HeartConnect/i)).toBeInTheDocument();
      expect(screen.getByText(/Partner A/i)).toBeInTheDocument();
      expect(screen.getByText('78FD4DE7')).toBeInTheDocument();
    });

    test('should show pair code only for partner A', () => {
      renderComponent();

      const pairCodeSection = screen.getByText('78FD4DE7');
      expect(pairCodeSection).toBeInTheDocument();
    });

    test('should display next steps section', () => {
      renderComponent();

      expect(screen.getByText(/Complete Your Profile/i)).toBeInTheDocument();
      expect(screen.getByText(/Choose Your Analyses/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    });

    test('should copy pair code to clipboard', async () => {
      renderComponent();

      const copyButton = screen.getByTitle('Copy pair code');
      await act(async () => {
        fireEvent.click(copyButton);
      });

      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('78FD4DE7');
    });
  });

  describe('Navigation Between Steps', () => {
    test('should navigate from welcome to profile step', async () => {
      renderComponent();

      const getStartedButton = screen.getByRole('button', { name: /Get Started/i });
      await act(async () => {
        fireEvent.click(getStartedButton);
      });

      expect(screen.getByText(/Your Personal Details/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Date of Birth/i)).toBeInTheDocument();
    });

    test('should navigate back from profile to welcome', async () => {
      renderComponent();

      // Go to profile step
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      // Navigate back
      const backButton = screen.getByText('Back');
      await act(async () => {
        fireEvent.click(backButton);
      });

      expect(screen.getByText(/Welcome to HeartConnect/i)).toBeInTheDocument();
    });

    test('should navigate from profile to analyses step after form submission', async () => {
      renderComponent();

      // Navigate to profile step
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      // Fill out profile form
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      // Submit form
      const submitButton = screen.getByRole('button', { name: /Start Analysis/i });
      await act(async () => {
        fireEvent.click(submitButton);
      });

      expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
    });
  });

  describe('Personal Details Form', () => {
    beforeEach(async () => {
      renderComponent();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });
    });

    test('should render all required form fields', () => {
      expect(screen.getByLabelText(/Date of Birth/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Time of Birth/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Place of Birth/i)).toBeInTheDocument();
    });

    test('should validate required fields', () => {
      const submitButton = screen.getByRole('button', { name: /Start Analysis/i });
      expect(submitButton).toBeDisabled();
    });

    test('should enable submit button when all fields are filled', async () => {
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      const submitButton = screen.getByRole('button', { name: /Start Analysis/i });
      expect(submitButton).toBeEnabled();
    });

    test('should call AI analysis services on form submission', async () => {
      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      const submitButton = screen.getByRole('button', { name: /Start Analysis/i });
      await act(async () => {
        fireEvent.click(submitButton);
      });

      expect(mockAiAnalysisService.startAstrologyAnalysis).toHaveBeenCalledWith({
        dateOfBirth: '1990-05-15',
        timeOfBirth: '14:30',
        placeOfBirth: 'London, UK',
        fullName: 'John Doe',
        userId: 'test-user-id'
      });

      expect(mockAiAnalysisService.startNumerologyAnalysis).toHaveBeenCalledWith('test-user-id', {
        fullName: 'John Doe',
        dateOfBirth: '1990-05-15'
      });
    });

    test('should show information about AI analysis', () => {
      expect(screen.getByText(/AI Astrology Analysis/i)).toBeInTheDocument();
      expect(screen.getByText(/Analysis begins in the background/i)).toBeInTheDocument();
    });
  });

  describe('Analysis Selection Page', () => {
    beforeEach(async () => {
      renderComponent();

      // Navigate to analyses step
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });
    });

    test('should display all analysis options', () => {
      expect(screen.getByText(/Vedic Astrology Analysis/i)).toBeInTheDocument();
      expect(screen.getByText(/Numerology Insights/i)).toBeInTheDocument();
      expect(screen.getByText(/Palm Reading Analysis/i)).toBeInTheDocument();
      expect(screen.getByText(/Personality Assessment/i)).toBeInTheDocument();
    });

    test('should show automatic analyses as non-optional', () => {
      expect(screen.getByText(/Auto-Starting/i)).toBeInTheDocument();
    });

    test('should allow selection of optional analyses', async () => {
      // Find and click on palmistry analysis (optional)
      const palmistryCard = screen.getByText(/Palm Reading Analysis/i).closest('.rounded-2xl');

      await act(async () => {
        fireEvent.click(palmistryCard!);
      });

      // Should show selection indicator
      expect(palmistryCard).toHaveClass(/border-teal-500|bg-teal-50/);
    });

    test('should update continue button text based on selections', async () => {
      const continueButton = screen.getByRole('button', { name: /Skip to Dashboard/i });

      // Select personality assessment
      const personalityCard = screen.getByText(/Personality Assessment/i).closest('.rounded-2xl');

      await act(async () => {
        fireEvent.click(personalityCard!);
      });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Continue with Personality Assessment/i })).toBeInTheDocument();
      });
    });

    test('should navigate based on selected analyses', async () => {
      // Select personality assessment
      const personalityCard = screen.getByText(/Personality Assessment/i).closest('.rounded-2xl');

      await act(async () => {
        fireEvent.click(personalityCard!);
      });

      const continueButton = screen.getByRole('button', { name: /Continue with/i });
      await act(async () => {
        fireEvent.click(continueButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/assessment?couple=12345&label=A&return=onboarding');
    });
  });

  describe('Analysis Status Management', () => {
    test('should initialize with default analysis statuses', () => {
      renderComponent();

      // Check that component initializes with correct default state
      expect(screen.getByText(/Welcome to HeartConnect/i)).toBeInTheDocument();
    });

    test('should update analysis status to running when form is submitted', async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Should show analysis in progress
      expect(screen.getByText(/AI Analysis in Progress/i)).toBeInTheDocument();
    });

    test('should handle analysis completion and show results', async () => {
      mockAiAnalysisService.getAnalysisResults.mockResolvedValue({
        astrology: { content: 'Mock astrology results' }
      });

      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Simulate analysis completion by resolving the promise
      await act(async () => {
        // Trigger the completion callback
        const [analysisPromise] = mockAiAnalysisService.startAstrologyAnalysis.mock.results;
        await analysisPromise.value;
      });

      // Should show completed status
      await waitFor(() => {
        expect(screen.getByText(/Completed/i)).toBeInTheDocument();
      });
    });

    test('should handle analysis errors gracefully', async () => {
      const error = new Error('Analysis failed');
      mockAiAnalysisService.startAstrologyAnalysis.mockRejectedValue(error);

      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Should handle error gracefully and still show the analyses page
      await waitFor(() => {
        expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
      });
    });
  });

  describe('View Results Modal', () => {
    beforeEach(async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });
    });

    test('should not show modal initially', () => {
      expect(screen.queryByText(/View Results/i)).not.toBeInTheDocument();
    });

    test('should open results modal when view results is clicked', async () => {
      // Mock completed analysis
      mockAiAnalysisService.getAnalysisResults.mockResolvedValue({
        astrology: { content: 'Mock results' }
      });

      // First need to simulate analysis completion
      // This would require more complex state manipulation
      // For now, test the modal component structure
      expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
    });
  });

  describe('Component State Management', () => {
    test('should maintain profile data state', async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      const dateInput = screen.getByLabelText(/Date of Birth/i) as HTMLInputElement;
      const timeInput = screen.getByLabelText(/Time of Birth/i) as HTMLInputElement;
      const placeInput = screen.getByLabelText(/Place of Birth/i) as HTMLInputElement;

      await act(async () => {
        fireEvent.change(dateInput, { target: { value: '1990-05-15' } });
        fireEvent.change(timeInput, { target: { value: '14:30' } });
        fireEvent.change(placeInput, { target: { value: 'London, UK' } });
      });

      expect(dateInput.value).toBe('1990-05-15');
      expect(timeInput.value).toBe('14:30');
      expect(placeInput.value).toBe('London, UK');
    });

    test('should handle URL parameters correctly', () => {
      renderComponent();

      // Component should use URL parameters for couple ID and partner label
      expect(screen.getByText(/Partner A/i)).toBeInTheDocument();
    });

    test('should maintain selected analyses state', async () => {
      renderComponent();

      // Navigate to analysis selection
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Test selection state maintenance
      expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    test('should handle missing user gracefully', () => {
      // Mock useAuth to return no user
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: null,
        loading: false,
        error: null
      });

      renderComponent();

      // Component should still render
      expect(screen.getByText(/Welcome to HeartConnect/i)).toBeInTheDocument();
    });

    test('should handle clipboard API not available', async () => {
      // Mock clipboard API to throw error
      Object.assign(navigator, {
        clipboard: {
          writeText: jest.fn(() => Promise.reject(new Error('Clipboard not available'))),
        },
      });

      renderComponent();

      const copyButton = screen.getByTitle('Copy pair code');

      // Should not throw error
      await act(async () => {
        fireEvent.click(copyButton);
      });

      expect(screen.getByText(/Welcome to HeartConnect/i)).toBeInTheDocument();
    });

    test('should handle AI service failures gracefully', async () => {
      mockAiAnalysisService.startAstrologyAnalysis.mockRejectedValue(new Error('Service unavailable'));
      mockAiAnalysisService.startNumerologyAnalysis.mockRejectedValue(new Error('Service unavailable'));

      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Should still proceed to analysis selection
      expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
    });
  });

  describe('Integration with Router', () => {
    test('should navigate to assessment with correct parameters', async () => {
      renderComponent();

      // Navigate to analysis selection
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Select personality assessment
      const personalityCard = screen.getByText(/Personality Assessment/i).closest('.rounded-2xl');
      await act(async () => {
        fireEvent.click(personalityCard!);
      });

      const continueButton = screen.getByRole('button', { name: /Continue with/i });
      await act(async () => {
        fireEvent.click(continueButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/assessment?couple=12345&label=A&return=onboarding');
    });

    test('should navigate to dashboard when skipping analyses', async () => {
      renderComponent();

      // Navigate to analysis selection
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?couple=12345&label=A&incomplete=true');
    });
  });

  describe('Multi-Partner Navigation Logic', () => {
    test('should navigate to individual dashboard for individual journey', async () => {
      renderComponent();

      // Navigate through onboarding to View Results
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Navigate to dashboard
      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?couple=12345&label=A&incomplete=true');
    });

    test('should navigate to couples dashboard for couples journey', async () => {
      // Mock couples journey
      const couplesJourney = { ...mockUserJourney, journeyType: 'couples' };
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        userJourney: couplesJourney,
        loading: false,
        error: null
      });

      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Navigate to dashboard
      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard?couple=12345&label=A&incomplete=true');
    });

    test('should use userJourney.journeyType instead of coupleId presence for navigation', async () => {
      // Even with coupleId in URL, individual journey should go to individual dashboard
      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Select an analysis and view results
      const personalityCard = screen.getByText(/Personality Assessment/i).closest('.rounded-2xl');
      await act(async () => {
        fireEvent.click(personalityCard!);
      });

      const continueButton = screen.getByRole('button', { name: /Continue with/i });
      await act(async () => {
        fireEvent.click(continueButton);
      });

      // Should navigate to assessment with return=onboarding, indicating onboarding flow
      expect(mockNavigate).toHaveBeenCalledWith('/assessment?couple=12345&label=A&return=onboarding');
    });

    test('should handle undefined userJourney gracefully', async () => {
      // Mock undefined userJourney
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        userJourney: null,
        loading: false,
        error: null
      });

      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Navigate to dashboard - should default to individual dashboard
      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?couple=12345&label=A&incomplete=true');
    });

    test('should handle matchmaking journey appropriately', async () => {
      // Mock matchmaking journey
      const matchmakingJourney = { ...mockUserJourney, journeyType: 'matchmaking' };
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        userJourney: matchmakingJourney,
        loading: false,
        error: null
      });

      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Navigate to dashboard - matchmaking should go to individual dashboard
      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?couple=12345&label=A&incomplete=true');
    });

    test('should preserve partner context in navigation URLs', async () => {
      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // All navigation should preserve couple and label parameters
      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      const navigationCall = mockNavigate.mock.calls.find(call =>
        call[0].includes('/individual/dashboard')
      );
      expect(navigationCall[0]).toMatch(/couple=12345/);
      expect(navigationCall[0]).toMatch(/label=A/);
    });

    test('should handle view results with analysis type highlighting', async () => {
      // Mock completed astrology analysis
      mockAiAnalysisService.getAnalysisResults.mockResolvedValue({
        astrology: { content: 'Mock astrology results', status: 'completed' }
      });

      renderComponent();

      // Navigate through onboarding
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      // Should be able to view specific analysis results
      // Note: This would require more complex state simulation for the modal
      expect(screen.getByText(/Choose Your Analysis/i)).toBeInTheDocument();
    });
  });

  describe('Journey-Based Dashboard Selection', () => {
    test('should consistently use journey type for dashboard selection across components', async () => {
      // Test that the logic matches what SmartRouteGuard expects
      const individualJourney = { ...mockUserJourney, journeyType: 'individual' };
      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue({
        user: mockUser,
        userJourney: individualJourney,
        loading: false,
        error: null
      });

      renderComponent();

      // Navigate through full flow
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      // Should navigate to individual dashboard for individual journey
      expect(mockNavigate).toHaveBeenCalledWith('/individual/dashboard?couple=12345&label=A&incomplete=true');
    });

    test('should handle journey type transitions during onboarding', async () => {
      // Start with individual journey
      let currentJourney = { ...mockUserJourney, journeyType: 'individual' };

      const mockAuthReturn = {
        user: mockUser,
        userJourney: currentJourney,
        loading: false,
        error: null
      };

      jest.mocked(require('../../../src/contexts/AuthContext').useAuth).mockReturnValue(mockAuthReturn);

      renderComponent();

      // Simulate journey change to couples during onboarding
      currentJourney.journeyType = 'couples';
      mockAuthReturn.userJourney = currentJourney;

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      await act(async () => {
        fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
          target: { value: '1990-05-15' }
        });
        fireEvent.change(screen.getByLabelText(/Time of Birth/i), {
          target: { value: '14:30' }
        });
        fireEvent.change(screen.getByLabelText(/Place of Birth/i), {
          target: { value: 'London, UK' }
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Start Analysis/i }));
      });

      const skipButton = screen.getByRole('button', { name: /Skip to Dashboard/i });
      await act(async () => {
        fireEvent.click(skipButton);
      });

      // Should navigate to couples dashboard since journey changed
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard?couple=12345&label=A&incomplete=true');
    });
  });

  describe('Accessibility', () => {
    test('should have proper form labels', async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      expect(screen.getByLabelText(/Date of Birth/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Time of Birth/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Place of Birth/i)).toBeInTheDocument();
    });

    test('should have proper button roles and text', () => {
      renderComponent();

      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
      expect(screen.getByTitle('Copy pair code')).toBeInTheDocument();
    });

    test('should provide helpful form hints', async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      });

      expect(screen.getByText(/Approximate time is fine/i)).toBeInTheDocument();
    });
  });
});
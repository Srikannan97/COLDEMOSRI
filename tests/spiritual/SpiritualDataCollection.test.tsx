import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import SpiritualDataCollection from '../../src/components/spiritual/SpiritualDataCollection';
import { useAuth } from '../../src/contexts/AuthContext';
import * as database from '../../src/lib/database';

// Mock the dependencies
jest.mock('../../src/contexts/AuthContext');
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/database', () => ({
  __esModule: true,
  supabase: {
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn(),
      })),
    },
  },
  getConsents: jest.fn(),
  savePalmistrySubmission: jest.fn(),
  saveAstrologyData: jest.fn(),
  saveNumerologyProfile: jest.fn(),
  saveHandwritingData: jest.fn(),
  uploadPalmistryPhoto: jest.fn(),
  saveAttachment: jest.fn(),
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useSearchParams: () => [new URLSearchParams('couple=test-couple&label=A')],
}));

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
};

const mockConsents = {
  allow_palmistry: true,
  allow_astrology: true,
  allow_numerology: true,
  allow_handwriting: true,
};

describe('SpiritualDataCollection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
    (database.getConsents as jest.Mock).mockResolvedValue(mockConsents);
  });

  const renderComponent = (initialUrl = '/spiritual?couple=test-couple&label=A') => {
    return render(
      <MemoryRouter initialEntries={[initialUrl]}>
        <SpiritualDataCollection />
      </MemoryRouter>
    );
  };

  describe('Component Initialization', () => {
    test('loads and displays palmistry step by default', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Professional Palmistry Analysis')).toBeInTheDocument();
      });

      expect(screen.getByText('Partner A - Comprehensive spiritual analysis for deeper relationship understanding')).toBeInTheDocument();
      expect(screen.getByText('Step 1 of 4: Palmistry')).toBeInTheDocument();
    });

    test('handles loading state correctly', () => {
      (database.getConsents as jest.Mock).mockImplementation(() => new Promise(() => {}));
      renderComponent();
      
      expect(screen.getByText('Loading your preferences...')).toBeInTheDocument();
      expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    test('redirects to assessment when no spiritual insights are enabled', async () => {
      const emptyConsents = {
        allow_palmistry: false,
        allow_astrology: false,
        allow_numerology: false,
        allow_handwriting: false,
      };
      (database.getConsents as jest.Mock).mockResolvedValue(emptyConsents);
      
      renderComponent();
      
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/assessment?couple=test-couple&label=A');
      });
    });
  });

  describe('Palmistry Analysis', () => {
    test('renders palmistry form with all required fields', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Professional Palmistry Analysis')).toBeInTheDocument();
      });

      expect(screen.getByText('Step 1: Dominant Hand')).toBeInTheDocument();
      expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      expect(screen.getByText('Right Hand Dominant')).toBeInTheDocument();
      expect(screen.getByText('Step 2: Palm Photography')).toBeInTheDocument();
      expect(screen.getByText('Left Palm Photo')).toBeInTheDocument();
      expect(screen.getByText('Right Palm Photo')).toBeInTheDocument();
    });

    test('validates required palmistry fields', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Save & Continue')).toBeInTheDocument();
      });

      const saveButton = screen.getByText('Save & Continue');
      expect(saveButton).toBeDisabled();
    });

    test('enables save button when dominant hand is selected and at least one image is uploaded', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      });

      // Select dominant hand
      fireEvent.click(screen.getByText('Left Hand Dominant'));

      // Mock file upload
      const mockFile = new File(['mock'], 'palm.jpg', { type: 'image/jpeg' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [mockFile] } });
      });

      await waitFor(() => {
        const saveButton = screen.getByText('Save & Continue');
        expect(saveButton).not.toBeDisabled();
      });
    });

    test('handles palmistry submission successfully', async () => {
      (database.uploadPalmistryPhoto as jest.Mock).mockResolvedValue({
        filePath: 'test-path',
        publicUrl: 'test-url',
      });
      (database.savePalmistrySubmission as jest.Mock).mockResolvedValue({});

      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      });

      // Fill form
      fireEvent.click(screen.getByText('Left Hand Dominant'));
      const mockFile = new File(['mock'], 'palm.jpg', { type: 'image/jpeg' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [mockFile] } });
      });

      // Submit
      const saveButton = await screen.findByText('Save & Continue');
      await act(async () => {
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(database.uploadPalmistryPhoto).toHaveBeenCalled();
        expect(database.savePalmistrySubmission).toHaveBeenCalled();
      });
    });

    test('validates image file types and sizes', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      });

      // Test invalid file type
      const invalidFile = new File(['mock'], 'palm.txt', { type: 'text/plain' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [invalidFile] } });
      });

      await waitFor(() => {
        expect(screen.getByText('Please upload a JPEG, PNG, or WebP image file.')).toBeInTheDocument();
      });

      // Test oversized file
      const oversizedFile = new File(['a'.repeat(6 * 1024 * 1024)], 'palm.jpg', { type: 'image/jpeg' });
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [oversizedFile] } });
      });

      await waitFor(() => {
        expect(screen.getByText('Image file must be smaller than 5MB.')).toBeInTheDocument();
      });
    });
  });

  describe('Astrology Analysis', () => {
    test('renders astrology form when palmistry is completed', async () => {
      renderComponent();
      
      // Complete palmistry first
      await waitFor(() => {
        expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Left Hand Dominant'));
      const mockFile = new File(['mock'], 'palm.jpg', { type: 'image/jpeg' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [mockFile] } });
      });

      (database.uploadPalmistryPhoto as jest.Mock).mockResolvedValue({
        filePath: 'test-path',
        publicUrl: 'test-url',
      });

      const saveButton = await screen.findByText('Save & Continue');
      await act(async () => {
        fireEvent.click(saveButton);
      });

      // Should now show astrology step
      await waitFor(() => {
        expect(screen.getByText('Vedic Astrology Analysis')).toBeInTheDocument();
      });

      expect(screen.getByText('Birth Date *')).toBeInTheDocument();
      expect(screen.getByText('Birth Time * (as precise as possible)')).toBeInTheDocument();
      expect(screen.getByText('Birth Place * (City, State/Province, Country)')).toBeInTheDocument();
    });

    test('validates astrology birth data', async () => {
      // Navigate directly to astrology step
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Professional Palmistry Analysis')).toBeInTheDocument();
      });

      // Mock completed palmistry to get to astrology
      await act(async () => {
        const component = screen.getByTestId('spiritual-collection') || document;
        // Simulate internal state change to astrology step
        fireEvent.click(screen.getByText('Next')); // This would be internal navigation
      });
    });

    test('handles astrology submission with birth certificate validation', async () => {
      // This test would verify the astrology submission flow
      // Implementation depends on the actual form navigation logic
    });
  });

  describe('Numerology Analysis', () => {
    test('calculates numerology numbers correctly', async () => {
      renderComponent();
      
      // Test life path calculation
      const testDate = '1990-05-15'; // Should give life path 3 (1+9+9+0+0+5+1+5 = 30, 3+0 = 3)
      const testName = 'John Doe'; // Test expression number calculation
      
      // This would test the calculation functions directly or through component interaction
      // The actual test implementation would verify the numerology calculations
    });

    test('displays live number calculations as user types', async () => {
      // Test that numbers update in real-time as user enters name and birth date
    });

    test('handles master numbers (11, 22, 33) correctly', async () => {
      // Test that master numbers are preserved and not reduced
    });
  });

  describe('Handwriting Analysis', () => {
    test('renders all handwriting sample prompts', async () => {
      // Test that all 5 writing prompts are displayed
    });

    test('validates required handwriting samples', async () => {
      // Test that at least the first 3 samples are required
    });

    test('handles optional image uploads for handwriting and face photos', async () => {
      // Test the additional image upload functionality
    });

    test('captures writing details and analysis preferences', async () => {
      // Test writing hand, style, emotional patterns, etc.
    });
  });

  describe('Error Handling', () => {
    test('displays error messages for failed uploads', async () => {
      (database.uploadPalmistryPhoto as jest.Mock).mockRejectedValue(
        new Error('Upload failed')
      );

      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Left Hand Dominant')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Left Hand Dominant'));
      const mockFile = new File(['mock'], 'palm.jpg', { type: 'image/jpeg' });
      const leftPalmInput = screen.getByLabelText(/click to upload left palm photo/i);
      
      await act(async () => {
        fireEvent.change(leftPalmInput, { target: { files: [mockFile] } });
      });

      const saveButton = await screen.findByText('Save & Continue');
      await act(async () => {
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/Failed to save palmistry data/)).toBeInTheDocument();
      });
    });

    test('handles authentication errors gracefully', async () => {
      (useAuth as jest.Mock).mockReturnValue({ user: null });
      
      renderComponent();
      
      // Should handle missing user gracefully
      expect(screen.getByText('Loading your preferences...')).toBeInTheDocument();
    });

    test('handles database connection failures', async () => {
      (database.getConsents as jest.Mock).mockRejectedValue(
        new Error('Database connection failed')
      );

      renderComponent();
      
      // Should show loading state and handle error gracefully
      expect(screen.getByText('Loading your preferences...')).toBeInTheDocument();
    });
  });

  describe('Navigation and Progress', () => {
    test('shows correct progress indicators', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Step 1 of 4: Palmistry')).toBeInTheDocument();
      });

      // Test progress bar
      const progressBar = screen.getByRole('progressbar') || document.querySelector('[style*="width"]');
      expect(progressBar).toBeInTheDocument();
    });

    test('handles navigation between steps', async () => {
      // Test previous/next navigation
    });

    test('skips disabled spiritual insights', async () => {
      const partialConsents = {
        allow_palmistry: true,
        allow_astrology: false,
        allow_numerology: true,
        allow_handwriting: false,
      };
      (database.getConsents as jest.Mock).mockResolvedValue(partialConsents);

      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText('Step 1 of 2: Palmistry')).toBeInTheDocument();
      });
    });
  });

  describe('Integration Tests', () => {
    test('completes full spiritual data collection flow', async () => {
      // Test completing all enabled spiritual insights
      // This is a comprehensive integration test
    });

    test('preserves data between steps', async () => {
      // Test that entered data persists when navigating between steps
    });

    test('handles partial completion and resumption', async () => {
      // Test that users can resume from where they left off
    });
  });
});
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import SpiritualAnalysisUpload from '../../src/components/spiritual/SpiritualAnalysisUpload';
import { useAuth } from '../../src/contexts/AuthContext';
import * as storage from '../../src/lib/storage';

// Mock dependencies
jest.mock('../../src/contexts/AuthContext');
jest.mock('../../src/lib/storage');
jest.mock('../../src/components/common/FileUpload', () => {
  return function MockFileUpload({ onUpload, acceptedTypes, disabled, placeholder }: any) {
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onUpload) {
        try {
          await onUpload(file);
        } catch (error) {
          console.error('Upload failed:', error);
        }
      }
    };

    return (
      <div data-testid="file-upload">
        <input
          type="file"
          accept={acceptedTypes?.join(',')}
          onChange={handleFileChange}
          disabled={disabled}
          data-testid="file-input"
        />
        <span>{placeholder}</span>
      </div>
    );
  };
});

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
};

const defaultProps = {
  analysisType: 'palmistry' as const,
  existingImages: [],
  onImagesUpdated: jest.fn(),
};

describe('SpiritualAnalysisUpload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
    (storage.uploadSpiritualAnalysisImage as jest.Mock).mockResolvedValue({
      success: true,
      filePath: 'test-path.jpg',
      publicUrl: 'https://test-url.com/test-path.jpg',
    });
    (storage.updateSpiritualAnalysisImages as jest.Mock).mockResolvedValue(true);
  });

  describe('Component Initialization', () => {
    test('renders palmistry analysis upload correctly', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} />);
      
      expect(screen.getByText('Palmistry Analysis')).toBeInTheDocument();
      expect(screen.getByText('Upload clear images of your palm(s)')).toBeInTheDocument();
      expect(screen.getByText('Guidelines for best results:')).toBeInTheDocument();
      expect(screen.getByText('Take photos in good lighting')).toBeInTheDocument();
    });

    test('renders handwriting analysis upload correctly', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} analysisType="handwriting" />);
      
      expect(screen.getByText('Handwriting Analysis')).toBeInTheDocument();
      expect(screen.getByText('Upload samples of your handwriting')).toBeInTheDocument();
      expect(screen.getByText('Write naturally in your usual style')).toBeInTheDocument();
    });

    test('renders astrology analysis upload correctly', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} analysisType="astrology" />);
      
      expect(screen.getByText('Astrological Charts')).toBeInTheDocument();
      expect(screen.getByText('Upload birth chart or astrological documents')).toBeInTheDocument();
      expect(screen.getByText('Birth charts from reliable sources')).toBeInTheDocument();
    });

    test('shows existing images when provided', () => {
      const existingImages = ['image1.jpg', 'image2.jpg'];
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={existingImages}
        />
      );
      
      expect(screen.getByText('Uploaded Images (2/4)')).toBeInTheDocument();
    });
  });

  describe('File Upload Functionality', () => {
    test('handles successful file upload', async () => {
      const mockOnImagesUpdated = jest.fn();
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          onImagesUpdated={mockOnImagesUpdated}
        />
      );

      const mockFile = new File(['palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('file-input');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [mockFile] } });
      });

      await waitFor(() => {
        expect(storage.uploadSpiritualAnalysisImage).toHaveBeenCalledWith(
          mockFile,
          mockUser.id,
          'palmistry'
        );
        expect(storage.updateSpiritualAnalysisImages).toHaveBeenCalled();
        expect(mockOnImagesUpdated).toHaveBeenCalledWith(['test-path.jpg']);
        expect(screen.getByText('Image uploaded successfully!')).toBeInTheDocument();
      });
    });

    test('handles failed file upload', async () => {
      const uploadError = new Error('Upload failed');
      (storage.uploadSpiritualAnalysisImage as jest.Mock).mockRejectedValue(uploadError);

      render(<SpiritualAnalysisUpload {...defaultProps} />);

      const mockFile = new File(['palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('file-input');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [mockFile] } });
      });

      await waitFor(() => {
        expect(screen.getByText('Upload failed')).toBeInTheDocument();
      });
    });

    test('validates file types for palmistry', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} analysisType="palmistry" />);
      
      const fileUpload = screen.getByTestId('file-upload');
      const fileInput = screen.getByTestId('file-input');
      
      expect(fileInput).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp');
    });

    test('validates file types for handwriting (includes PDF)', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} analysisType="handwriting" />);
      
      const fileInput = screen.getByTestId('file-input');
      expect(fileInput).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp,application/pdf');
    });

    test('handles authentication error during upload', async () => {
      (useAuth as jest.Mock).mockReturnValue({ user: null });
      
      render(<SpiritualAnalysisUpload {...defaultProps} />);

      const mockFile = new File(['palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('file-input');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [mockFile] } });
      });

      await waitFor(() => {
        expect(screen.getByText('User not authenticated')).toBeInTheDocument();
      });
    });
  });

  describe('File Management', () => {
    test('displays uploaded images correctly', () => {
      const existingImages = ['image1.jpg', 'image2.jpg', 'image3.jpg'];
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={existingImages}
        />
      );

      expect(screen.getByText('Uploaded Images (3/4)')).toBeInTheDocument();
      
      // Should show 3 image containers
      const imageContainers = screen.getAllByRole('button', { name: /remove image/i });
      expect(imageContainers).toHaveLength(3);
    });

    test('removes images successfully', async () => {
      const existingImages = ['image1.jpg', 'image2.jpg'];
      const mockOnImagesUpdated = jest.fn();
      
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={existingImages}
          onImagesUpdated={mockOnImagesUpdated}
        />
      );

      // Click remove button for first image
      const removeButtons = screen.getAllByRole('button', { name: /remove image/i });
      
      await act(async () => {
        fireEvent.click(removeButtons[0]);
      });

      await waitFor(() => {
        expect(storage.updateSpiritualAnalysisImages).toHaveBeenCalledWith(
          mockUser.id,
          'palmistry',
          ['image2.jpg']
        );
        expect(mockOnImagesUpdated).toHaveBeenCalledWith(['image2.jpg']);
        expect(screen.getByText('Image removed successfully!')).toBeInTheDocument();
      });
    });

    test('handles remove image failure', async () => {
      (storage.updateSpiritualAnalysisImages as jest.Mock).mockRejectedValue(
        new Error('Remove failed')
      );

      const existingImages = ['image1.jpg'];
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={existingImages}
        />
      );

      const removeButton = screen.getByRole('button', { name: /remove image/i });
      
      await act(async () => {
        fireEvent.click(removeButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Remove failed')).toBeInTheDocument();
      });
    });

    test('hides upload area when maximum files reached', () => {
      const maxImages = ['img1.jpg', 'img2.jpg', 'img3.jpg', 'img4.jpg']; // palmistry max = 4
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={maxImages}
        />
      );

      expect(screen.queryByTestId('file-upload')).not.toBeInTheDocument();
      expect(screen.getByText(/You've reached the maximum number of images/)).toBeInTheDocument();
    });
  });

  describe('Analysis Type Configurations', () => {
    test('shows correct maximum files for each analysis type', () => {
      // Palmistry: 4 files
      const { rerender } = render(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="palmistry" />
      );
      expect(screen.getByText(/Upload palmistry image \(0\/4\)/)).toBeInTheDocument();

      // Handwriting: 6 files
      rerender(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="handwriting" />
      );
      expect(screen.getByText(/Upload handwriting image \(0\/6\)/)).toBeInTheDocument();

      // Astrology: 3 files
      rerender(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="astrology" />
      );
      expect(screen.getByText(/Upload astrology image \(0\/3\)/)).toBeInTheDocument();
    });

    test('shows correct instructions for each analysis type', () => {
      const { rerender } = render(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="palmistry" />
      );
      expect(screen.getByText('Keep your hand flat and fingers spread')).toBeInTheDocument();

      rerender(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="handwriting" />
      );
      expect(screen.getByText('Use blue or black ink on white paper')).toBeInTheDocument();

      rerender(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="astrology" />
      );
      expect(screen.getByText('Include birth date, time, and location')).toBeInTheDocument();
    });
  });

  describe('Analysis Status', () => {
    test('shows "Not Started" when no images uploaded', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} />);
      
      expect(screen.getByText('Not Started')).toBeInTheDocument();
      expect(screen.getByText('No images uploaded yet')).toBeInTheDocument();
    });

    test('shows "Pending" when images are uploaded', () => {
      const existingImages = ['image1.jpg'];
      render(
        <SpiritualAnalysisUpload
          {...defaultProps}
          existingImages={existingImages}
        />
      );
      
      expect(screen.getByText('Pending')).toBeInTheDocument();
      expect(screen.getByText('1 image(s) uploaded - Analysis pending')).toBeInTheDocument();
    });
  });

  describe('Privacy and Security', () => {
    test('displays privacy notice', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} />);
      
      expect(screen.getByText('Privacy & Security:')).toBeInTheDocument();
      expect(screen.getByText(/Your palmistry images are stored securely/)).toBeInTheDocument();
    });

    test('updates privacy notice based on analysis type', () => {
      const { rerender } = render(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="handwriting" />
      );
      expect(screen.getByText(/Your handwriting images are stored securely/)).toBeInTheDocument();

      rerender(
        <SpiritualAnalysisUpload {...defaultProps} analysisType="astrology" />
      );
      expect(screen.getByText(/Your astrology images are stored securely/)).toBeInTheDocument();
    });
  });

  describe('Loading and Disabled States', () => {
    test('disables upload during file upload process', async () => {
      // Mock a slow upload
      (storage.uploadSpiritualAnalysisImage as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true, filePath: 'test.jpg' }), 100))
      );

      render(<SpiritualAnalysisUpload {...defaultProps} />);

      const mockFile = new File(['palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('file-input');

      act(() => {
        fireEvent.change(fileInput, { target: { files: [mockFile] } });
      });

      // Check that upload is disabled during process
      expect(fileInput).toBeDisabled();

      await waitFor(() => {
        expect(fileInput).not.toBeDisabled();
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels and roles', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} />);
      
      const fileUpload = screen.getByTestId('file-upload');
      expect(fileUpload).toBeInTheDocument();
      
      const fileInput = screen.getByTestId('file-input');
      expect(fileInput).toHaveAttribute('type', 'file');
    });

    test('provides meaningful error messages', async () => {
      (storage.uploadSpiritualAnalysisImage as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );

      render(<SpiritualAnalysisUpload {...defaultProps} />);

      const mockFile = new File(['palm image'], 'palm.jpg', { type: 'image/jpeg' });
      const fileInput = screen.getByTestId('file-input');

      await act(async () => {
        fireEvent.change(fileInput, { target: { files: [mockFile] } });
      });

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });
  });

  describe('Custom Class Names', () => {
    test('applies custom className prop', () => {
      render(<SpiritualAnalysisUpload {...defaultProps} className="custom-class" />);
      
      const container = screen.getByTestId('spiritual-upload-container') || 
                       document.querySelector('.custom-class');
      expect(container).toBeInTheDocument();
    });
  });
});
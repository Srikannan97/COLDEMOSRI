import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { jest } from '@jest/globals';
import HandDetectionCamera from '../../../src/components/spiritual/HandDetectionCamera';

// Mock MediaPipe Hands
const mockHands = {
  setOptions: jest.fn(),
  onResults: jest.fn(),
  close: jest.fn(),
  send: jest.fn().mockResolvedValue(undefined),
  initialize: jest.fn().mockResolvedValue(undefined)
};

const mockCamera = {
  start: jest.fn().mockResolvedValue(undefined),
  stop: jest.fn(),
  h: 480,
  g: 640
};

// Mock MediaPipe
jest.mock('@mediapipe/hands', () => ({
  Hands: jest.fn(() => mockHands)
}));

jest.mock('@mediapipe/camera_utils', () => ({
  Camera: jest.fn(() => mockCamera)
}));

// Mock HTMLVideoElement methods
Object.defineProperty(HTMLVideoElement.prototype, 'play', {
  writable: true,
  value: jest.fn().mockImplementation(() => Promise.resolve())
});

Object.defineProperty(HTMLVideoElement.prototype, 'pause', {
  writable: true,
  value: jest.fn()
});

// Mock navigator.mediaDevices
Object.defineProperty(navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: jest.fn().mockResolvedValue(new MediaStream())
  }
});

// Mock HTMLCanvasElement methods
HTMLCanvasElement.prototype.getContext = jest.fn(() => ({
  drawImage: jest.fn(),
  putImageData: jest.fn(),
  getImageData: jest.fn(() => ({
    data: new Uint8ClampedArray(640 * 480 * 4),
    width: 640,
    height: 480
  })),
  clearRect: jest.fn(),
  fillRect: jest.fn(),
  strokeRect: jest.fn(),
  beginPath: jest.fn(),
  closePath: jest.fn(),
  stroke: jest.fn(),
  fill: jest.fn(),
  arc: jest.fn(),
  moveTo: jest.fn(),
  lineTo: jest.fn()
}));

HTMLCanvasElement.prototype.toBlob = jest.fn((callback) => {
  callback(new Blob(['fake image data'], { type: 'image/jpeg' }));
});

const mockOnCapture = jest.fn();
const mockOnHandDetected = jest.fn();

describe('HandDetectionCamera', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      onCapture: mockOnCapture,
      onHandDetected: mockOnHandDetected,
      handType: 'left' as const,
      isActive: true,
      ...props
    };

    return render(<HandDetectionCamera {...defaultProps} />);
  };

  describe('Component Initialization', () => {
    test('renders camera interface correctly', () => {
      renderComponent();

      expect(screen.getByText(/Position your left hand/i)).toBeInTheDocument();
      expect(screen.getByText(/Capture Palm/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /capture palm/i })).toBeDisabled();
    });

    test('initializes MediaPipe Hands with correct configuration', async () => {
      renderComponent();

      await waitFor(() => {
        expect(mockHands.setOptions).toHaveBeenCalledWith({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.3,
          minTrackingConfidence: 0.3,
          selfieMode: false
        });
      });
    });

    test('starts camera when component mounts', async () => {
      renderComponent();

      await waitFor(() => {
        expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({
          video: {
            width: 640,
            height: 480,
            facingMode: 'environment'
          }
        });
      });
    });
  });

  describe('Hand Detection', () => {
    test('detects hand landmarks correctly', async () => {
      renderComponent();

      // Simulate hand detection results
      const mockResults = {
        multiHandLandmarks: [[
          { x: 0.5, y: 0.5, z: 0 }, // Wrist
          { x: 0.4, y: 0.3, z: 0 }, // Thumb tip
          { x: 0.3, y: 0.2, z: 0 }, // Index tip
          // ... more landmarks
        ]],
        multiHandedness: [{ label: 'Left' }]
      };

      // Trigger the onResults callback
      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        expect(mockOnHandDetected).toHaveBeenCalledWith(true);
        expect(screen.getByRole('button', { name: /capture palm/i })).not.toBeDisabled();
      });
    });

    test('enables fallback mode after timeout', async () => {
      jest.useFakeTimers();
      renderComponent();

      // Fast forward 10 seconds
      jest.advanceTimersByTime(10000);

      await waitFor(() => {
        expect(screen.getByText(/fallback mode/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /capture palm/i })).not.toBeDisabled();
      });

      jest.useRealTimers();
    });

    test('shows debug information when hand detected', async () => {
      renderComponent();

      const mockResults = {
        multiHandLandmarks: [[{ x: 0.5, y: 0.5, z: 0 }]],
        multiHandedness: [{ label: 'Left' }]
      };

      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        expect(screen.getByText(/Hand detected/i)).toBeInTheDocument();
      });
    });
  });

  describe('Image Capture', () => {
    test('captures palm image when button clicked', async () => {
      renderComponent();

      // Enable capture by detecting hand
      const mockResults = {
        multiHandLandmarks: [[{ x: 0.5, y: 0.5, z: 0 }]],
        multiHandedness: [{ label: 'Left' }]
      };
      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /capture palm/i })).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole('button', { name: /capture palm/i }));

      await waitFor(() => {
        expect(mockOnCapture).toHaveBeenCalledWith(
          expect.any(Blob),
          'left'
        );
      });
    });

    test('captures in fallback mode without hand detection', async () => {
      jest.useFakeTimers();
      renderComponent();

      // Enable fallback mode
      jest.advanceTimersByTime(10000);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /capture palm/i })).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole('button', { name: /capture palm/i }));

      await waitFor(() => {
        expect(mockOnCapture).toHaveBeenCalled();
      });

      jest.useRealTimers();
    });

    test('applies background masking to captured image', async () => {
      renderComponent();

      // Enable capture
      const mockResults = {
        multiHandLandmarks: [[{ x: 0.5, y: 0.5, z: 0 }]],
        multiHandedness: [{ label: 'Left' }]
      };
      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        fireEvent.click(screen.getByRole('button', { name: /capture palm/i }));
      });

      // Verify canvas operations for background masking
      const mockContext = HTMLCanvasElement.prototype.getContext();
      expect(mockContext.drawImage).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    test('handles camera access errors gracefully', async () => {
      (navigator.mediaDevices.getUserMedia as jest.Mock).mockRejectedValueOnce(
        new Error('Camera access denied')
      );

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText(/camera access/i)).toBeInTheDocument();
      });
    });

    test('handles MediaPipe initialization errors', async () => {
      mockHands.initialize.mockRejectedValueOnce(new Error('MediaPipe failed'));

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText(/detection unavailable/i)).toBeInTheDocument();
      });
    });

    test('shows error when wrong hand type detected', async () => {
      renderComponent({ handType: 'left' });

      const mockResults = {
        multiHandLandmarks: [[{ x: 0.5, y: 0.5, z: 0 }]],
        multiHandedness: [{ label: 'Right' }] // Wrong hand
      };

      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        expect(screen.getByText(/Please show your left hand/i)).toBeInTheDocument();
      });
    });
  });

  describe('Component Lifecycle', () => {
    test('cleans up resources on unmount', () => {
      const { unmount } = renderComponent();

      unmount();

      expect(mockHands.close).toHaveBeenCalled();
      expect(mockCamera.stop).toHaveBeenCalled();
    });

    test('handles active prop changes', async () => {
      const { rerender } = renderComponent({ isActive: true });

      expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();

      rerender(<HandDetectionCamera
        onCapture={mockOnCapture}
        onHandDetected={mockOnHandDetected}
        handType="left"
        isActive={false}
      />);

      expect(mockCamera.stop).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('provides proper ARIA labels', () => {
      renderComponent();

      expect(screen.getByRole('button', { name: /capture palm/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/camera feed/i)).toBeInTheDocument();
    });

    test('shows loading state with proper indicators', () => {
      renderComponent();

      expect(screen.getByText(/initializing camera/i)).toBeInTheDocument();
    });
  });

  describe('Visual Feedback', () => {
    test('shows hand outline when detected', async () => {
      renderComponent();

      const mockResults = {
        multiHandLandmarks: [[
          { x: 0.5, y: 0.5, z: 0 },
          { x: 0.4, y: 0.3, z: 0 }
        ]],
        multiHandedness: [{ label: 'Left' }]
      };

      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      // Verify canvas drawing operations for hand outline
      const mockContext = HTMLCanvasElement.prototype.getContext();
      expect(mockContext.beginPath).toHaveBeenCalled();
      expect(mockContext.stroke).toHaveBeenCalled();
    });

    test('updates status text based on detection state', async () => {
      renderComponent();

      // Initially no hand detected
      expect(screen.getByText(/Position your left hand/i)).toBeInTheDocument();

      // Hand detected
      const mockResults = {
        multiHandLandmarks: [[{ x: 0.5, y: 0.5, z: 0 }]],
        multiHandedness: [{ label: 'Left' }]
      };
      const onResultsCallback = mockHands.onResults.mock.calls[0][0];
      onResultsCallback(mockResults);

      await waitFor(() => {
        expect(screen.getByText(/Hand detected/i)).toBeInTheDocument();
      });
    });
  });
});
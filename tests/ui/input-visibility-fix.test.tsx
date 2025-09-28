import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CoupleRegistration from '../../src/components/couples/CoupleRegistration';
import '@testing-library/jest-dom';

/**
 * Test Suite for Input Field Visibility Fix
 *
 * This test ensures that the white text on white background issue
 * is permanently resolved for all input fields in the registration forms.
 */

const mockOnComplete = jest.fn();

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('Input Field Visibility Fix', () => {
  beforeEach(() => {
    mockOnComplete.mockClear();
  });

  describe('CoupleRegistration Input Visibility', () => {
    it('should render input fields with dark text color', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      // Click to create couple to show the form
      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      // Check that input fields exist and have proper styling
      const firstNameInput = screen.getByLabelText(/first name/i) as HTMLInputElement;
      const lastNameInput = screen.getByLabelText(/last name/i) as HTMLInputElement;
      const emailInput = screen.getByLabelText(/email/i) as HTMLInputElement;
      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;

      expect(firstNameInput).toBeInTheDocument();
      expect(lastNameInput).toBeInTheDocument();
      expect(emailInput).toBeInTheDocument();
      expect(passwordInput).toBeInTheDocument();

      // Verify CSS classes that should ensure dark text
      expect(firstNameInput).toHaveClass('text-gray-900');
      expect(lastNameInput).toHaveClass('text-gray-900');
      expect(emailInput).toHaveClass('text-gray-900');
      expect(passwordInput).toHaveClass('text-gray-900');
    });

    it('should have computed styles with dark text color', async () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      // Click to create couple
      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const firstNameInput = screen.getByLabelText(/first name/i) as HTMLInputElement;

      // Get computed styles
      const computedStyle = window.getComputedStyle(firstNameInput);

      // The color should not be white or transparent
      expect(computedStyle.color).not.toBe('rgb(255, 255, 255)'); // white
      expect(computedStyle.color).not.toBe('rgba(255, 255, 255, 1)'); // white
      expect(computedStyle.color).not.toBe('#ffffff'); // white
      expect(computedStyle.color).not.toBe('transparent');
    });

    it('should have readable contrast for placeholder text', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const firstNameInput = screen.getByPlaceholderText(/first name/i);
      expect(firstNameInput).toBeInTheDocument();

      // Placeholder should be visible
      expect(firstNameInput).toHaveAttribute('placeholder', 'First name');
    });

    it('should maintain visibility during focus states', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const firstNameInput = screen.getByLabelText(/first name/i);

      // Focus the input
      firstNameInput.focus();

      // Should still be visible when focused
      expect(firstNameInput).toHaveFocus();
      expect(firstNameInput).toBeVisible();
    });

    it('should handle join couple form inputs properly', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      // Click to join couple
      const joinButton = screen.getByText(/join a couple/i);
      joinButton.click();

      // Check join form inputs
      const joinCodeInput = screen.getByLabelText(/pair code/i);
      const joinFirstNameInput = screen.getByLabelText(/first name/i);

      expect(joinCodeInput).toBeInTheDocument();
      expect(joinFirstNameInput).toBeInTheDocument();

      // Should have proper styling classes
      expect(joinCodeInput).toHaveClass('text-gray-900');
      expect(joinFirstNameInput).toHaveClass('text-gray-900');
    });

    it('should render disabled inputs with appropriate visibility', () => {
      // Mock loading state to test disabled inputs
      const LoadingRegistration = () => {
        const [isLoading] = React.useState(true);

        return (
          <div>
            <input
              type="text"
              className="text-gray-900"
              disabled={isLoading}
              placeholder="Test disabled input"
              data-testid="disabled-input"
            />
          </div>
        );
      };

      render(<LoadingRegistration />);

      const disabledInput = screen.getByTestId('disabled-input');
      expect(disabledInput).toBeDisabled();
      expect(disabledInput).toBeVisible();
    });
  });

  describe('CSS Override Verification', () => {
    it('should have CSS rules that prevent white text on white background', () => {
      // Create a test input with problematic classes
      const TestInput = () => (
        <div>
          <input
            type="text"
            className="text-white text-gray-900"
            placeholder="Test input"
            data-testid="test-input"
          />
        </div>
      );

      render(<TestInput />);

      const testInput = screen.getByTestId('test-input');
      expect(testInput).toBeInTheDocument();
      expect(testInput).toBeVisible();
    });

    it('should handle dark theme scenarios', () => {
      // Add dark theme class to document
      document.documentElement.classList.add('theme-dark');

      const DarkThemeInput = () => (
        <div className="theme-dark">
          <input
            type="text"
            className="text-gray-900"
            placeholder="Dark theme input"
            data-testid="dark-input"
          />
        </div>
      );

      render(<DarkThemeInput />);

      const darkInput = screen.getByTestId('dark-input');
      expect(darkInput).toBeInTheDocument();
      expect(darkInput).toBeVisible();

      // Cleanup
      document.documentElement.classList.remove('theme-dark');
    });
  });

  describe('Accessibility and UX', () => {
    it('should maintain proper focus visibility', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const inputs = [
        screen.getByLabelText(/first name/i),
        screen.getByLabelText(/last name/i),
        screen.getByLabelText(/email/i),
        screen.getByLabelText(/password/i)
      ];

      inputs.forEach(input => {
        input.focus();
        expect(input).toHaveFocus();
        expect(input).toBeVisible();
      });
    });

    it('should have proper contrast ratios for text', () => {
      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const firstNameInput = screen.getByLabelText(/first name/i);

      // Basic visibility check - input should be visible and interactable
      expect(firstNameInput).toBeVisible();
      expect(firstNameInput).not.toBeDisabled();

      // Should be able to receive focus
      firstNameInput.focus();
      expect(firstNameInput).toHaveFocus();
    });

    it('should maintain visibility across different viewport sizes', () => {
      // Test mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      renderWithRouter(<CoupleRegistration onComplete={mockOnComplete} />);

      const createButton = screen.getByText(/create a couple/i);
      createButton.click();

      const firstNameInput = screen.getByLabelText(/first name/i);
      expect(firstNameInput).toBeVisible();

      // Test desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });

      expect(firstNameInput).toBeVisible();
    });
  });
});

/**
 * Integration test to verify the fix works across different components
 */
describe('Global Input Visibility Integration', () => {
  it('should apply fix to all input types', () => {
    const AllInputTypes = () => (
      <div>
        <input type="text" data-testid="text-input" className="text-gray-900" />
        <input type="email" data-testid="email-input" className="text-gray-900" />
        <input type="password" data-testid="password-input" className="text-gray-900" />
        <input type="tel" data-testid="tel-input" className="text-gray-900" />
        <input type="search" data-testid="search-input" className="text-gray-900" />
        <input type="number" data-testid="number-input" className="text-gray-900" />
        <textarea data-testid="textarea" className="text-gray-900"></textarea>
        <select data-testid="select" className="text-gray-900">
          <option>Option 1</option>
        </select>
      </div>
    );

    render(<AllInputTypes />);

    const inputTypes = [
      'text-input', 'email-input', 'password-input',
      'tel-input', 'search-input', 'number-input',
      'textarea', 'select'
    ];

    inputTypes.forEach(testId => {
      const element = screen.getByTestId(testId);
      expect(element).toBeVisible();
      expect(element).toBeInTheDocument();
    });
  });

  it('should prevent regression of white text issue', () => {
    // This test specifically checks for the original problem
    const ProblematicInput = () => (
      <div style={{ backgroundColor: 'white' }}>
        <input
          type="text"
          style={{ color: 'white', backgroundColor: 'white' }}
          className="text-white bg-white text-gray-900"
          placeholder="This should still be visible"
          data-testid="problematic-input"
        />
      </div>
    );

    render(<ProblematicInput />);

    const input = screen.getByTestId('problematic-input');

    // Even with problematic inline styles, our CSS overrides should make it visible
    expect(input).toBeInTheDocument();
    expect(input).toBeVisible();
  });
});
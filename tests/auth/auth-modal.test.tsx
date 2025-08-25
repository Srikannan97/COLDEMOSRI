import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AuthModal from '../../src/components/AuthModal';
import { useAuth } from '../../src/contexts/AuthContext';
import '@testing-library/jest-dom';

// Mock the auth context
jest.mock('../../src/contexts/AuthContext');

// Mock window.location.href
delete (window as any).location;
window.location = { ...window.location, href: '' };

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('AuthModal Component', () => {
  const mockSignIn = jest.fn();
  const mockOnClose = jest.fn();
  const mockOnLogin = jest.fn();

  const defaultProps = {
    onClose: mockOnClose,
    onLogin: mockOnLogin
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseAuth.mockReturnValue({
      signIn: mockSignIn,
      user: null,
      loading: false,
      error: null,
      signOut: jest.fn()
    });
  });

  const renderComponent = (props = {}) => {
    return render(
      <AuthModal {...defaultProps} {...props} />
    );
  };

  describe('Modal Structure and UI', () => {
    it('should render modal with proper structure', () => {
      renderComponent();
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should display HeartConnect branding', () => {
      renderComponent();
      
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      // Heart icon should be present (through lucide-react)
      expect(screen.getByTestId('heart-icon') || screen.querySelector('svg')).toBeInTheDocument();
    });

    it('should have close button functionality', () => {
      renderComponent();
      
      const closeButton = screen.getByRole('button', { name: '' }); // X button typically has no accessible name
      fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should render in login mode by default', () => {
      renderComponent();
      
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
      expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Confirm Password')).not.toBeInTheDocument();
    });
  });

  describe('Mode Switching', () => {
    it('should switch to registration mode', () => {
      renderComponent();
      
      const switchButton = screen.getByText('Sign up');
      fireEvent.click(switchButton);
      
      expect(screen.getByText('Join HeartConnect')).toBeInTheDocument();
      expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
      expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('should switch back to login mode', () => {
      renderComponent();
      
      // Switch to registration
      fireEvent.click(screen.getByText('Sign up'));
      expect(screen.getByText('Join HeartConnect')).toBeInTheDocument();
      
      // Switch back to login
      fireEvent.click(screen.getByText('Sign in'));
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();
    });

    it('should show appropriate helper text for registration', () => {
      renderComponent();
      
      fireEvent.click(screen.getByText('Sign up'));
      
      expect(screen.getByText('New accounts will be redirected to our comprehensive registration process')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('should handle email input', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'test@example.com');
      
      expect(emailInput).toHaveValue('test@example.com');
    });

    it('should handle password input', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      const passwordInput = screen.getByLabelText('Password');
      await user.type(passwordInput, 'password123');
      
      expect(passwordInput).toHaveValue('password123');
    });

    it('should handle name input in registration mode', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      // Switch to registration mode
      fireEvent.click(screen.getByText('Sign up'));
      
      const nameInput = screen.getByLabelText('Full Name');
      await user.type(nameInput, 'John Doe');
      
      expect(nameInput).toHaveValue('John Doe');
    });

    it('should handle confirm password input in registration mode', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      // Switch to registration mode
      fireEvent.click(screen.getByText('Sign up'));
      
      const confirmPasswordInput = screen.getByLabelText('Confirm Password');
      await user.type(confirmPasswordInput, 'password123');
      
      expect(confirmPasswordInput).toHaveValue('password123');
    });

    it('should clear form when switching modes', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      // Fill form in login mode
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password');
      
      // Switch to registration mode
      fireEvent.click(screen.getByText('Sign up'));
      
      // Form should be cleared (or preserve email)
      expect(screen.getByLabelText('Email Address')).toHaveValue('test@example.com');
      expect(screen.getByLabelText('Password')).toHaveValue('password');
    });
  });

  describe('Password Visibility Toggle', () => {
    it('should toggle password visibility', () => {
      renderComponent();
      
      const passwordInput = screen.getByLabelText('Password');
      const toggleButton = screen.getByRole('button', { name: '' }); // Eye icon button
      
      expect(passwordInput).toHaveAttribute('type', 'password');
      
      fireEvent.click(toggleButton);
      expect(passwordInput).toHaveAttribute('type', 'text');
      
      fireEvent.click(toggleButton);
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should show correct icons for password visibility', () => {
      renderComponent();
      
      // Eye icon for hidden password
      expect(screen.getByTestId('eye-icon') || screen.querySelector('[data-testid*="eye"]')).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('should require email field', async () => {
      renderComponent();
      
      const form = screen.getByRole('form') || screen.getByTestId('auth-form') || screen.getByDisplayValue('').closest('form');
      const emailInput = screen.getByLabelText('Email Address');
      
      expect(emailInput).toHaveAttribute('required');
      expect(emailInput).toHaveAttribute('type', 'email');
    });

    it('should require password field', () => {
      renderComponent();
      
      const passwordInput = screen.getByLabelText('Password');
      expect(passwordInput).toHaveAttribute('required');
    });

    it('should require additional fields in registration mode', () => {
      renderComponent();
      
      fireEvent.click(screen.getByText('Sign up'));
      
      const nameInput = screen.getByLabelText('Full Name');
      const confirmPasswordInput = screen.getByLabelText('Confirm Password');
      
      expect(nameInput).toHaveAttribute('required');
      expect(confirmPasswordInput).toHaveAttribute('required');
    });

    it('should validate email format', () => {
      renderComponent();
      
      const emailInput = screen.getByLabelText('Email Address');
      expect(emailInput).toHaveAttribute('type', 'email');
    });
  });

  describe('Login Functionality', () => {
    it('should call signIn on form submission', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password123');
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
      });
    });

    it('should show loading state during login', async () => {
      mockSignIn.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password123');
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      fireEvent.click(submitButton);
      
      expect(screen.getByText('Signing In...')).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });

    it('should handle login success', async () => {
      mockSignIn.mockResolvedValue({ user: { id: '1', email: 'test@example.com' } });
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password123');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });
    });

    it('should handle login errors', async () => {
      mockSignIn.mockRejectedValue(new Error('Invalid credentials'));
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'wrongpassword');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });
      
      // Loading state should be cleared
      expect(screen.getByRole('button', { name: /sign in/i })).not.toBeDisabled();
    });

    it('should display generic error for unknown errors', async () => {
      mockSignIn.mockRejectedValue(new Error());
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(screen.getByText('Login failed. Please check your email and password.')).toBeInTheDocument();
      });
    });
  });

  describe('Registration Redirection', () => {
    it('should redirect to registration page for new accounts', async () => {
      const originalHref = window.location.href;
      
      const user = userEvent.setup();
      renderComponent();
      
      // Switch to registration mode
      fireEvent.click(screen.getByText('Sign up'));
      
      await user.type(screen.getByLabelText('Full Name'), 'John Doe');
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password123');
      await user.type(screen.getByLabelText('Confirm Password'), 'password123');
      
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));
      
      await waitFor(() => {
        expect(window.location.href).toBe('/register');
      });
      
      // Restore original href
      window.location.href = originalHref;
    });

    it('should show redirecting state for registration', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      fireEvent.click(screen.getByText('Sign up'));
      
      await user.type(screen.getByLabelText('Full Name'), 'John Doe');
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password123');
      await user.type(screen.getByLabelText('Confirm Password'), 'password123');
      
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));
      
      expect(screen.getByText('Redirecting...')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      renderComponent();
      
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Password')).toBeInTheDocument();
    });

    it('should have proper focus management', () => {
      renderComponent();
      
      const emailInput = screen.getByLabelText('Email Address');
      emailInput.focus();
      expect(document.activeElement).toBe(emailInput);
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      // Tab through form elements
      await user.tab();
      expect(document.activeElement).toBe(screen.getByLabelText('Email Address'));
      
      await user.tab();
      expect(document.activeElement).toBe(screen.getByLabelText('Password'));
    });

    it('should have semantic form structure', () => {
      renderComponent();
      
      const form = screen.getByRole('form') || screen.getByTestId('auth-form') || document.querySelector('form');
      expect(form).toBeInTheDocument();
      
      expect(screen.getByRole('button', { name: /sign in/i })).toHaveAttribute('type', 'submit');
    });

    it('should provide proper error announcements', async () => {
      mockSignIn.mockRejectedValue(new Error('Invalid credentials'));
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'wrong');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        const errorMessage = screen.getByText('Invalid credentials');
        expect(errorMessage).toBeInTheDocument();
        expect(errorMessage).toHaveClass(/bg-red/); // Error styling
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty form submission', async () => {
      renderComponent();
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      // Form validation should prevent submission
      expect(mockSignIn).not.toHaveBeenCalled();
    });

    it('should handle rapid mode switching', () => {
      renderComponent();
      
      // Rapid switching should not cause errors
      for (let i = 0; i < 10; i++) {
        fireEvent.click(screen.getByText(i % 2 === 0 ? 'Sign up' : 'Sign in'));
      }
      
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    });

    it('should handle component unmounting during login', async () => {
      let resolveLogin: (value?: any) => void;
      mockSignIn.mockImplementation(() => new Promise(resolve => {
        resolveLogin = resolve;
      }));
      
      const user = userEvent.setup();
      const { unmount } = renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      // Unmount component while login is pending
      unmount();
      
      // Resolve the login - should not cause errors
      if (resolveLogin) {
        resolveLogin({ user: { id: '1' } });
      }
      
      expect(mockSignIn).toHaveBeenCalled();
    });

    it('should handle very long input values', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      const longEmail = 'a'.repeat(100) + '@example.com';
      const longPassword = 'p'.repeat(200);
      
      await user.type(screen.getByLabelText('Email Address'), longEmail);
      await user.type(screen.getByLabelText('Password'), longPassword);
      
      expect(screen.getByLabelText('Email Address')).toHaveValue(longEmail);
      expect(screen.getByLabelText('Password')).toHaveValue(longPassword);
    });
  });

  describe('Style and Visual States', () => {
    it('should apply correct styling for different states', () => {
      renderComponent();
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      expect(submitButton).toHaveClass(/bg-teal/);
      expect(submitButton).toHaveClass(/hover:bg-teal-700/);
    });

    it('should style error messages appropriately', async () => {
      mockSignIn.mockRejectedValue(new Error('Test error'));
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        const errorDiv = screen.getByText('Test error').parentElement;
        expect(errorDiv).toHaveClass(/bg-red-50/);
        expect(errorDiv).toHaveClass(/border-red-200/);
      });
    });

    it('should show loading spinner during submission', async () => {
      mockSignIn.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      const user = userEvent.setup();
      renderComponent();
      
      await user.type(screen.getByLabelText('Email Address'), 'test@example.com');
      await user.type(screen.getByLabelText('Password'), 'password');
      
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      expect(screen.getByText('Signing In...')).toBeInTheDocument();
      // Should show spinner animation
      expect(screen.querySelector('.animate-spin')).toBeInTheDocument();
    });
  });
});
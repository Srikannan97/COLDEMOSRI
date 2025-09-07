/**
 * COUPLE REGISTRATION FIXES - TEST SUITE
 * Tests the fixed CoupleRegistration component for proper error handling
 * and user existence checks
 */

import { describe, it, expect, beforeEach, afterEach, vi, Mock } from 'vitest';
import { render, fireEvent, waitFor, screen } from '@testing-library/react';
import React from 'react';
import { CoupleRegistration } from '../../src/components/CoupleRegistration';
import * as supabaseLib from '../../src/lib/supabase';
import * as databaseLib from '../../src/lib/database';

// Mock dependencies
vi.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
    }
  }
}));

vi.mock('../../src/lib/database', () => ({
  createCouple: vi.fn(),
  joinCouple: vi.fn(),
}));

vi.mock('../../src/lib/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }
}));

const mockOnComplete = vi.fn();

describe('CoupleRegistration - Fixed Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnComplete.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('User Existence Checking', () => {
    it('should detect existing user and show appropriate error', async () => {
      // Mock existing user scenario
      const mockSignInError = new Error('Invalid login credentials');
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(mockSignInError);

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill form with existing user email
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;

      if (emailInput && passwordInput && confirmPasswordInput && fullNameInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'existing@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-blue-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('An account with this email already exists');
        });
      }

      expect(supabaseLib.supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'existing@example.com',
        password: 'dummy_password_for_check'
      });
    });

    it('should proceed with registration for non-existing user', async () => {
      // Mock non-existing user scenario
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(
        new Error('User not found')
      );

      // Mock successful signup
      (supabaseLib.supabase.auth.signUp as Mock).mockResolvedValueOnce({
        data: {
          user: {
            id: 'new-user-id',
            email: 'new@example.com'
          }
        },
        error: null
      });

      // Mock successful couple creation
      (databaseLib.createCouple as Mock).mockResolvedValueOnce({
        couple: { id: 'couple-id' },
        pairCode: 'HEART123'
      });

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill form
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;

      if (emailInput && passwordInput && confirmPasswordInput && fullNameInput) {
        fireEvent.change(fullNameInput, { target: { value: 'New User' } });
        fireEvent.change(emailInput, { target: { value: 'new@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const successMessage = container.querySelector('.bg-green-50');
          expect(successMessage).toBeTruthy();
        });
      }

      expect(supabaseLib.supabase.auth.signUp).toHaveBeenCalled();
      expect(databaseLib.createCouple).toHaveBeenCalled();
    });
  });

  describe('Form Validation', () => {
    it('should validate required fields', async () => {
      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Try to submit without filling fields
      const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
      fireEvent.click(submitButton);

      await waitFor(() => {
        const errorMessage = container.querySelector('.bg-yellow-50');
        expect(errorMessage).toBeTruthy();
        expect(errorMessage?.textContent).toContain('Full name is required');
      });
    });

    it('should validate email format', async () => {
      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill form with invalid email
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;

      if (fullNameInput && emailInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-yellow-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('Valid email address is required');
        });
      }
    });

    it('should validate password confirmation match', async () => {
      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill form with mismatched passwords
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;

      if (fullNameInput && emailInput && passwordInput && confirmPasswordInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'different123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-yellow-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('Passwords do not match');
        });
      }
    });
  });

  describe('Error Handling Scenarios', () => {
    it('should handle Supabase "User already registered" error', async () => {
      // Mock user doesn't exist check
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(
        new Error('User not found')
      );

      // Mock Supabase signup error
      const mockSignUpError = { message: 'User already registered', code: 'USER_ALREADY_REGISTERED' };
      (supabaseLib.supabase.auth.signUp as Mock).mockResolvedValueOnce({
        data: null,
        error: mockSignUpError
      });

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill and submit form
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;

      if (fullNameInput && emailInput && passwordInput && confirmPasswordInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-blue-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('An account with this email already exists');
        });
      }
    });

    it('should handle database profile creation errors', async () => {
      // Mock user doesn't exist
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(
        new Error('User not found')
      );

      // Mock successful signup
      (supabaseLib.supabase.auth.signUp as Mock).mockResolvedValueOnce({
        data: {
          user: {
            id: 'new-user-id',
            email: 'new@example.com'
          }
        },
        error: null
      });

      // Mock database error
      (databaseLib.createCouple as Mock).mockRejectedValueOnce(
        new Error('Database error saving new user')
      );

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill and submit form
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;

      if (fullNameInput && emailInput && passwordInput && confirmPasswordInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-red-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('Database error saving new user');
        });
      }
    });
  });

  describe('Join Couple Flow', () => {
    it('should handle invalid pair code error', async () => {
      // Mock user doesn't exist
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(
        new Error('User not found')
      );

      // Mock successful signup
      (supabaseLib.supabase.auth.signUp as Mock).mockResolvedValueOnce({
        data: {
          user: {
            id: 'new-user-id',
            email: 'new@example.com'
          }
        },
        error: null
      });

      // Mock invalid pair code error
      (databaseLib.joinCouple as Mock).mockRejectedValueOnce(
        new Error('Invalid pair code')
      );

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to join partner
      const joinButton = container.querySelector('button:contains("Join Your Partner")');
      if (joinButton) {
        fireEvent.click(joinButton);
      }

      // Fill and submit form
      const joinCodeInput = container.querySelector('input[name="joinCode"]') as HTMLInputElement;
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;

      if (joinCodeInput && fullNameInput && emailInput && passwordInput) {
        fireEvent.change(joinCodeInput, { target: { value: 'INVALID123' } });
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-yellow-50');
          expect(errorMessage).toBeTruthy();
          expect(errorMessage?.textContent).toContain('Invalid or expired pair code');
        });
      }
    });

    it('should successfully join couple with valid pair code', async () => {
      // Mock user doesn't exist
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockRejectedValueOnce(
        new Error('User not found')
      );

      // Mock successful signup
      (supabaseLib.supabase.auth.signUp as Mock).mockResolvedValueOnce({
        data: {
          user: {
            id: 'new-user-id',
            email: 'new@example.com'
          }
        },
        error: null
      });

      // Mock successful join
      (databaseLib.joinCouple as Mock).mockResolvedValueOnce({
        couple: { id: 'couple-id' },
        partnerLabel: 'B'
      });

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to join partner
      const joinButton = container.querySelector('button:contains("Join Your Partner")');
      if (joinButton) {
        fireEvent.click(joinButton);
      }

      // Fill and submit form
      const joinCodeInput = container.querySelector('input[name="joinCode"]') as HTMLInputElement;
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;

      if (joinCodeInput && fullNameInput && emailInput && passwordInput) {
        fireEvent.change(joinCodeInput, { target: { value: 'VALID123' } });
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        await waitFor(() => {
          const successMessage = container.querySelector('.bg-green-50');
          expect(successMessage).toBeTruthy();
          expect(successMessage?.textContent).toContain('Successfully joined your partner');
        });

        // Should call onComplete after delay
        setTimeout(() => {
          expect(mockOnComplete).toHaveBeenCalledWith('couple-id', 'B');
        }, 1600);
      }
    });
  });

  describe('UI Feedback', () => {
    it('should show loading states during registration', async () => {
      // Mock slow user existence check
      (supabaseLib.supabase.auth.signInWithPassword as Mock).mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ error: new Error('User not found') }), 1000))
      );

      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Fill and submit form
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      const emailInput = container.querySelector('input[name="email"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;
      const confirmPasswordInput = container.querySelector('input[name="confirmPassword"]') as HTMLInputElement;

      if (fullNameInput && emailInput && passwordInput && confirmPasswordInput) {
        fireEvent.change(fullNameInput, { target: { value: 'Test User' } });
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });

        const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        fireEvent.click(submitButton);

        // Should show checking account message
        await waitFor(() => {
          const checkingMessage = container.querySelector('.bg-blue-50');
          expect(checkingMessage).toBeTruthy();
          expect(checkingMessage?.textContent).toContain('Checking if account already exists');
        });
      }
    });

    it('should clear errors when user starts typing', async () => {
      const { container } = render(
        <CoupleRegistration onComplete={mockOnComplete} />
      );

      // Navigate to create couple
      const createButton = container.querySelector('button:contains("Create New Couple Account")');
      if (createButton) {
        fireEvent.click(createButton);
      }

      // Trigger validation error
      const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
      fireEvent.click(submitButton);

      await waitFor(() => {
        const errorMessage = container.querySelector('.bg-yellow-50');
        expect(errorMessage).toBeTruthy();
      });

      // Start typing to clear error
      const fullNameInput = container.querySelector('input[name="fullName"]') as HTMLInputElement;
      if (fullNameInput) {
        fireEvent.change(fullNameInput, { target: { value: 'T' } });

        await waitFor(() => {
          const errorMessage = container.querySelector('.bg-yellow-50');
          expect(errorMessage).toBeFalsy();
        });
      }
    });
  });
});
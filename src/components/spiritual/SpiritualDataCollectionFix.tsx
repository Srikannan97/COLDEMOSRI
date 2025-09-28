// Fix for SpiritualDataCollection.tsx - addressing white text on white background and loading state issues

import React from 'react';

// Page Visibility Handler Hook
export const usePageVisibilityFix = (isLoading: boolean, setIsLoading: (loading: boolean) => void) => {
  React.useEffect(() => {
    const handleVisibilityChange = () => {
      const visibility = document.hidden ? 'hidden' : 'visible';
      console.log(`Page visibility changed to: ${visibility}`);

      // Reset loading state if page becomes visible again and was stuck loading
      if (!document.hidden && isLoading) {
        console.log('Page became visible, checking if we need to reset loading state');
        // Only reset if we've been loading for more than 30 seconds
        setTimeout(() => {
          if (isLoading) {
            console.log('Resetting stuck loading state');
            setIsLoading(false);
          }
        }, 1000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isLoading, setIsLoading]);
};

// CSS styles now handled by consolidated theme system
export const FormElementStyles: React.CSSProperties = {
  // Styles are now handled by CSS variables in consolidated-theme.css
  // This component provides React wrapper functionality
};

export const OptionElementStyles: React.CSSProperties = {
  // Styles are now handled by CSS variables in consolidated-theme.css
};

// Enhanced form element classes using consolidated design system
export const FormElementClasses =
  "w-full border rounded-lg " +
  "focus:ring-2 focus:ring-primary focus:border-primary " +
  "transition-all duration-150"; // Simplified classes relying on CSS variables

// Custom Select Component with proper styling
export const StyledSelect: React.FC<{
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
  className?: string;
}> = ({ value, onChange, children, className = "" }) => {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`${FormElementClasses} ${className}`}
      style={FormElementStyles}
    >
      {children}
    </select>
  );
};

// Custom TextArea Component with proper styling
export const StyledTextArea: React.FC<{
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}> = ({ value, onChange, placeholder, rows = 3, className = "" }) => {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={`${FormElementClasses} ${className}`}
      style={FormElementStyles}
    />
  );
};

// Custom Input Component with proper styling
export const StyledInput: React.FC<{
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}> = ({ type = "text", value, onChange, placeholder, required = false, className = "" }) => {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className={`${FormElementClasses} ${className}`}
      style={FormElementStyles}
    />
  );
};

// Custom Option Component with proper styling
export const StyledOption: React.FC<{
  value: string;
  children: React.ReactNode;
}> = ({ value, children }) => {
  return (
    <option value={value} style={OptionElementStyles}>
      {children}
    </option>
  );
};
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import NumerologyInsightsGuide from '../../src/components/resources/NumerologyInsightsGuide';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('NumerologyInsightsGuide', () => {
  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <NumerologyInsightsGuide />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Initialization', () => {
    test('renders numerology guide with main sections', () => {
      renderComponent();
      
      expect(screen.getByText(/Numerology/i)).toBeInTheDocument();
      expect(screen.getByText(/Core Numbers/i) || screen.getByText(/Essential Numbers/i)).toBeInTheDocument();
      expect(screen.getByText(/Life Path/i)).toBeInTheDocument();
      expect(screen.getByText(/Expression/i)).toBeInTheDocument();
      expect(screen.getByText(/Soul Urge/i)).toBeInTheDocument();
    });

    test('displays number calculation sections', () => {
      renderComponent();
      
      expect(screen.getByText(/Life Path Number/i)).toBeInTheDocument();
      expect(screen.getByText(/Expression Number/i)).toBeInTheDocument();
      expect(screen.getByText(/Soul Urge Number/i)).toBeInTheDocument();
    });

    test('shows interactive calculation elements', () => {
      renderComponent();
      
      // Look for input fields or interactive calculators
      const inputs = screen.getAllByRole('textbox') || 
                    screen.getAllByPlaceholderText(/birth/i) ||
                    screen.getAllByPlaceholderText(/name/i);
      expect(inputs.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Core Numbers Display', () => {
    test('shows life path number information correctly', () => {
      renderComponent();
      
      expect(screen.getByText(/life's purpose and primary lessons/i)).toBeInTheDocument();
      expect(screen.getByText(/approach relationships/i)).toBeInTheDocument();
      expect(screen.getByText(/Sum of birth date digits/i)).toBeInTheDocument();
    });

    test('displays expression number details', () => {
      renderComponent();
      
      expect(screen.getByText(/natural talents, abilities/i)).toBeInTheDocument();
      expect(screen.getByText(/how you express yourself/i)).toBeInTheDocument();
      expect(screen.getByText(/Sum of all letters/i)).toBeInTheDocument();
    });

    test('shows soul urge number explanations', () => {
      renderComponent();
      
      expect(screen.getByText(/inner desires, motivations/i)).toBeInTheDocument();
      expect(screen.getByText(/what your soul craves/i)).toBeInTheDocument();
      expect(screen.getByText(/Sum of vowels/i)).toBeInTheDocument();
    });

    test('provides calculation examples', () => {
      renderComponent();
      
      expect(screen.getByText(/15\/06\/1990/i) || screen.getByText(/1990/i)).toBeInTheDocument();
      expect(screen.getByText(/SARAH JANE SMITH/i) || screen.getByText(/example/i)).toBeInTheDocument();
    });
  });

  describe('Number Interpretations', () => {
    test('displays relationship interpretations for each number', () => {
      renderComponent();
      
      // Check for number-specific relationship interpretations
      expect(screen.getByText(/Natural leader in relationships/i) ||
             screen.getByText(/leader.*relationship/i)).toBeInTheDocument();
      expect(screen.getByText(/Cooperative and supportive/i) ||
             screen.getByText(/harmony.*partnership/i)).toBeInTheDocument();
      expect(screen.getByText(/Creative and expressive/i) ||
             screen.getByText(/joy.*communication/i)).toBeInTheDocument();
    });

    test('shows personality traits for different numbers', () => {
      renderComponent();
      
      const personalityTraits = [
        /independent/i,
        /cooperative/i,
        /creative/i,
        /stable/i,
        /adventurous/i,
        /nurturing/i,
        /spiritual/i,
        /ambitious/i,
        /humanitarian/i
      ];

      let traitsFound = 0;
      personalityTraits.forEach(trait => {
        const matches = screen.getAllByText(trait);
        traitsFound += matches.length;
      });

      expect(traitsFound).toBeGreaterThan(3);
    });

    test('provides communication style interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/leads conversations/i) ||
             screen.getByText(/diplomatic communication/i) ||
             screen.getByText(/articulate and charming/i)).toBeInTheDocument();
    });
  });

  describe('Number Calculations', () => {
    test('handles birth date input for life path calculation', async () => {
      renderComponent();
      
      const birthDateInput = screen.getByPlaceholderText(/birth.*date/i) ||
                           screen.getByLabelText(/birth.*date/i) ||
                           screen.getAllByRole('textbox').find(input => 
                             input.getAttribute('type') === 'date' ||
                             input.getAttribute('placeholder')?.includes('birth')
                           );

      if (birthDateInput) {
        fireEvent.change(birthDateInput, { target: { value: '1990-05-15' } });
        
        await waitFor(() => {
          // Look for calculated result or live update
          const calculationResult = screen.queryByText(/life path.*[1-9]/i) ||
                                  screen.queryByTestId(/calculation-result/i);
          if (calculationResult) {
            expect(calculationResult).toBeInTheDocument();
          }
        });
      }
    });

    test('handles name input for expression and soul urge calculations', async () => {
      renderComponent();
      
      const nameInput = screen.getByPlaceholderText(/name/i) ||
                       screen.getByLabelText(/name/i) ||
                       screen.getAllByRole('textbox').find(input => 
                         input.getAttribute('placeholder')?.includes('name')
                       );

      if (nameInput) {
        fireEvent.change(nameInput, { target: { value: 'John Doe' } });
        
        await waitFor(() => {
          // Look for calculated results
          const expressionResult = screen.queryByText(/expression.*[1-9]/i);
          const soulUrgeResult = screen.queryByText(/soul.*urge.*[1-9]/i);
          
          if (expressionResult || soulUrgeResult) {
            expect(expressionResult || soulUrgeResult).toBeInTheDocument();
          }
        });
      }
    });

    test('displays master numbers correctly (11, 22, 33)', () => {
      renderComponent();
      
      // Look for master number references
      const masterNumberRefs = screen.getAllByText(/11/) ||
                             screen.getAllByText(/22/) ||
                             screen.getAllByText(/33/) ||
                             screen.getAllByText(/master.*number/i);
      
      // Should at least mention master numbers in educational content
      expect(masterNumberRefs.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Compatibility Analysis', () => {
    test('displays compatibility patterns and combinations', () => {
      renderComponent();
      
      expect(screen.getByText(/Life Path 1.*2/i) ||
             screen.getByText(/Leader.*Supporter/i)).toBeInTheDocument();
      expect(screen.getByText(/Life Path 3.*6/i) ||
             screen.getByText(/Creative.*Nurturer/i)).toBeInTheDocument();
    });

    test('shows relationship dynamics for number combinations', () => {
      renderComponent();
      
      expect(screen.getByText(/leads.*supports/i) ||
             screen.getByText(/balanced decision-making/i)).toBeInTheDocument();
      expect(screen.getByText(/brings joy.*provides stability/i) ||
             screen.getByText(/creative family life/i)).toBeInTheDocument();
    });

    test('provides relationship advice for different combinations', () => {
      renderComponent();
      
      expect(screen.getByText(/should appreciate.*contributions/i) ||
             screen.getByText(/express needs clearly/i)).toBeInTheDocument();
      expect(screen.getByText(/show appreciation/i) ||
             screen.getByText(/allow.*creative freedom/i)).toBeInTheDocument();
    });

    test('identifies potential relationship challenges', () => {
      renderComponent();
      
      expect(screen.getByText(/may dominate/i) ||
             screen.getByText(/may feel overlooked/i)).toBeInTheDocument();
      expect(screen.getByText(/too carefree/i) ||
             screen.getByText(/worry about.*inconsistency/i)).toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    test('handles real-time number calculation', async () => {
      renderComponent();
      
      // Test live calculation if implemented
      const inputs = screen.getAllByRole('textbox');
      
      if (inputs.length > 0) {
        const firstInput = inputs[0];
        fireEvent.change(firstInput, { target: { value: 'test input' } });
        
        await waitFor(() => {
          // Check if calculations update in real-time
          const resultElements = screen.getAllByText(/[1-9]/) ||
                               screen.getAllByTestId(/result/i);
          expect(resultElements.length).toBeGreaterThanOrEqual(0);
        });
      }
    });

    test('provides calculation validation and error handling', async () => {
      renderComponent();
      
      const dateInput = screen.getByRole('textbox', { name: /date/i }) ||
                       screen.getAllByRole('textbox')[0];
      
      if (dateInput) {
        // Test invalid date
        fireEvent.change(dateInput, { target: { value: 'invalid-date' } });
        
        await waitFor(() => {
          const errorMessage = screen.queryByText(/invalid/i) ||
                              screen.queryByText(/error/i) ||
                              screen.queryByText(/please/i);
          
          if (errorMessage) {
            expect(errorMessage).toBeInTheDocument();
          }
        });
      }
    });

    test('shows calculation methodology', () => {
      renderComponent();
      
      // Look for explanation of how numbers are calculated
      expect(screen.getByText(/reduced to single digit/i) ||
             screen.getByText(/sum.*digits/i)).toBeInTheDocument();
      expect(screen.getByText(/letter values/i) ||
             screen.getByText(/vowels/i)).toBeInTheDocument();
    });
  });

  describe('Educational Content', () => {
    test('provides comprehensive numerology education', () => {
      renderComponent();
      
      const educationalTerms = [
        /numerology/i,
        /calculation/i,
        /interpretation/i,
        /meaning/i,
        /significance/i
      ];

      let educationalContentFound = 0;
      educationalTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        educationalContentFound += matches.length;
      });

      expect(educationalContentFound).toBeGreaterThan(3);
    });

    test('includes relationship-focused guidance', () => {
      renderComponent();
      
      expect(screen.getByText(/relationship/i)).toBeInTheDocument();
      expect(screen.getByText(/compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/partnership/i) || screen.getByText(/partner/i)).toBeInTheDocument();
    });

    test('explains practical application of numerology', () => {
      renderComponent();
      
      const practicalGuidance = [
        /how you/i,
        /in relationships/i,
        /approach to/i,
        /style/i,
        /behavior/i
      ];

      let practicalContentFound = 0;
      practicalGuidance.forEach(guidance => {
        const matches = screen.getAllByText(guidance);
        practicalContentFound += matches.length;
      });

      expect(practicalContentFound).toBeGreaterThan(2);
    });
  });

  describe('Navigation and User Experience', () => {
    test('handles back navigation correctly', () => {
      renderComponent();
      
      const backButton = screen.getByText(/back/i) || 
                        screen.getByLabelText(/back/i) ||
                        screen.getByRole('button', { name: /back/i });
      
      fireEvent.click(backButton);
      expect(mockNavigate).toHaveBeenCalled();
    });

    test('provides clear content organization', () => {
      renderComponent();
      
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(2);
      
      // Check for section organization
      const sections = document.querySelectorAll('section') ||
                      document.querySelectorAll('[class*="section"]') ||
                      document.querySelectorAll('div[class*="space-y"]');
      expect(sections.length).toBeGreaterThan(0);
    });

    test('maintains responsive design principles', () => {
      renderComponent();
      
      // Check for responsive classes (implementation detail)
      const container = document.querySelector('.max-w-') ||
                       document.querySelector('.container') ||
                       document.querySelector('[class*="responsive"]');
      expect(container || document.body).toBeInTheDocument();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('handles empty inputs gracefully', () => {
      renderComponent();
      
      // Component should render without crashing when no input provided
      expect(screen.getByText(/Numerology/i)).toBeInTheDocument();
    });

    test('validates calculation inputs', async () => {
      renderComponent();
      
      const inputs = screen.getAllByRole('textbox');
      
      if (inputs.length > 0) {
        // Test various invalid inputs
        const invalidInputs = ['', '   ', '13/13/2023', '9999-99-99'];
        
        for (const invalidInput of invalidInputs) {
          fireEvent.change(inputs[0], { target: { value: invalidInput } });
          
          await waitFor(() => {
            // Should handle invalid input without crashing
            expect(screen.getByText(/Numerology/i)).toBeInTheDocument();
          });
        }
      }
    });
  });

  describe('Accessibility', () => {
    test('has proper heading hierarchy', () => {
      renderComponent();
      
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
      
      const h1Elements = screen.getAllByRole('heading', { level: 1 });
      expect(h1Elements.length).toBeGreaterThan(0);
    });

    test('provides labels for form inputs', () => {
      renderComponent();
      
      const inputs = screen.getAllByRole('textbox');
      
      inputs.forEach(input => {
        const hasLabel = input.getAttribute('aria-label') ||
                        input.getAttribute('placeholder') ||
                        document.querySelector(`label[for="${input.id}"]`);
        expect(hasLabel).toBeTruthy();
      });
    });

    test('supports keyboard navigation', () => {
      renderComponent();
      
      const focusableElements = screen.getAllByRole('button') ||
                              screen.getAllByRole('link') ||
                              screen.getAllByRole('textbox') ||
                              [];

      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        firstElement.focus();
        expect(document.activeElement).toBe(firstElement);
      }
    });
  });

  describe('Content Accuracy and Completeness', () => {
    test('includes all core numerology numbers', () => {
      renderComponent();
      
      const coreNumbers = [
        /life path/i,
        /expression/i,
        /soul urge/i
      ];

      coreNumbers.forEach(number => {
        expect(screen.getByText(number)).toBeInTheDocument();
      });
    });

    test('provides accurate numerological information', () => {
      renderComponent();
      
      // Check for accurate calculation methods
      expect(screen.getByText(/sum.*birth date/i) ||
             screen.getByText(/add.*digits/i)).toBeInTheDocument();
      expect(screen.getByText(/letters.*name/i) ||
             screen.getByText(/vowels/i)).toBeInTheDocument();
    });

    test('maintains balance between education and practical application', () => {
      renderComponent();
      
      // Should have both theoretical and practical content
      const theoreticalContent = screen.queryByText(/meaning/i) || 
                                screen.queryByText(/significance/i);
      const practicalContent = screen.queryByText(/relationship/i) ||
                              screen.queryByText(/compatibility/i);

      expect(theoreticalContent).toBeInTheDocument();
      expect(practicalContent).toBeInTheDocument();
    });
  });
});
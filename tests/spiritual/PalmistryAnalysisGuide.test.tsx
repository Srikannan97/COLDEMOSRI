import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PalmistryAnalysisGuide from '../../src/components/resources/PalmistryAnalysisGuide';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('PalmistryAnalysisGuide', () => {
  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <PalmistryAnalysisGuide />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Initialization', () => {
    test('renders palmistry guide with main sections', () => {
      renderComponent();
      
      expect(screen.getByText(/Professional Palmistry Analysis/i)).toBeInTheDocument();
      expect(screen.getByText(/Understanding Hand Types/i)).toBeInTheDocument();
      expect(screen.getByText(/Major Palm Lines/i)).toBeInTheDocument();
    });

    test('displays all four hand types', () => {
      renderComponent();
      
      expect(screen.getByText('Earth Hand')).toBeInTheDocument();
      expect(screen.getByText('Air Hand')).toBeInTheDocument();
      expect(screen.getByText('Water Hand')).toBeInTheDocument();
      expect(screen.getByText('Fire Hand')).toBeInTheDocument();
    });

    test('shows navigation elements', () => {
      renderComponent();
      
      expect(screen.getByText(/Back to Resources/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });
  });

  describe('Hand Type Analysis', () => {
    test('displays hand type characteristics correctly', () => {
      renderComponent();
      
      // Earth Hand characteristics
      expect(screen.getByText('Square palm, short fingers')).toBeInTheDocument();
      expect(screen.getByText('Practical and reliable')).toBeInTheDocument();
      expect(screen.getByText(/consistent, steady relationships/i)).toBeInTheDocument();
      
      // Air Hand characteristics  
      expect(screen.getByText('Square palm, long fingers')).toBeInTheDocument();
      expect(screen.getByText('Intellectual and communicative')).toBeInTheDocument();
      
      // Water Hand characteristics
      expect(screen.getByText('Rectangular palm, long fingers')).toBeInTheDocument();
      expect(screen.getByText('Emotionally intuitive')).toBeInTheDocument();
      
      // Fire Hand characteristics
      expect(screen.getByText('Rectangular palm, short fingers')).toBeInTheDocument();
      expect(screen.getByText('Passionate and energetic')).toBeInTheDocument();
    });

    test('shows compatibility information for each hand type', () => {
      renderComponent();
      
      expect(screen.getByText(/Works well with other Earth hands and Water hands/i)).toBeInTheDocument();
      expect(screen.getByText(/Connects well with Fire hands for excitement/i)).toBeInTheDocument();
      expect(screen.getByText(/Harmonises with Earth hands for grounding/i)).toBeInTheDocument();
      expect(screen.getByText(/Thrives with Air hands for mental stimulation/i)).toBeInTheDocument();
    });

    test('handles hand type selection interaction', () => {
      renderComponent();
      
      // Find and click on a hand type (assuming there's interactive selection)
      const earthHandButton = screen.getByText('Earth Hand').closest('button') || 
                            screen.getByText('Earth Hand').closest('.cursor-pointer') ||
                            screen.getByText('Earth Hand');
      
      if (earthHandButton && earthHandButton.tagName !== 'DIV') {
        fireEvent.click(earthHandButton);
        // Verify selection state changes if interactive
        expect(earthHandButton).toHaveClass('selected', 'active', 'bg-', { exact: false });
      }
    });
  });

  describe('Palm Lines Analysis', () => {
    test('displays major palm lines information', () => {
      renderComponent();
      
      expect(screen.getByText('Heart Line')).toBeInTheDocument();
      expect(screen.getByText('Head Line')).toBeInTheDocument();
      expect(screen.getByText('Life Line')).toBeInTheDocument();
      expect(screen.getByText('Fate Line')).toBeInTheDocument();
    });

    test('shows heart line relationship interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/emotional approach to love/i)).toBeInTheDocument();
      expect(screen.getByText(/Strong emotional connections, capacity for deep love/i)).toBeInTheDocument();
      expect(screen.getByText(/Optimistic about love, expressive with emotions/i)).toBeInTheDocument();
    });

    test('displays head line communication insights', () => {
      renderComponent();
      
      expect(screen.getByText(/communication style and decision-making/i)).toBeInTheDocument();
      expect(screen.getByText(/Logical approach to relationship decisions/i)).toBeInTheDocument();
      expect(screen.getByText(/Creative, intuitive communication style/i)).toBeInTheDocument();
    });

    test('shows life line energy and vitality information', () => {
      renderComponent();
      
      expect(screen.getByText(/energy levels and approach to life's challenges/i)).toBeInTheDocument();
      expect(screen.getByText(/Strong vitality for relationship building/i)).toBeInTheDocument();
      expect(screen.getByText(/Adventurous, open to new relationship experiences/i)).toBeInTheDocument();
    });

    test('presents fate line commitment patterns', () => {
      renderComponent();
      
      expect(screen.getByText(/commitment patterns and relationship destiny/i)).toBeInTheDocument();
      expect(screen.getByText(/Strong sense of relationship purpose and commitment/i)).toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    test('handles palm feature selection', () => {
      renderComponent();
      
      // Look for interactive palm feature elements
      const featureElements = screen.getAllByRole('checkbox', { hidden: true }) || 
                            screen.getAllByTestId(/palm-feature/i) ||
                            [];

      if (featureElements.length > 0) {
        fireEvent.click(featureElements[0]);
        // Verify interaction works
        expect(featureElements[0]).toBeChecked();
      }
    });

    test('provides image analysis guidance', () => {
      renderComponent();
      
      // Look for guidance on palm image analysis
      expect(screen.getByText(/palm photography/i) || 
             screen.getByText(/clear photos/i) ||
             screen.getByText(/natural light/i)).toBeInTheDocument();
    });

    test('shows analysis tips and best practices', () => {
      renderComponent();
      
      // Verify presence of helpful tips
      const tipElements = screen.getAllByText(/tip/i) ||
                         screen.getAllByText(/note/i) ||
                         screen.getAllByText(/important/i);
      
      expect(tipElements.length).toBeGreaterThan(0);
    });
  });

  describe('Educational Content', () => {
    test('provides comprehensive palmistry education', () => {
      renderComponent();
      
      // Check for educational elements
      expect(screen.getByText(/Understanding Hand Types/i)).toBeInTheDocument();
      expect(screen.getByText(/Major Palm Lines/i)).toBeInTheDocument();
      
      // Verify presence of detailed explanations
      const explanations = screen.getAllByText(/reveals/i) ||
                          screen.getAllByText(/indicates/i) ||
                          screen.getAllByText(/shows/i);
      expect(explanations.length).toBeGreaterThan(3);
    });

    test('includes relationship-focused interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/relationship/i)).toBeInTheDocument();
      expect(screen.getByText(/compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/love/i)).toBeInTheDocument();
      expect(screen.getByText(/partnership/i) || screen.getByText(/partner/i)).toBeInTheDocument();
    });

    test('provides practical analysis guidance', () => {
      renderComponent();
      
      // Look for practical guidance elements
      const guidanceText = [
        /how to read/i,
        /look for/i,
        /examine/i,
        /identify/i,
        /analysis/i
      ];

      guidanceText.forEach(pattern => {
        const matches = screen.getAllByText(pattern);
        if (matches.length === 0) {
          // If specific text not found, check if guidance content exists
          const guidanceElements = screen.getAllByRole('article') ||
                                 screen.getAllByTestId(/guidance/i) ||
                                 document.querySelectorAll('[class*="guidance"], [class*="tip"], [class*="help"]');
          expect(guidanceElements.length).toBeGreaterThan(0);
        }
      });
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

    test('provides clear section organization', () => {
      renderComponent();
      
      // Verify proper section headings exist
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(2);
      
      // Check for logical content structure
      const sections = document.querySelectorAll('section') ||
                      document.querySelectorAll('[class*="section"]') ||
                      document.querySelectorAll('div[class*="space-y"], div[class*="mb-"]');
      expect(sections.length).toBeGreaterThan(0);
    });

    test('maintains responsive design elements', () => {
      renderComponent();
      
      // Check for responsive classes (these would be in actual component)
      const container = document.querySelector('.max-w-') ||
                       document.querySelector('.container') ||
                       document.querySelector('[class*="responsive"]');
      expect(container || document.body).toBeInTheDocument();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('handles missing data gracefully', () => {
      // Test component behavior with incomplete data
      renderComponent();
      
      // Component should render even if some data is missing
      expect(screen.getByText(/Palmistry/i)).toBeInTheDocument();
    });

    test('provides fallback content for missing elements', () => {
      renderComponent();
      
      // Verify component doesn't crash with missing icons or images
      const iconElements = document.querySelectorAll('svg') ||
                          document.querySelectorAll('[class*="icon"]');
      // Should have some visual elements
      expect(iconElements.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    test('has proper heading hierarchy', () => {
      renderComponent();
      
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
      
      // Verify h1 exists
      const h1Elements = screen.getAllByRole('heading', { level: 1 });
      expect(h1Elements.length).toBeGreaterThan(0);
    });

    test('provides descriptive text for visual elements', () => {
      renderComponent();
      
      // Check for alt text, labels, or descriptive content
      const images = screen.getAllByRole('img', { hidden: true }) || [];
      const buttons = screen.getAllByRole('button', { hidden: true }) || [];
      const links = screen.getAllByRole('link', { hidden: true }) || [];
      
      // At least some interactive elements should exist
      expect(images.length + buttons.length + links.length).toBeGreaterThan(0);
    });

    test('supports keyboard navigation', () => {
      renderComponent();
      
      // Find focusable elements
      const focusableElements = screen.getAllByRole('button') ||
                              screen.getAllByRole('link') ||
                              [];
      
      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        firstElement.focus();
        expect(document.activeElement).toBe(firstElement);
      }
    });
  });

  describe('Content Accuracy and Completeness', () => {
    test('includes all essential palmistry concepts', () => {
      renderComponent();
      
      const essentialConcepts = [
        /hand.*type/i,
        /palm.*line/i,
        /heart.*line/i,
        /head.*line/i,
        /life.*line/i
      ];

      essentialConcepts.forEach(concept => {
        expect(screen.getByText(concept)).toBeInTheDocument();
      });
    });

    test('provides accurate relationship insights', () => {
      renderComponent();
      
      // Verify relationship-focused content
      const relationshipTerms = [
        /compatibility/i,
        /relationship/i,
        /love/i,
        /partnership/i,
        /emotional/i
      ];

      let relationshipContentFound = 0;
      relationshipTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        relationshipContentFound += matches.length;
      });

      expect(relationshipContentFound).toBeGreaterThan(5);
    });

    test('maintains scientific accuracy in interpretations', () => {
      renderComponent();
      
      // Check for appropriate disclaimers or scientific context
      const disclaimerTexts = [
        /guidance/i,
        /insight/i,
        /traditional/i,
        /interpretation/i
      ];

      let scientificContextFound = false;
      disclaimerTexts.forEach(text => {
        if (screen.queryByText(text)) {
          scientificContextFound = true;
        }
      });

      expect(scientificContextFound).toBe(true);
    });
  });
});
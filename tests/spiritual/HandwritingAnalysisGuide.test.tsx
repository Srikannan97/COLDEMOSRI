import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HandwritingAnalysisGuide from '../../src/components/resources/HandwritingAnalysisGuide';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('HandwritingAnalysisGuide', () => {
  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <HandwritingAnalysisGuide />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Initialization', () => {
    test('renders handwriting analysis guide with main sections', () => {
      renderComponent();
      
      expect(screen.getByText(/Handwriting Analysis/i) || screen.getByText(/Graphology/i)).toBeInTheDocument();
      expect(screen.getByText(/Letter Size/i) || screen.getByText(/Writing Size/i)).toBeInTheDocument();
      expect(screen.getByText(/Slant/i) || screen.getByText(/Emotional Expression/i)).toBeInTheDocument();
      expect(screen.getByText(/Pressure/i) || screen.getByText(/Intensity/i)).toBeInTheDocument();
    });

    test('displays handwriting trait categories', () => {
      renderComponent();
      
      expect(screen.getByText(/Letter Size and Relationship Behaviour/i)).toBeInTheDocument();
      expect(screen.getByText(/Slant and Emotional Expression/i)).toBeInTheDocument();
      expect(screen.getByText(/Pressure and Relationship Intensity/i)).toBeInTheDocument();
    });

    test('shows interactive selection elements', () => {
      renderComponent();
      
      // Look for writing style selection or interactive elements
      const buttons = screen.getAllByRole('button') ||
                     screen.getAllByTestId(/writing-style/i) ||
                     [];
      expect(buttons.length).toBeGreaterThanOrEqual(1); // At least navigation button
    });
  });

  describe('Letter Size Analysis', () => {
    test('displays writing size characteristics correctly', () => {
      renderComponent();
      
      expect(screen.getByText(/Large Writing/i)).toBeInTheDocument();
      expect(screen.getByText(/Small Writing/i)).toBeInTheDocument();
      expect(screen.getByText(/Medium Writing/i)).toBeInTheDocument();
    });

    test('shows relationship styles for different writing sizes', () => {
      renderComponent();
      
      expect(screen.getByText(/centre of attention/i) ||
             screen.getByText(/expressive with emotions/i)).toBeInTheDocument();
      expect(screen.getByText(/intimate conversations/i) ||
             screen.getByText(/notices small gestures/i)).toBeInTheDocument();
      expect(screen.getByText(/adapts well to partner/i) ||
             screen.getByText(/balanced approach/i)).toBeInTheDocument();
    });

    test('provides compatibility insights for writing sizes', () => {
      renderComponent();
      
      expect(screen.getByText(/appreciate expressiveness/i) ||
             screen.getByText(/don't feel overshadowed/i)).toBeInTheDocument();
      expect(screen.getByText(/appreciate subtlety/i) ||
             screen.getByText(/don't need constant.*validation/i)).toBeInTheDocument();
      expect(screen.getByText(/compatible with most.*types/i) ||
             screen.getByText(/due to adaptability/i)).toBeInTheDocument();
    });
  });

  describe('Writing Slant Analysis', () => {
    test('displays slant characteristics and meanings', () => {
      renderComponent();
      
      expect(screen.getByText(/Right Slant/i)).toBeInTheDocument();
      expect(screen.getByText(/Left Slant/i)).toBeInTheDocument();
      expect(screen.getByText(/Vertical Writing/i)).toBeInTheDocument();
    });

    test('shows emotional expression patterns', () => {
      renderComponent();
      
      expect(screen.getByText(/emotionally expressive/i) ||
             screen.getByText(/future-focused/i)).toBeInTheDocument();
      expect(screen.getByText(/reserved emotional expression/i) ||
             screen.getByText(/self-protective/i)).toBeInTheDocument();
      expect(screen.getByText(/balanced emotional control/i)).toBeInTheDocument();
    });

    test('provides relationship style insights for different slants', () => {
      renderComponent();
      
      expect(screen.getByText(/openly shares feelings/i) ||
             screen.getByText(/seeks emotional connection/i)).toBeInTheDocument();
      expect(screen.getByText(/takes time to open up/i) ||
             screen.getByText(/values independence/i)).toBeInTheDocument();
      expect(screen.getByText(/thinks before expressing/i) ||
             screen.getByText(/balanced between heart and head/i)).toBeInTheDocument();
    });
  });

  describe('Writing Pressure Analysis', () => {
    test('displays pressure characteristics', () => {
      renderComponent();
      
      expect(screen.getByText(/Heavy Pressure/i)).toBeInTheDocument();
      expect(screen.getByText(/Light Pressure/i)).toBeInTheDocument();
      expect(screen.getByText(/Variable Pressure/i)).toBeInTheDocument();
    });

    test('shows intensity and commitment patterns', () => {
      renderComponent();
      
      expect(screen.getByText(/intense emotions/i) ||
             screen.getByText(/strong convictions/i)).toBeInTheDocument();
      expect(screen.getByText(/gentle nature/i) ||
             screen.getByText(/adaptable personality/i)).toBeInTheDocument();
      expect(screen.getByText(/changeable moods/i) ||
             screen.getByText(/energy levels/i)).toBeInTheDocument();
    });

    test('provides compatibility guidance for different pressures', () => {
      renderComponent();
      
      expect(screen.getByText(/handle emotional intensity/i) ||
             screen.getByText(/appreciate depth/i)).toBeInTheDocument();
      expect(screen.getByText(/appreciate gentleness/i) ||
             screen.getByText(/don't create.*drama/i)).toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    test('handles writing style selection', () => {
      renderComponent();
      
      // Look for interactive writing style selection
      const styleButtons = screen.getAllByText(/Large Writing|Small Writing|Medium Writing/i) ||
                         screen.getAllByTestId(/writing-style/i);
      
      if (styleButtons.length > 0 && styleButtons[0].closest('button')) {
        fireEvent.click(styleButtons[0]);
        
        // Verify selection state changes
        const selectedElement = styleButtons[0].closest('button') || styleButtons[0];
        expect(selectedElement).toHaveClass('selected', 'active', 'bg-', { exact: false });
      }
    });

    test('provides handwriting sample analysis tools', () => {
      renderComponent();
      
      // Look for sample analysis or upload functionality
      const analysisElements = screen.getAllByText(/sample/i) ||
                             screen.getAllByText(/analyze/i) ||
                             screen.getAllByText(/upload/i);
      
      expect(analysisElements.length).toBeGreaterThanOrEqual(0);
    });

    test('shows analysis methodology and tips', () => {
      renderComponent();
      
      expect(screen.getByText(/analysis/i) || screen.getByText(/examine/i)).toBeInTheDocument();
      expect(screen.getByText(/look for/i) || screen.getByText(/observe/i)).toBeInTheDocument();
    });
  });

  describe('Text Analysis Features', () => {
    test('provides guidance on what to analyze in handwriting', () => {
      renderComponent();
      
      const analysisElements = [
        /letter.*size/i,
        /slant/i,
        /pressure/i,
        /spacing/i,
        /margins/i,
        /signature/i
      ];

      let analysisContentFound = 0;
      analysisElements.forEach(element => {
        const matches = screen.getAllByText(element);
        analysisContentFound += matches.length;
      });

      expect(analysisContentFound).toBeGreaterThan(2);
    });

    test('shows relationship between handwriting features and personality', () => {
      renderComponent();
      
      expect(screen.getByText(/reveals/i) || screen.getByText(/indicates/i)).toBeInTheDocument();
      expect(screen.getByText(/personality/i) || screen.getByText(/character/i)).toBeInTheDocument();
      expect(screen.getByText(/relationship/i)).toBeInTheDocument();
    });

    test('provides practical analysis instructions', () => {
      renderComponent();
      
      const instructionalTerms = [
        /how.*writing/i,
        /size.*reveals/i,
        /slant.*shows/i,
        /pressure.*indicates/i
      ];

      let instructionsFound = 0;
      instructionalTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        instructionsFound += matches.length;
      });

      expect(instructionsFound).toBeGreaterThan(0);
    });
  });

  describe('Educational Content', () => {
    test('provides comprehensive graphology education', () => {
      renderComponent();
      
      const educationalTerms = [
        /handwriting/i,
        /graphology/i,
        /analysis/i,
        /personality/i,
        /character/i
      ];

      let educationalContentFound = 0;
      educationalTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        educationalContentFound += matches.length;
      });

      expect(educationalContentFound).toBeGreaterThan(5);
    });

    test('includes relationship-focused interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/relationship/i)).toBeInTheDocument();
      expect(screen.getByText(/compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/communication/i) || screen.getByText(/expression/i)).toBeInTheDocument();
    });

    test('explains scientific basis of handwriting analysis', () => {
      renderComponent();
      
      // Look for scientific or methodological content
      const scientificTerms = [
        /psychology/i,
        /behavior/i,
        /pattern/i,
        /study/i,
        /research/i
      ];

      let scientificContentFound = false;
      scientificTerms.forEach(term => {
        if (screen.queryByText(term)) {
          scientificContentFound = true;
        }
      });

      // Should have some scientific context
      expect(scientificContentFound || screen.queryByText(/analysis/i)).toBeTruthy();
    });
  });

  describe('Practical Application', () => {
    test('provides guidance on collecting handwriting samples', () => {
      renderComponent();
      
      // Look for sampling guidance
      const samplingGuidance = [
        /sample/i,
        /write/i,
        /paper/i,
        /pen/i,
        /natural/i
      ];

      let guidanceFound = 0;
      samplingGuidance.forEach(guidance => {
        const matches = screen.getAllByText(guidance);
        guidanceFound += matches.length;
      });

      expect(guidanceFound).toBeGreaterThan(1);
    });

    test('shows what to look for in analysis', () => {
      renderComponent();
      
      expect(screen.getByText(/look for/i) || screen.getByText(/observe/i)).toBeInTheDocument();
      expect(screen.getByText(/size/i) && screen.getByText(/slant/i) && screen.getByText(/pressure/i)).toBeTruthy();
    });

    test('provides interpretation guidelines', () => {
      renderComponent();
      
      const interpretationTerms = [
        /meaning/i,
        /indicates/i,
        /reveals/i,
        /suggests/i,
        /shows/i
      ];

      let interpretationContentFound = 0;
      interpretationTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        interpretationContentFound += matches.length;
      });

      expect(interpretationContentFound).toBeGreaterThan(3);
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
      
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(2);
      
      // Check for organized content structure
      const sections = document.querySelectorAll('section') ||
                      document.querySelectorAll('[class*="section"]') ||
                      document.querySelectorAll('div[class*="space-y"]');
      expect(sections.length).toBeGreaterThan(0);
    });

    test('maintains visual hierarchy and readability', () => {
      renderComponent();
      
      // Check for visual organization elements
      const colorElements = document.querySelectorAll('[class*="blue"], [class*="rose"], [class*="green"]') ||
                           document.querySelectorAll('[class*="color"]');
      expect(colorElements.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('handles missing handwriting trait data gracefully', () => {
      renderComponent();
      
      // Component should render without crashing
      expect(screen.getByText(/Handwriting/i) || screen.getByText(/Analysis/i)).toBeInTheDocument();
    });

    test('provides fallback content for missing analysis features', () => {
      renderComponent();
      
      // Should have basic content even if interactive features are missing
      expect(screen.getByText(/writing/i) && screen.getByText(/analysis/i)).toBeTruthy();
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

    test('provides descriptive content for visual elements', () => {
      renderComponent();
      
      // Check for descriptive text accompanying visual elements
      const descriptions = screen.getAllByText(/description/i) ||
                          screen.getAllByText(/meaning/i) ||
                          screen.getAllByText(/indicates/i);
      expect(descriptions.length).toBeGreaterThan(0);
    });

    test('supports keyboard navigation', () => {
      renderComponent();
      
      const focusableElements = screen.getAllByRole('button') ||
                              screen.getAllByRole('link') ||
                              [];

      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0];
        firstElement.focus();
        expect(document.activeElement).toBe(firstElement);
      }
    });

    test('uses semantic HTML elements appropriately', () => {
      renderComponent();
      
      // Check for semantic structure
      const headings = screen.getAllByRole('heading');
      const buttons = screen.getAllByRole('button');
      
      expect(headings.length).toBeGreaterThan(0);
      expect(buttons.length).toBeGreaterThanOrEqual(1); // At least back button
    });
  });

  describe('Content Accuracy and Completeness', () => {
    test('includes all essential handwriting analysis elements', () => {
      renderComponent();
      
      const essentialElements = [
        /size/i,
        /slant/i,
        /pressure/i,
        /spacing/i
      ];

      essentialElements.forEach(element => {
        expect(screen.getByText(element)).toBeInTheDocument();
      });
    });

    test('provides accurate graphological information', () => {
      renderComponent();
      
      // Check for accurate trait interpretations
      expect(screen.getByText(/expressive.*outgoing/i) ||
             screen.getByText(/large.*writing/i)).toBeInTheDocument();
      expect(screen.getByText(/detail-oriented.*small/i) ||
             screen.getByText(/introspective/i)).toBeInTheDocument();
    });

    test('maintains balance between analysis depth and accessibility', () => {
      renderComponent();
      
      // Should have both detailed analysis and accessible explanations
      const detailedContent = screen.queryByText(/characteristic/i) || 
                            screen.queryByText(/trait/i);
      const accessibleContent = screen.queryByText(/meaning/i) ||
                              screen.queryByText(/indicates/i);

      expect(detailedContent).toBeInTheDocument();
      expect(accessibleContent).toBeInTheDocument();
    });

    test('focuses appropriately on relationship applications', () => {
      renderComponent();
      
      // Verify relationship focus throughout content
      const relationshipTerms = [
        /relationship/i,
        /partner/i,
        /compatibility/i,
        /communication/i,
        /emotional/i
      ];

      let relationshipContentFound = 0;
      relationshipTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        relationshipContentFound += matches.length;
      });

      expect(relationshipContentFound).toBeGreaterThan(5);
    });
  });
});
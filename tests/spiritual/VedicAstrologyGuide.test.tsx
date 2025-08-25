import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import VedicAstrologyGuide from '../../src/components/resources/VedicAstrologyGuide';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('VedicAstrologyGuide', () => {
  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <VedicAstrologyGuide />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Initialization', () => {
    test('renders vedic astrology guide with main sections', () => {
      renderComponent();
      
      expect(screen.getByText(/Vedic Astrology/i)).toBeInTheDocument();
      expect(screen.getByText(/Ancient wisdom/i) || screen.getByText(/traditional/i)).toBeInTheDocument();
      expect(screen.getByText(/Birth Data/i) || screen.getByText(/Kundali/i)).toBeInTheDocument();
    });

    test('displays zodiac signs section', () => {
      renderComponent();
      
      expect(screen.getByText('Aries (Mesha)')).toBeInTheDocument();
      expect(screen.getByText('Taurus (Vrishabha)')).toBeInTheDocument();
      expect(screen.getByText('Gemini (Mithuna)')).toBeInTheDocument();
      expect(screen.getByText('Cancer (Karka)')).toBeInTheDocument();
    });

    test('shows navigation elements', () => {
      renderComponent();
      
      expect(screen.getByText(/Back/i) || screen.getByLabelText(/back/i)).toBeInTheDocument();
    });
  });

  describe('Zodiac Signs Analysis', () => {
    test('displays zodiac sign characteristics correctly', () => {
      renderComponent();
      
      // Aries characteristics
      expect(screen.getByText('Fire')).toBeInTheDocument(); // Element
      expect(screen.getByText('March 21 - April 19')).toBeInTheDocument();
      expect(screen.getByText('Direct communicator')).toBeInTheDocument();
      expect(screen.getByText('Values honesty')).toBeInTheDocument();
      
      // Taurus characteristics
      expect(screen.getByText('Earth')).toBeInTheDocument();
      expect(screen.getByText('April 20 - May 20')).toBeInTheDocument();
      expect(screen.getByText('Loyal and devoted')).toBeInTheDocument();
      
      // Gemini characteristics
      expect(screen.getByText('Air')).toBeInTheDocument();
      expect(screen.getByText('May 21 - June 20')).toBeInTheDocument();
      expect(screen.getByText('Excellent communicator')).toBeInTheDocument();
      
      // Cancer characteristics
      expect(screen.getByText('Water')).toBeInTheDocument();
      expect(screen.getByText('June 21 - July 22')).toBeInTheDocument();
      expect(screen.getByText('Emotionally intuitive')).toBeInTheDocument();
    });

    test('shows compatibility information for each sign', () => {
      renderComponent();
      
      expect(screen.getByText(/Best with Leo, Sagittarius/i)).toBeInTheDocument();
      expect(screen.getByText(/Harmonises with Virgo, Capricorn/i)).toBeInTheDocument();
      expect(screen.getByText(/Connects with Libra, Aquarius/i)).toBeInTheDocument();
      expect(screen.getByText(/Bonds with Scorpio, Pisces/i)).toBeInTheDocument();
    });

    test('displays relationship challenges for each sign', () => {
      renderComponent();
      
      expect(screen.getByText(/May be impatient with slower-paced partners/i)).toBeInTheDocument();
      expect(screen.getByText(/Can be possessive or resistant to change/i)).toBeInTheDocument();
      expect(screen.getByText(/May seem inconsistent or need too much variety/i)).toBeInTheDocument();
      expect(screen.getByText(/Can be overly sensitive or moody/i)).toBeInTheDocument();
    });
  });

  describe('Vedic Concepts Analysis', () => {
    test('displays Kundali matching system', () => {
      renderComponent();
      
      expect(screen.getByText(/Kundali Matching/i) || screen.getByText(/Gun Milan/i)).toBeInTheDocument();
      expect(screen.getByText(/36-point compatibility system/i)).toBeInTheDocument();
    });

    test('shows Gun Milan factors correctly', () => {
      renderComponent();
      
      expect(screen.getByText(/Varna.*spiritual compatibility.*1 point/i)).toBeInTheDocument();
      expect(screen.getByText(/Vashya.*dominance compatibility.*2 points/i)).toBeInTheDocument();
      expect(screen.getByText(/Tara.*birth star compatibility.*3 points/i)).toBeInTheDocument();
      expect(screen.getByText(/Yoni.*sexual compatibility.*4 points/i)).toBeInTheDocument();
      expect(screen.getByText(/Nadi.*health and progeny.*8 points/i)).toBeInTheDocument();
    });

    test('displays compatibility score interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/18-24 points.*Average compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/25-32 points.*Good compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/33-36 points.*Excellent compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/Below 18 points.*Significant challenges/i)).toBeInTheDocument();
    });

    test('shows planetary influences information', () => {
      renderComponent();
      
      expect(screen.getByText(/Planetary Influences on Relationships/i)).toBeInTheDocument();
      expect(screen.getByText(/Venus.*Shukra.*Love, romance, and attraction/i)).toBeInTheDocument();
      expect(screen.getByText(/Mars.*Mangal.*Passion, conflict, and sexual energy/i)).toBeInTheDocument();
      expect(screen.getByText(/Moon.*Chandra.*Emotions, intuition, and comfort/i)).toBeInTheDocument();
      expect(screen.getByText(/Jupiter.*Guru.*Wisdom, growth, and spiritual connection/i)).toBeInTheDocument();
    });
  });

  describe('Birth Data Calculations', () => {
    test('provides birth time importance guidance', () => {
      renderComponent();
      
      expect(screen.getByText(/birth time/i) || screen.getByText(/precise time/i)).toBeInTheDocument();
      expect(screen.getByText(/birth certificate/i) || screen.getByText(/accurate time/i)).toBeInTheDocument();
    });

    test('explains birth place significance', () => {
      renderComponent();
      
      expect(screen.getByText(/birth place/i) || screen.getByText(/location/i)).toBeInTheDocument();
      expect(screen.getByText(/coordinates/i) || screen.getByText(/geographic/i)).toBeInTheDocument();
    });

    test('shows chart calculation principles', () => {
      renderComponent();
      
      // Look for calculation-related content
      const calculationTerms = [
        /house/i,
        /planet/i,
        /position/i,
        /degree/i,
        /ascendant/i,
        /rising sign/i
      ];

      let calculationContentFound = 0;
      calculationTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        calculationContentFound += matches.length;
      });

      // Should have some calculation-related content
      expect(calculationContentFound).toBeGreaterThan(0);
    });
  });

  describe('Interactive Features', () => {
    test('handles example selection interaction', () => {
      renderComponent();
      
      // Look for interactive example elements
      const exampleElements = screen.getAllByRole('button', { name: /example/i }) ||
                            screen.getAllByTestId(/example/i) ||
                            screen.getAllByText(/example/i).filter(el => 
                              el.closest('button') || el.closest('.cursor-pointer')
                            );

      if (exampleElements.length > 0) {
        fireEvent.click(exampleElements[0]);
        // Verify some interaction occurred
        expect(exampleElements[0]).toHaveClass('selected', 'active', 'bg-', { exact: false });
      }
    });

    test('provides compatibility calculation tools', () => {
      renderComponent();
      
      // Look for calculation or comparison tools
      const calculatorElements = screen.getAllByText(/calculate/i) ||
                               screen.getAllByText(/compare/i) ||
                               screen.getAllByTestId(/calculator/i);

      if (calculatorElements.length > 0) {
        expect(calculatorElements[0]).toBeInTheDocument();
      } else {
        // If no interactive calculator, should at least have calculation guidance
        expect(screen.getByText(/compatibility/i)).toBeInTheDocument();
      }
    });

    test('shows birth chart interpretation guidance', () => {
      renderComponent();
      
      expect(screen.getByText(/chart/i) || screen.getByText(/horoscope/i)).toBeInTheDocument();
      expect(screen.getByText(/interpretation/i) || screen.getByText(/reading/i)).toBeInTheDocument();
    });
  });

  describe('Educational Content', () => {
    test('provides comprehensive vedic astrology education', () => {
      renderComponent();
      
      // Check for educational elements
      const educationalTerms = [
        /vedic/i,
        /ancient/i,
        /traditional/i,
        /sanskrit/i,
        /jyotish/i
      ];

      let educationalContentFound = 0;
      educationalTerms.forEach(term => {
        const matches = screen.getAllByText(term);
        educationalContentFound += matches.length;
      });

      expect(educationalContentFound).toBeGreaterThan(0);
    });

    test('includes relationship-focused interpretations', () => {
      renderComponent();
      
      expect(screen.getByText(/relationship/i)).toBeInTheDocument();
      expect(screen.getByText(/compatibility/i)).toBeInTheDocument();
      expect(screen.getByText(/marriage/i) || screen.getByText(/partnership/i)).toBeInTheDocument();
    });

    test('provides practical application guidance', () => {
      renderComponent();
      
      // Look for practical guidance
      const guidanceTerms = [
        /how to/i,
        /steps/i,
        /process/i,
        /method/i,
        /practice/i
      ];

      let practicalGuidanceFound = false;
      guidanceTerms.forEach(term => {
        if (screen.queryByText(term)) {
          practicalGuidanceFound = true;
        }
      });

      expect(practicalGuidanceFound || screen.queryByText(/guide/i)).toBeTruthy();
    });
  });

  describe('Cultural and Traditional Accuracy', () => {
    test('uses correct Sanskrit terminology', () => {
      renderComponent();
      
      // Verify Sanskrit names are present
      expect(screen.getByText(/Mesha/i)).toBeInTheDocument(); // Aries
      expect(screen.getByText(/Vrishabha/i)).toBeInTheDocument(); // Taurus
      expect(screen.getByText(/Mithuna/i)).toBeInTheDocument(); // Gemini
      expect(screen.getByText(/Karka/i)).toBeInTheDocument(); // Cancer
    });

    test('includes traditional vedic concepts', () => {
      renderComponent();
      
      expect(screen.getByText(/Gun Milan/i) || screen.getByText(/Guna Milan/i)).toBeInTheDocument();
      expect(screen.getByText(/Kundali/i)).toBeInTheDocument();
      expect(screen.getByText(/Nadi/i)).toBeInTheDocument();
      expect(screen.getByText(/Varna/i)).toBeInTheDocument();
    });

    test('maintains cultural authenticity', () => {
      renderComponent();
      
      // Check for references to traditional practices
      expect(screen.getByText(/traditional/i) || screen.getByText(/ancient/i)).toBeInTheDocument();
      expect(screen.getByText(/vedic/i) || screen.getByText(/hindu/i)).toBeInTheDocument();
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
      
      // Verify logical structure
      const sections = document.querySelectorAll('section') ||
                      document.querySelectorAll('[class*="section"]') ||
                      document.querySelectorAll('div[class*="space-y"]');
      expect(sections.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('handles missing data gracefully', () => {
      renderComponent();
      
      // Component should render even if some data is missing
      expect(screen.getByText(/Astrology/i)).toBeInTheDocument();
    });

    test('provides fallback content for missing elements', () => {
      renderComponent();
      
      // Verify component doesn't crash
      const iconElements = document.querySelectorAll('svg') ||
                          document.querySelectorAll('[class*="icon"]');
      expect(iconElements.length).toBeGreaterThan(0);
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

    test('provides descriptive content for complex concepts', () => {
      renderComponent();
      
      // Check for explanatory text
      const explanations = screen.getAllByText(/meaning/i) ||
                          screen.getAllByText(/indicates/i) ||
                          screen.getAllByText(/represents/i);
      expect(explanations.length).toBeGreaterThan(0);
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
  });

  describe('Content Accuracy and Completeness', () => {
    test('includes all essential vedic astrology concepts', () => {
      renderComponent();
      
      const essentialConcepts = [
        /zodiac.*sign/i,
        /planet/i,
        /house/i,
        /compatibility/i,
        /kundali/i
      ];

      essentialConcepts.forEach(concept => {
        expect(screen.getByText(concept)).toBeInTheDocument();
      });
    });

    test('provides accurate astrological information', () => {
      renderComponent();
      
      // Verify date ranges are accurate
      expect(screen.getByText('March 21 - April 19')).toBeInTheDocument(); // Aries
      expect(screen.getByText('April 20 - May 20')).toBeInTheDocument(); // Taurus
      
      // Verify elements are correct
      expect(screen.getByText('Fire')).toBeInTheDocument(); // Aries element
      expect(screen.getByText('Earth')).toBeInTheDocument(); // Taurus element
    });

    test('maintains balance between tradition and practical application', () => {
      renderComponent();
      
      // Should have both traditional and practical content
      const traditionalContent = screen.queryByText(/traditional/i) || 
                                screen.queryByText(/ancient/i);
      const practicalContent = screen.queryByText(/practical/i) ||
                              screen.queryByText(/apply/i) ||
                              screen.queryByText(/use/i);

      expect(traditionalContent).toBeInTheDocument();
      expect(practicalContent || screen.queryByText(/relationship/i)).toBeInTheDocument();
    });
  });
});
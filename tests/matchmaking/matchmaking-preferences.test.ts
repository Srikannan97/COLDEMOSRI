import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MatchmakingPreferences from '../../src/components/profile/MatchmakingPreferences';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Heart: () => <div data-testid="heart-icon">Heart</div>,
  Star: () => <div data-testid="star-icon">Star</div>,
  Users: () => <div data-testid="users-icon">Users</div>,
  MapPin: () => <div data-testid="map-pin-icon">MapPin</div>,
  Calendar: () => <div data-testid="calendar-icon">Calendar</div>,
  Search: () => <div data-testid="search-icon">Search</div>,
  Filter: () => <div data-testid="filter-icon">Filter</div>,
  Sliders: () => <div data-testid="sliders-icon">Sliders</div>,
  Hand: () => <div data-testid="hand-icon">Hand</div>,
  Hash: () => <div data-testid="hash-icon">Hash</div>,
  PenTool: () => <div data-testid="pen-tool-icon">PenTool</div>,
  Shield: () => <div data-testid="shield-icon">Shield</div>,
  Target: () => <div data-testid="target-icon">Target</div>,
  Info: () => <div data-testid="info-icon">Info</div>,
  Check: () => <div data-testid="check-icon">Check</div>,
  Loader: () => <div data-testid="loader-icon">Loader</div>,
  AlertCircle: () => <div data-testid="alert-circle-icon">AlertCircle</div>,
}));

describe('MatchmakingPreferences', () => {
  const mockOnSave = jest.fn();
  
  const mockPreferences = {
    age_range: { min: 25, max: 35 },
    gender_preference: ['woman'],
    location_range_miles: 50,
    distance_preference: 'flexible',
    relationship_type: 'Long-term committed relationship',
    timeline_expectations: 'Within the next year',
    family_plans: 'Definitely want children',
    children_preference: 'Want children with partner',
    lifestyle_importance: {
      education: 3,
      occupation: 2,
      income: 2,
      religion: 4,
      political_views: 2,
      exercise_habits: 3,
      social_habits: 3,
      communication_style: 5,
    },
    deal_breakers: ['Smoking', 'Dishonesty'],
    personality_traits: ['Compassionate', 'Humorous', 'Intellectual'],
    values_importance: ['Honesty', 'Communication', 'Growth'],
    hobbies_match_importance: 3,
    cultural_background_importance: 2,
  };

  const mockSpiritualPreferences = {
    spiritual_insights: {
      palmistry_weight: 3,
      astrology_weight: 4,
      numerology_weight: 2,
      handwriting_weight: 3,
      compatibility_threshold: 75,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnSave.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders the main component with header and navigation', async () => {
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      expect(screen.getByText('Matchmaking Preferences')).toBeInTheDocument();
      expect(screen.getByText('Help us find your ideal match by setting your preferences and priorities')).toBeInTheDocument();
      
      // Check section navigation
      expect(screen.getByText('Demographics')).toBeInTheDocument();
      expect(screen.getByText('Relationship Goals')).toBeInTheDocument();
      expect(screen.getByText('Lifestyle Match')).toBeInTheDocument();
      expect(screen.getByText('Spiritual Insights')).toBeInTheDocument();
      expect(screen.getByText('Advanced')).toBeInTheDocument();
    });

    it('loads existing preferences correctly', async () => {
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        // Check that existing values are populated
        expect(screen.getByText('Age Range: 25 - 35 years old')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Long-term committed relationship')).toBeInTheDocument();
      });
    });

    it('shows section navigation with proper icons', async () => {
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      expect(screen.getByTestId('users-icon')).toBeInTheDocument();
      expect(screen.getByTestId('heart-icon')).toBeInTheDocument();
      expect(screen.getByTestId('target-icon')).toBeInTheDocument();
      expect(screen.getByTestId('star-icon')).toBeInTheDocument();
      expect(screen.getByTestId('sliders-icon')).toBeInTheDocument();
    });
  });

  describe('Demographics Section', () => {
    it('handles age range adjustments', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Age Range: 25 - 35 years old')).toBeInTheDocument();
      });

      // Adjust minimum age
      const minAgeSlider = screen.getAllByRole('slider')[0];
      fireEvent.change(minAgeSlider, { target: { value: '28' } });

      await waitFor(() => {
        expect(screen.getByText('Age Range: 28 - 35 years old')).toBeInTheDocument();
      });

      // Adjust maximum age
      const maxAgeSlider = screen.getAllByRole('slider')[1];
      fireEvent.change(maxAgeSlider, { target: { value: '40' } });

      await waitFor(() => {
        expect(screen.getByText('Age Range: 28 - 40 years old')).toBeInTheDocument();
      });
    });

    it('validates age range inputs', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Set invalid age range (min >= max)
      const minAgeSlider = screen.getAllByRole('slider')[0];
      const maxAgeSlider = screen.getAllByRole('slider')[1];
      
      fireEvent.change(maxAgeSlider, { target: { value: '25' } });
      fireEvent.change(minAgeSlider, { target: { value: '30' } });

      // Try to submit form
      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Minimum age must be less than maximum age')).toBeInTheDocument();
        expect(mockOnSave).not.toHaveBeenCalled();
      });
    });

    it('handles gender preference selection', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={null}
          spiritualPreferences={null}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        expect(screen.getByText("I'm interested in meeting: *")).toBeInTheDocument();
      });

      // Select gender preferences
      const womenCheckbox = screen.getByLabelText('Women');
      const menCheckbox = screen.getByLabelText('Men');
      
      await user.click(womenCheckbox);
      await user.click(menCheckbox);

      expect(womenCheckbox).toBeChecked();
      expect(menCheckbox).toBeChecked();
    });

    it('validates required gender preference', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={null}
          spiritualPreferences={null}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Try to submit without selecting gender preference
      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please select at least one gender preference')).toBeInTheDocument();
        expect(mockOnSave).not.toHaveBeenCalled();
      });
    });

    it('handles location distance preferences', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Distance: Within 50 miles')).toBeInTheDocument();
      });

      // Adjust distance range
      const distanceSlider = screen.getByRole('slider', { name: /distance/i });
      fireEvent.change(distanceSlider, { target: { value: '100' } });

      await waitFor(() => {
        expect(screen.getByText('Distance: Within 100 miles')).toBeInTheDocument();
      });

      // Change distance flexibility
      const flexibilitySelect = screen.getByDisplayValue('Flexible - open to exceptions for great matches');
      await user.selectOptions(flexibilitySelect, 'strict');
      
      expect(flexibilitySelect).toHaveValue('strict');
    });
  });

  describe('Relationship Goals Section', () => {
    it('navigates to relationship goals section', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const relationshipTab = screen.getByText('Relationship Goals');
      await user.click(relationshipTab);

      await waitFor(() => {
        expect(screen.getByText("I'm looking for: *")).toBeInTheDocument();
        expect(screen.getByText('Timeline Expectations')).toBeInTheDocument();
        expect(screen.getByText('Family Plans')).toBeInTheDocument();
        expect(screen.getByText('Children Preference')).toBeInTheDocument();
      });
    });

    it('validates required relationship type', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={null}
          spiritualPreferences={null}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Navigate to relationship tab
      const relationshipTab = screen.getByText('Relationship Goals');
      await user.click(relationshipTab);

      // Try to submit without selecting relationship type
      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText("Please specify what type of relationship you're looking for")).toBeInTheDocument();
        expect(mockOnSave).not.toHaveBeenCalled();
      });
    });

    it('handles relationship goal selections', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const relationshipTab = screen.getByText('Relationship Goals');
      await user.click(relationshipTab);

      await waitFor(() => {
        // Test relationship type selection
        const relationshipSelect = screen.getByDisplayValue('Long-term committed relationship');
        await user.selectOptions(relationshipSelect, 'Marriage');
        expect(relationshipSelect).toHaveValue('Marriage');

        // Test timeline selection
        const timelineSelect = screen.getByDisplayValue('Within the next year');
        await user.selectOptions(timelineSelect, 'No rush, when it feels right');
        expect(timelineSelect).toHaveValue('No rush, when it feels right');

        // Test family plans selection
        const familySelect = screen.getByDisplayValue('Definitely want children');
        await user.selectOptions(familySelect, 'Not sure about children');
        expect(familySelect).toHaveValue('Not sure about children');
      });
    });
  });

  describe('Lifestyle Match Section', () => {
    it('navigates to lifestyle section and displays importance sliders', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const lifestyleTab = screen.getByText('Lifestyle Match');
      await user.click(lifestyleTab);

      await waitFor(() => {
        expect(screen.getByText('Lifestyle Compatibility Importance')).toBeInTheDocument();
        expect(screen.getByText('Rate how important each factor is when matching with potential partners')).toBeInTheDocument();
        
        // Check for importance categories
        expect(screen.getByText('Education Level')).toBeInTheDocument();
        expect(screen.getByText('Occupation/Career')).toBeInTheDocument();
        expect(screen.getByText('Income Level')).toBeInTheDocument();
        expect(screen.getByText('Religious Beliefs')).toBeInTheDocument();
        expect(screen.getByText('Communication Style')).toBeInTheDocument();
      });
    });

    it('handles importance level adjustments', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const lifestyleTab = screen.getByText('Lifestyle Match');
      await user.click(lifestyleTab);

      await waitFor(() => {
        // Find and adjust education importance slider
        const educationSlider = screen.getAllByRole('slider')[2]; // Skip age range sliders
        fireEvent.change(educationSlider, { target: { value: '5' } });
        
        expect(screen.getByText('Extremely Important')).toBeInTheDocument();
      });
    });

    it('handles deal breaker selections', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const lifestyleTab = screen.getByText('Lifestyle Match');
      await user.click(lifestyleTab);

      await waitFor(() => {
        expect(screen.getByText('Deal Breakers')).toBeInTheDocument();
        
        // Check existing deal breakers are selected
        const smokingCheckbox = screen.getByLabelText('Smoking');
        const dishonestyCheckbox = screen.getByLabelText('Dishonesty');
        
        expect(smokingCheckbox).toBeChecked();
        expect(dishonestyCheckbox).toBeChecked();
        
        // Add new deal breaker
        const heavyDrinkingCheckbox = screen.getByLabelText('Heavy drinking');
        await user.click(heavyDrinkingCheckbox);
        
        expect(heavyDrinkingCheckbox).toBeChecked();
      });
    });
  });

  describe('Spiritual Insights Section', () => {
    it('navigates to spiritual insights section', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const spiritualTab = screen.getByText('Spiritual Insights');
      await user.click(spiritualTab);

      await waitFor(() => {
        expect(screen.getByText('Spiritual Insights Weighting')).toBeInTheDocument();
        expect(screen.getByText('Customize how much weight each spiritual insight carries in your compatibility matching')).toBeInTheDocument();
        
        // Check for spiritual modalities
        expect(screen.getByText('Palmistry Analysis')).toBeInTheDocument();
        expect(screen.getByText('Astrology Compatibility')).toBeInTheDocument();
        expect(screen.getByText('Numerology Matching')).toBeInTheDocument();
        expect(screen.getByText('Handwriting Analysis')).toBeInTheDocument();
      });
    });

    it('handles spiritual insight weight adjustments', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const spiritualTab = screen.getByText('Spiritual Insights');
      await user.click(spiritualTab);

      await waitFor(() => {
        // Adjust palmistry weight
        const palmistrySliders = screen.getAllByRole('slider');
        const palmistrySlider = palmistrySliders.find(slider => 
          slider.closest('div')?.textContent?.includes('Palmistry')
        );
        
        if (palmistrySlider) {
          fireEvent.change(palmistrySlider, { target: { value: '5' } });
          expect(screen.getByText('Extremely Important')).toBeInTheDocument();
        }
      });
    });

    it('handles compatibility threshold adjustment', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const spiritualTab = screen.getByText('Spiritual Insights');
      await user.click(spiritualTab);

      await waitFor(() => {
        expect(screen.getByText('Minimum Compatibility Threshold: 75%')).toBeInTheDocument();
        
        // Adjust threshold
        const thresholdSlider = screen.getByRole('slider', { name: /minimum compatibility threshold/i });
        fireEvent.change(thresholdSlider, { target: { value: '85' } });
        
        expect(screen.getByText('Minimum Compatibility Threshold: 85%')).toBeInTheDocument();
      });
    });
  });

  describe('Advanced Preferences Section', () => {
    it('navigates to advanced section and shows personality traits', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const advancedTab = screen.getByText('Advanced');
      await user.click(advancedTab);

      await waitFor(() => {
        expect(screen.getByText('Advanced Preferences')).toBeInTheDocument();
        expect(screen.getByText('Desired Personality Traits')).toBeInTheDocument();
        expect(screen.getByText('Important Values')).toBeInTheDocument();
        
        // Check some personality traits
        expect(screen.getByLabelText('Compassionate')).toBeChecked();
        expect(screen.getByLabelText('Humorous')).toBeChecked();
        expect(screen.getByLabelText('Intellectual')).toBeChecked();
      });
    });

    it('handles personality trait selections', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const advancedTab = screen.getByText('Advanced');
      await user.click(advancedTab);

      await waitFor(() => {
        // Add new personality trait
        const adventurousCheckbox = screen.getByLabelText('Adventurous');
        await user.click(adventurousCheckbox);
        
        expect(adventurousCheckbox).toBeChecked();
        
        // Remove existing trait
        const compassionateCheckbox = screen.getByLabelText('Compassionate');
        await user.click(compassionateCheckbox);
        
        expect(compassionateCheckbox).not.toBeChecked();
      });
    });

    it('handles values importance selections', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const advancedTab = screen.getByText('Advanced');
      await user.click(advancedTab);

      await waitFor(() => {
        // Check existing values are selected
        expect(screen.getByLabelText('Honesty')).toBeChecked();
        expect(screen.getByLabelText('Communication')).toBeChecked();
        expect(screen.getByLabelText('Growth')).toBeChecked();
        
        // Add new value
        const loyaltyCheckbox = screen.getByLabelText('Loyalty');
        await user.click(loyaltyCheckbox);
        
        expect(loyaltyCheckbox).toBeChecked();
      });
    });

    it('handles additional preference sliders', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const advancedTab = screen.getByText('Advanced');
      await user.click(advancedTab);

      await waitFor(() => {
        expect(screen.getByText('Shared Hobbies/Interests')).toBeInTheDocument();
        expect(screen.getByText('Cultural Background')).toBeInTheDocument();
        
        // Adjust hobbies importance
        const hobbiesSlider = screen.getByRole('slider', { name: /shared hobbies/i });
        fireEvent.change(hobbiesSlider, { target: { value: '5' } });
        
        expect(screen.getByText('Extremely Important')).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('saves preferences successfully', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Save Preferences')).toBeInTheDocument();
      });

      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith({
          matchmaking_preferences: expect.objectContaining({
            age_range: { min: 25, max: 35 },
            gender_preference: ['woman'],
            relationship_type: 'Long-term committed relationship',
          }),
          spiritual_preferences: {
            spiritual_insights: expect.objectContaining({
              palmistry_weight: 3,
              astrology_weight: 4,
              numerology_weight: 2,
              handwriting_weight: 3,
              compatibility_threshold: 75,
            }),
          },
        });
      });
    });

    it('shows loading state during save', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={true}
        />
      );

      const saveButton = screen.getByText('Saving...');
      expect(saveButton).toBeDisabled();
      expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
    });

    it('shows unsaved changes indicator', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Make a change
      const descriptionInput = screen.getAllByRole('slider')[0];
      fireEvent.change(descriptionInput, { target: { value: '30' } });

      await waitFor(() => {
        expect(screen.getByText('You have unsaved changes')).toBeInTheDocument();
      });
    });

    it('disables save button when no changes made', async () => {
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        const saveButton = screen.getByText('Save Preferences');
        expect(saveButton).toBeDisabled();
      });
    });
  });

  describe('Error Handling', () => {
    it('prevents submission with validation errors', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={null}
          spiritualPreferences={null}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Try to submit without required fields
      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please select at least one gender preference')).toBeInTheDocument();
        expect(mockOnSave).not.toHaveBeenCalled();
      });
    });

    it('clears errors when fields are corrected', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={null}
          spiritualPreferences={null}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Generate error
      const saveButton = screen.getByText('Save Preferences');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please select at least one gender preference')).toBeInTheDocument();
      });

      // Fix error
      const womenCheckbox = screen.getByLabelText('Women');
      await user.click(womenCheckbox);

      await waitFor(() => {
        expect(screen.queryByText('Please select at least one gender preference')).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper form labels and structure', async () => {
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      await waitFor(() => {
        // Check for required field indicators
        expect(screen.getByText("I'm interested in meeting: *")).toBeInTheDocument();
        
        // Check for form structure
        const form = screen.getByRole('form') || screen.getByText('Save Preferences').closest('form');
        expect(form).toBeInTheDocument();
      });
    });

    it('supports keyboard navigation between sections', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      // Test tab navigation
      const demographicsTab = screen.getByText('Demographics');
      const relationshipTab = screen.getByText('Relationship Goals');
      
      demographicsTab.focus();
      expect(document.activeElement).toBe(demographicsTab);
      
      // Navigate with keyboard
      await user.tab();
      // Next focusable element should be accessible
    });

    it('provides proper ARIA attributes for sliders', async () => {
      const user = userEvent.setup();
      
      render(
        <MatchmakingPreferences
          preferences={mockPreferences}
          spiritualPreferences={mockSpiritualPreferences}
          onSave={mockOnSave}
          saving={false}
        />
      );

      const lifestyleTab = screen.getByText('Lifestyle Match');
      await user.click(lifestyleTab);

      await waitFor(() => {
        const sliders = screen.getAllByRole('slider');
        sliders.forEach(slider => {
          expect(slider).toHaveAttribute('min');
          expect(slider).toHaveAttribute('max');
          expect(slider).toHaveAttribute('value');
        });
      });
    });
  });
});
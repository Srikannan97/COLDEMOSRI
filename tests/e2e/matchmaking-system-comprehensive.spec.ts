import { test, expect, Page } from '@playwright/test';

// Matchmaking System Comprehensive Test Suite
// Test Coverage: TC400-TC426 (27 test cases)
// Business-Critical Feature: Individual Profiles & Compatibility Matching

class MatchmakingTestUtils {
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({ path: `test-results/matchmaking-${name}-${Date.now()}.png`, fullPage: true });
  }

  static async simulateSwipe(page: Page, direction: 'left' | 'right'): Promise<void> {
    const profileCard = page.locator('[data-testid="profile-card"]');
    const startX = direction === 'right' ? 200 : 600;
    const endX = direction === 'right' ? 600 : 200;
    
    await profileCard.hover();
    await page.mouse.down();
    await page.mouse.move(startX, 300);
    await page.mouse.move(endX, 300);
    await page.mouse.up();
  }

  static async waitForMatchAlgorithm(page: Page): Promise<void> {
    await page.waitForSelector('[data-testid="matching-progress"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="matches-loaded"]', { timeout: 15000 });
  }

  static generateTestProfile(type: 'detailed' | 'minimal' | 'spiritual'): any {
    const baseProfile = {
      name: 'Test User',
      age: 28,
      location: 'San Francisco, CA',
      bio: 'Looking for meaningful connections',
      interests: ['reading', 'hiking', 'cooking']
    };

    if (type === 'detailed') {
      return {
        ...baseProfile,
        education: 'College Graduate',
        profession: 'Software Engineer',
        relationshipGoals: 'long-term relationship',
        lifestyle: 'active',
        values: ['honesty', 'adventure', 'growth']
      };
    }

    if (type === 'spiritual') {
      return {
        ...baseProfile,
        spiritualBeliefs: 'Buddhist',
        practiceFrequency: 'daily',
        seekingSimilarBeliefs: true,
        palmistryResults: { lifeLine: 'strong', heartLine: 'passionate' },
        astrologySign: 'Leo',
        numerologyPath: 7
      };
    }

    return baseProfile;
  }
}

test.describe('Matchmaking System - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-testid="email-input"]', 'matchmaker@test.com');
    await page.fill('[data-testid="password-input"]', 'TestPassword123!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
    await MatchmakingTestUtils.takeScreenshot(page, 'setup-complete');
  });

  // TC400: Individual Profile Creation & Management
  test('TC400: Complete individual profile creation with all fields', async ({ page }) => {
    await page.click('[data-testid="profile-menu"]');
    await page.click('[data-testid="individual-profile"]');
    
    // Personal Information
    await page.fill('[data-testid="profile-name"]', 'Alex Thompson');
    await page.fill('[data-testid="profile-age"]', '29');
    await page.selectOption('[data-testid="profile-gender"]', 'Non-binary');
    await page.fill('[data-testid="profile-location"]', 'Austin, TX');
    await page.fill('[data-testid="profile-bio"]', 'Passionate about technology, nature, and meaningful conversations. Looking for someone who shares similar values and interests.');
    
    // Interests and Hobbies
    await page.click('[data-testid="interest-technology"]');
    await page.click('[data-testid="interest-hiking"]');
    await page.click('[data-testid="interest-cooking"]');
    await page.click('[data-testid="interest-music"]');
    
    // Lifestyle Preferences
    await page.selectOption('[data-testid="lifestyle-activity"]', 'Very Active');
    await page.selectOption('[data-testid="lifestyle-social"]', 'Moderately Social');
    await page.selectOption('[data-testid="lifestyle-travel"]', 'Love to Travel');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'profile-creation-form');
    
    await page.click('[data-testid="save-profile-button"]');
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-complete-indicator"]')).toHaveText('100% Complete');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'profile-creation-success');
  });

  // TC401: Profile Photo Upload and Management
  test('TC401: Upload and manage multiple profile photos', async ({ page }) => {
    await page.goto('/profile/photos');
    
    // Upload primary photo
    const primaryPhoto = page.locator('[data-testid="primary-photo-upload"]');
    await primaryPhoto.setInputFiles('tests/fixtures/profile-photo-1.jpg');
    await page.waitForSelector('[data-testid="photo-upload-success"]');
    
    // Upload additional photos
    for (let i = 2; i <= 4; i++) {
      const additionalPhoto = page.locator(`[data-testid="additional-photo-upload-${i}"]`);
      await additionalPhoto.setInputFiles(`tests/fixtures/profile-photo-${i}.jpg`);
      await page.waitForSelector(`[data-testid="photo-${i}-uploaded"]`);
    }
    
    // Reorder photos
    await page.dragAndDrop('[data-testid="photo-2"]', '[data-testid="photo-1-position"]');
    await expect(page.locator('[data-testid="primary-photo"]')).toHaveAttribute('src', /profile-photo-2/);
    
    // Delete a photo
    await page.hover('[data-testid="photo-3"]');
    await page.click('[data-testid="delete-photo-3"]');
    await page.click('[data-testid="confirm-delete"]');
    await expect(page.locator('[data-testid="photo-3"]')).not.toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'photo-management-complete');
  });

  // TC402: Compatibility Algorithm Configuration
  test('TC402: Configure compatibility preferences and weights', async ({ page }) => {
    await page.goto('/profile/compatibility');
    
    // Age preferences
    await page.fill('[data-testid="min-age"]', '25');
    await page.fill('[data-testid="max-age"]', '35');
    
    // Location preferences
    await page.fill('[data-testid="max-distance"]', '50');
    await page.check('[data-testid="willing-to-relocate"]');
    
    // Interest compatibility weight
    await page.locator('[data-testid="interest-weight-slider"]').fill('80');
    
    // Lifestyle compatibility weight
    await page.locator('[data-testid="lifestyle-weight-slider"]').fill('70');
    
    // Values compatibility weight
    await page.locator('[data-testid="values-weight-slider"]').fill('90');
    
    // Spiritual compatibility weight
    await page.locator('[data-testid="spiritual-weight-slider"]').fill('60');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'compatibility-settings');
    
    await page.click('[data-testid="save-compatibility-settings"]');
    await expect(page.locator('[data-testid="compatibility-saved"]')).toBeVisible();
    
    // Verify algorithm runs with new settings
    await page.goto('/matches');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    await expect(page.locator('[data-testid="updated-matches"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'updated-matches-displayed');
  });

  // TC403: Advanced Matching Filters
  test('TC403: Apply advanced filters for match discovery', async ({ page }) => {
    await page.goto('/matches');
    await page.click('[data-testid="advanced-filters"]');
    
    // Education filter
    await page.selectOption('[data-testid="education-filter"]', 'College Graduate');
    
    // Profession filter
    await page.fill('[data-testid="profession-filter"]', 'Engineering');
    
    // Relationship goals filter
    await page.selectOption('[data-testid="relationship-goals-filter"]', 'Long-term Relationship');
    
    // Lifestyle filters
    await page.check('[data-testid="filter-non-smoker"]');
    await page.check('[data-testid="filter-social-drinker"]');
    await page.check('[data-testid="filter-pet-friendly"]');
    
    // Activity level filter
    await page.selectOption('[data-testid="activity-level-filter"]', 'Very Active');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'advanced-filters-set');
    
    await page.click('[data-testid="apply-filters"]');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify filtered results
    await expect(page.locator('[data-testid="filtered-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="match-count"]')).toContainText(/\d+ matches found/);
    
    // Clear filters
    await page.click('[data-testid="clear-filters"]');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    await expect(page.locator('[data-testid="all-matches"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'filters-cleared');
  });

  // TC404: Match Discovery and Browsing
  test('TC404: Browse and interact with potential matches', async ({ page }) => {
    await page.goto('/discover');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Browse profiles
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('[data-testid="profile-card"]')).toBeVisible();
      
      // View full profile
      await page.click('[data-testid="view-full-profile"]');
      await expect(page.locator('[data-testid="full-profile-modal"]')).toBeVisible();
      await MatchmakingTestUtils.takeScreenshot(page, `full-profile-view-${i + 1}`);
      
      // Check compatibility score
      await expect(page.locator('[data-testid="compatibility-score"]')).toContainText(/\d+%/);
      
      // View compatibility breakdown
      await page.click('[data-testid="compatibility-details"]');
      await expect(page.locator('[data-testid="interests-compatibility"]')).toBeVisible();
      await expect(page.locator('[data-testid="lifestyle-compatibility"]')).toBeVisible();
      await expect(page.locator('[data-testid="values-compatibility"]')).toBeVisible();
      
      await page.click('[data-testid="close-profile-modal"]');
      
      // Swipe or use buttons
      if (i === 0) {
        await MatchmakingTestUtils.simulateSwipe(page, 'right'); // Like
      } else if (i === 1) {
        await page.click('[data-testid="like-button"]');
      } else {
        await MatchmakingTestUtils.simulateSwipe(page, 'left'); // Pass
      }
      
      await page.waitForTimeout(1000); // Wait for next profile to load
    }
    
    await MatchmakingTestUtils.takeScreenshot(page, 'discovery-session-complete');
  });

  // TC405: Match Suggestions and Recommendations
  test('TC405: Receive and interact with daily match suggestions', async ({ page }) => {
    await page.goto('/matches/suggestions');
    
    // Check daily suggestions
    await expect(page.locator('[data-testid="daily-suggestions"]')).toBeVisible();
    await expect(page.locator('[data-testid="suggestion-count"]')).toContainText(/\d+ new suggestions/);
    
    // View top match
    await page.click('[data-testid="top-match-card"]');
    await expect(page.locator('[data-testid="top-match-badge"]')).toBeVisible();
    await expect(page.locator('[data-testid="match-reasoning"]')).toContainText(/Based on your shared interests/);
    
    await MatchmakingTestUtils.takeScreenshot(page, 'top-match-details');
    
    // Interact with suggestion
    await page.click('[data-testid="interested-button"]');
    await expect(page.locator('[data-testid="interest-sent"]')).toBeVisible();
    
    // View more suggestions
    await page.click('[data-testid="view-more-suggestions"]');
    await expect(page.locator('[data-testid="additional-suggestions"]')).toBeVisible();
    
    // Provide feedback on suggestions
    await page.click('[data-testid="suggestion-feedback"]');
    await page.selectOption('[data-testid="feedback-reason"]', 'Not my type');
    await page.fill('[data-testid="feedback-details"]', 'Looking for someone more outdoorsy');
    await page.click('[data-testid="submit-feedback"]');
    await expect(page.locator('[data-testid="feedback-submitted"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'suggestions-feedback-complete');
  });

  // TC406: Mutual Matching and Connection
  test('TC406: Handle mutual matches and initiate connections', async ({ page }) => {
    await page.goto('/matches');
    
    // Simulate mutual match notification
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('new-mutual-match', { 
        detail: { matchId: 'match-123', name: 'Sarah Johnson' }
      }));
    });
    
    await expect(page.locator('[data-testid="mutual-match-notification"]')).toBeVisible();
    await page.click('[data-testid="view-mutual-match"]');
    
    // View mutual match details
    await expect(page.locator('[data-testid="mutual-match-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="its-a-match-message"]')).toContainText("It's a Match!");
    
    await MatchmakingTestUtils.takeScreenshot(page, 'mutual-match-celebration');
    
    // Send first message
    await page.click('[data-testid="send-message-button"]');
    await expect(page.locator('[data-testid="conversation-starter"]')).toBeVisible();
    await page.fill('[data-testid="first-message"]', 'Hi Sarah! I loved reading about your passion for photography. What kind of subjects do you most enjoy capturing?');
    await page.click('[data-testid="send-first-message"]');
    
    await expect(page.locator('[data-testid="conversation-started"]')).toBeVisible();
    await page.waitForURL('/conversations/*');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'first-message-sent');
  });

  // TC407: Profile Visibility and Privacy Settings
  test('TC407: Manage profile visibility and privacy controls', async ({ page }) => {
    await page.goto('/profile/privacy');
    
    // Discovery settings
    await page.check('[data-testid="discoverable-profile"]');
    await page.selectOption('[data-testid="discovery-radius"]', '25 miles');
    
    // Photo visibility
    await page.check('[data-testid="photos-visible-to-matches"]');
    await page.uncheck('[data-testid="photos-visible-to-all"]');
    
    // Contact information visibility
    await page.selectOption('[data-testid="contact-visibility"]', 'After matching');
    
    // Activity status
    await page.check('[data-testid="show-online-status"]');
    await page.uncheck('[data-testid="show-last-active"]');
    
    // Blocking and reporting
    await page.click('[data-testid="blocked-users-management"]');
    await expect(page.locator('[data-testid="blocked-users-list"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'privacy-settings-configured');
    
    await page.click('[data-testid="save-privacy-settings"]');
    await expect(page.locator('[data-testid="privacy-settings-saved"]')).toBeVisible();
    
    // Test privacy in action
    await page.goto('/discover');
    await expect(page.locator('[data-testid="private-mode-indicator"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'privacy-settings-active');
  });

  // TC408: Spiritual Compatibility Matching
  test('TC408: Match based on spiritual beliefs and practices', async ({ page }) => {
    await page.goto('/profile/spiritual');
    
    // Set spiritual preferences
    await page.selectOption('[data-testid="spiritual-belief"]', 'Buddhism');
    await page.selectOption('[data-testid="practice-frequency"]', 'Daily');
    await page.check('[data-testid="seeking-similar-beliefs"]');
    
    // Palmistry preferences
    await page.check('[data-testid="consider-palmistry"]');
    await page.selectOption('[data-testid="palmistry-importance"]', 'Somewhat Important');
    
    // Astrology preferences
    await page.check('[data-testid="consider-astrology"]');
    await page.selectOption('[data-testid="astrology-importance"]', 'Very Important');
    
    // Numerology preferences
    await page.check('[data-testid="consider-numerology"]');
    await page.selectOption('[data-testid="numerology-importance"]', 'Moderately Important');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'spiritual-preferences-set');
    
    await page.click('[data-testid="save-spiritual-preferences"]');
    await expect(page.locator('[data-testid="spiritual-preferences-saved"]')).toBeVisible();
    
    // View spiritual matches
    await page.goto('/matches/spiritual');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await expect(page.locator('[data-testid="spiritual-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="spiritual-compatibility-score"]')).toBeVisible();
    
    // Check compatibility details
    await page.click('[data-testid="first-spiritual-match"]');
    await expect(page.locator('[data-testid="belief-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="practice-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="astrological-compatibility"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'spiritual-match-details');
  });

  // TC409: Location-Based Matching
  test('TC409: Match users based on geographic proximity', async ({ page }) => {
    await page.goto('/profile/location');
    
    // Enable location services
    await page.click('[data-testid="enable-location"]');
    await page.evaluate(() => {
      navigator.geolocation.getCurrentPosition = (success) => {
        success({
          coords: { latitude: 37.7749, longitude: -122.4194 } // San Francisco
        });
      };
    });
    
    // Set location preferences
    await page.fill('[data-testid="search-radius"]', '25');
    await page.selectOption('[data-testid="distance-unit"]', 'miles');
    await page.check('[data-testid="willing-to-travel"]');
    await page.fill('[data-testid="max-travel-distance"]', '100');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'location-preferences-set');
    
    await page.click('[data-testid="save-location-preferences"]');
    
    // View nearby matches
    await page.goto('/matches/nearby');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await expect(page.locator('[data-testid="nearby-matches"]')).toBeVisible();
    await expect(page.locator('[data-testid="distance-indicator"]')).toContainText(/\d+ miles? away/);
    
    // Sort by distance
    await page.selectOption('[data-testid="sort-matches"]', 'distance');
    await page.waitForTimeout(2000);
    
    const distances = await page.locator('[data-testid="distance-indicator"]').allTextContents();
    expect(distances[0]).toMatch(/\d+ miles? away/);
    
    await MatchmakingTestUtils.takeScreenshot(page, 'nearby-matches-sorted');
  });

  // TC410: Age-Based Matching Preferences
  test('TC410: Configure and apply age-based matching criteria', async ({ page }) => {
    await page.goto('/profile/preferences');
    
    // Set age preferences
    await page.fill('[data-testid="min-age-preference"]', '25');
    await page.fill('[data-testid="max-age-preference"]', '35');
    await page.check('[data-testid="strict-age-filtering"]');
    
    // Age importance weight
    await page.locator('[data-testid="age-importance-slider"]').fill('70');
    
    await page.click('[data-testid="save-age-preferences"]');
    await expect(page.locator('[data-testid="age-preferences-saved"]')).toBeVisible();
    
    // Apply age filters in discovery
    await page.goto('/discover');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify all shown profiles are within age range
    const ageElements = await page.locator('[data-testid="profile-age"]').allTextContents();
    for (const ageText of ageElements) {
      const age = parseInt(ageText.replace(/\D/g, ''));
      expect(age).toBeGreaterThanOrEqual(25);
      expect(age).toBeLessThanOrEqual(35);
    }
    
    await MatchmakingTestUtils.takeScreenshot(page, 'age-filtered-matches');
  });

  // TC411: Interest-Based Compatibility
  test('TC411: Match users based on shared interests and hobbies', async ({ page }) => {
    await page.goto('/profile/interests');
    
    // Select diverse interests
    const interests = [
      'hiking', 'cooking', 'photography', 'reading', 'music',
      'travel', 'fitness', 'art', 'technology', 'meditation'
    ];
    
    for (const interest of interests) {
      await page.check(`[data-testid="interest-${interest}"]`);
    }
    
    // Set interest importance
    await page.locator('[data-testid="shared-interests-importance"]').fill('85');
    
    await page.click('[data-testid="save-interests"]');
    await expect(page.locator('[data-testid="interests-saved"]')).toBeVisible();
    
    // View interest-based matches
    await page.goto('/matches/interests');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Check compatibility scores
    await page.click('[data-testid="first-interest-match"]');
    await expect(page.locator('[data-testid="shared-interests-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="interests-compatibility-score"]')).toContainText(/\d+% shared interests/);
    
    // View detailed interest breakdown
    await page.click('[data-testid="interest-compatibility-details"]');
    await expect(page.locator('[data-testid="shared-interests-section"]')).toBeVisible();
    await expect(page.locator('[data-testid="complementary-interests-section"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'interest-compatibility-analysis');
  });

  // TC412: Lifestyle Compatibility Matching
  test('TC412: Match based on lifestyle preferences and habits', async ({ page }) => {
    await page.goto('/profile/lifestyle');
    
    // Activity level
    await page.selectOption('[data-testid="activity-level"]', 'Very Active');
    
    // Social preferences
    await page.selectOption('[data-testid="social-level"]', 'Moderately Social');
    
    // Health habits
    await page.selectOption('[data-testid="smoking-preference"]', 'Non-smoker');
    await page.selectOption('[data-testid="drinking-preference"]', 'Social Drinker');
    await page.selectOption('[data-testid="exercise-frequency"]', 'Daily');
    
    // Work-life balance
    await page.selectOption('[data-testid="work-life-balance"]', 'Balanced');
    
    // Travel preferences
    await page.selectOption('[data-testid="travel-frequency"]', 'Monthly');
    await page.check('[data-testid="loves-adventure"]');
    
    await page.click('[data-testid="save-lifestyle-preferences"]');
    await expect(page.locator('[data-testid="lifestyle-preferences-saved"]')).toBeVisible();
    
    // View lifestyle matches
    await page.goto('/matches/lifestyle');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await expect(page.locator('[data-testid="lifestyle-matches"]')).toBeVisible();
    
    // Check lifestyle compatibility
    await page.click('[data-testid="first-lifestyle-match"]');
    await expect(page.locator('[data-testid="lifestyle-compatibility-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="activity-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="health-habits-compatibility"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'lifestyle-compatibility-details');
  });

  // TC413: Relationship Goals Alignment
  test('TC413: Match users with compatible relationship intentions', async ({ page }) => {
    await page.goto('/profile/relationship-goals');
    
    // Primary relationship goal
    await page.selectOption('[data-testid="primary-goal"]', 'Long-term Relationship');
    
    // Timeline expectations
    await page.selectOption('[data-testid="commitment-timeline"]', '6-12 months');
    
    // Family planning
    await page.selectOption('[data-testid="children-preference"]', 'Want children someday');
    await page.selectOption('[data-testid="family-timeline"]', 'In 2-5 years');
    
    // Relationship style
    await page.check('[data-testid="monogamous"]');
    await page.check('[data-testid="emotionally-available"]');
    
    await page.click('[data-testid="save-relationship-goals"]');
    await expect(page.locator('[data-testid="relationship-goals-saved"]')).toBeVisible();
    
    // Filter matches by goals
    await page.goto('/matches');
    await page.click('[data-testid="filter-by-goals"]');
    await page.selectOption('[data-testid="goal-filter"]', 'Long-term Relationship');
    await page.click('[data-testid="apply-goal-filter"]');
    
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify matches have compatible goals
    await page.click('[data-testid="first-goal-match"]');
    await expect(page.locator('[data-testid="compatible-goals-indicator"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-goal-match"]')).toContainText('Long-term Relationship');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'relationship-goals-compatibility');
  });

  // TC414: Education and Career Compatibility
  test('TC414: Match based on educational background and career paths', async ({ page }) => {
    await page.goto('/profile/professional');
    
    // Education details
    await page.selectOption('[data-testid="education-level"]', 'Graduate Degree');
    await page.fill('[data-testid="field-of-study"]', 'Computer Science');
    await page.fill('[data-testid="school-name"]', 'Stanford University');
    
    // Career information
    await page.fill('[data-testid="profession"]', 'Software Engineer');
    await page.fill('[data-testid="industry"]', 'Technology');
    await page.selectOption('[data-testid="career-stage"]', 'Established Professional');
    
    // Professional values
    await page.check('[data-testid="values-career-growth"]');
    await page.check('[data-testid="values-work-life-balance"]');
    await page.check('[data-testid="values-financial-stability"]');
    
    await page.click('[data-testid="save-professional-profile"]');
    await expect(page.locator('[data-testid="professional-profile-saved"]')).toBeVisible();
    
    // View professional compatibility matches
    await page.goto('/matches/professional');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await expect(page.locator('[data-testid="professional-matches"]')).toBeVisible();
    
    // Check professional compatibility
    await page.click('[data-testid="first-professional-match"]');
    await expect(page.locator('[data-testid="education-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="career-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="professional-values-alignment"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'professional-compatibility-analysis');
  });

  // TC415: Personality-Based Matching
  test('TC415: Match users based on personality traits and compatibility', async ({ page }) => {
    await page.goto('/profile/personality');
    
    // Take personality assessment
    await page.click('[data-testid="start-personality-assessment"]');
    
    // Answer personality questions (simplified for testing)
    const personalityQuestions = [
      'I enjoy meeting new people',
      'I prefer planned activities over spontaneous ones',
      'I tend to be optimistic about the future',
      'I value deep, meaningful conversations',
      'I enjoy trying new experiences'
    ];
    
    for (let i = 0; i < personalityQuestions.length; i++) {
      await page.click(`[data-testid="question-${i}-strongly-agree"]`);
      await page.click('[data-testid="next-question"]');
    }
    
    await page.click('[data-testid="complete-assessment"]');
    await page.waitForSelector('[data-testid="personality-results"]');
    
    // View personality type
    await expect(page.locator('[data-testid="personality-type"]')).toBeVisible();
    await expect(page.locator('[data-testid="personality-traits"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'personality-assessment-results');
    
    // Save personality preferences for matching
    await page.check('[data-testid="seek-complementary-personality"]');
    await page.selectOption('[data-testid="personality-importance"]', 'Very Important');
    
    await page.click('[data-testid="save-personality-preferences"]');
    
    // View personality-based matches
    await page.goto('/matches/personality');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await page.click('[data-testid="first-personality-match"]');
    await expect(page.locator('[data-testid="personality-compatibility-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="complementary-traits"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'personality-match-analysis');
  });

  // TC416: Values-Based Compatibility
  test('TC416: Match users based on core values and beliefs', async ({ page }) => {
    await page.goto('/profile/values');
    
    // Select core values
    const coreValues = [
      'honesty', 'loyalty', 'adventure', 'growth', 'compassion',
      'independence', 'family', 'creativity', 'stability', 'humor'
    ];
    
    for (const value of coreValues.slice(0, 5)) {
      await page.check(`[data-testid="value-${value}"]`);
    }
    
    // Rank top 3 values
    await page.selectOption('[data-testid="top-value-1"]', 'honesty');
    await page.selectOption('[data-testid="top-value-2"]', 'growth');
    await page.selectOption('[data-testid="top-value-3"]', 'compassion');
    
    // Values importance in matching
    await page.locator('[data-testid="values-importance-slider"]').fill('90');
    
    await page.click('[data-testid="save-values"]');
    await expect(page.locator('[data-testid="values-saved"]')).toBeVisible();
    
    // View values-based matches
    await page.goto('/matches/values');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await page.click('[data-testid="first-values-match"]');
    await expect(page.locator('[data-testid="shared-values"]')).toBeVisible();
    await expect(page.locator('[data-testid="values-compatibility-percentage"]')).toContainText(/\d+% values alignment/);
    
    // View detailed values comparison
    await page.click('[data-testid="values-comparison-details"]');
    await expect(page.locator('[data-testid="shared-values-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="complementary-values-list"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'values-compatibility-comparison');
  });

  // TC417: Communication Style Matching
  test('TC417: Match based on communication preferences and styles', async ({ page }) => {
    await page.goto('/profile/communication');
    
    // Communication preferences
    await page.selectOption('[data-testid="communication-frequency"]', 'Daily');
    await page.selectOption('[data-testid="preferred-method"]', 'Mix of text and voice');
    await page.selectOption('[data-testid="response-time-expectation"]', 'Within a few hours');
    
    // Communication style
    await page.check('[data-testid="style-direct"]');
    await page.check('[data-testid="style-empathetic"]');
    await page.check('[data-testid="style-humorous"]');
    
    // Conflict resolution
    await page.selectOption('[data-testid="conflict-style"]', 'Address issues directly');
    
    await page.click('[data-testid="save-communication-preferences"]');
    await expect(page.locator('[data-testid="communication-preferences-saved"]')).toBeVisible();
    
    // View communication-compatible matches
    await page.goto('/matches/communication');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    await page.click('[data-testid="first-communication-match"]');
    await expect(page.locator('[data-testid="communication-compatibility"]')).toBeVisible();
    await expect(page.locator('[data-testid="compatible-communication-styles"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'communication-style-compatibility');
  });

  // TC418: Physical Attraction Preferences
  test('TC418: Configure physical attraction and appearance preferences', async ({ page }) => {
    await page.goto('/profile/preferences/physical');
    
    // Height preferences
    await page.fill('[data-testid="min-height"]', '5\'6"');
    await page.fill('[data-testid="max-height"]', '6\'2"');
    
    // Body type preferences
    await page.check('[data-testid="body-type-athletic"]');
    await page.check('[data-testid="body-type-average"]');
    
    // Physical activity level
    await page.selectOption('[data-testid="fitness-importance"]', 'Somewhat Important');
    
    // Appearance importance
    await page.locator('[data-testid="appearance-importance-slider"]').fill('50');
    
    await page.click('[data-testid="save-physical-preferences"]');
    await expect(page.locator('[data-testid="physical-preferences-saved"]')).toBeVisible();
    
    // Apply physical preferences in matching
    await page.goto('/discover');
    await page.click('[data-testid="apply-physical-filters"]');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify preferences are applied
    await expect(page.locator('[data-testid="filtered-by-preferences"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'physical-preferences-applied');
  });

  // TC419: Deal Breakers and Must-Haves
  test('TC419: Configure deal breakers and essential requirements', async ({ page }) => {
    await page.goto('/profile/requirements');
    
    // Deal breakers
    await page.check('[data-testid="dealbreaker-smoking"]');
    await page.check('[data-testid="dealbreaker-different-religion"]');
    await page.check('[data-testid="dealbreaker-long-distance"]');
    
    // Must-haves
    await page.check('[data-testid="musthave-college-education"]');
    await page.check('[data-testid="musthave-stable-career"]');
    await page.check('[data-testid="musthave-similar-life-goals"]');
    
    // Custom deal breaker
    await page.fill('[data-testid="custom-dealbreaker"]', 'No pets');
    await page.click('[data-testid="add-custom-dealbreaker"]');
    
    await page.click('[data-testid="save-requirements"]');
    await expect(page.locator('[data-testid="requirements-saved"]')).toBeVisible();
    
    // Test deal breaker filtering
    await page.goto('/matches');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify no matches violate deal breakers
    const matchCards = await page.locator('[data-testid="match-card"]').count();
    for (let i = 0; i < Math.min(matchCards, 3); i++) {
      await page.click(`[data-testid="match-card"]:nth-child(${i + 1})`);
      await expect(page.locator('[data-testid="no-dealbreakers-violated"]')).toBeVisible();
      await page.click('[data-testid="close-match-details"]');
    }
    
    await MatchmakingTestUtils.takeScreenshot(page, 'dealbreaker-filtering-active');
  });

  // TC420: Match Quality Scoring
  test('TC420: View and understand match quality scores', async ({ page }) => {
    await page.goto('/matches');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // View match with highest score
    await page.click('[data-testid="highest-score-match"]');
    await expect(page.locator('[data-testid="overall-compatibility-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="score-percentage"]')).toContainText(/\d+%/);
    
    // View score breakdown
    await page.click('[data-testid="score-breakdown"]');
    await expect(page.locator('[data-testid="interests-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="lifestyle-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="values-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="goals-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="communication-score"]')).toBeVisible();
    
    // View explanation of scoring
    await page.click('[data-testid="how-scoring-works"]');
    await expect(page.locator('[data-testid="scoring-explanation"]')).toBeVisible();
    await expect(page.locator('[data-testid="algorithm-factors"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'match-quality-scoring-details');
    
    // Compare with lower-scored match
    await page.click('[data-testid="compare-matches"]');
    await page.selectOption('[data-testid="compare-with"]', 'lower-scored-match');
    await page.click('[data-testid="run-comparison"]');
    
    await expect(page.locator('[data-testid="match-comparison-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="comparison-insights"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'match-comparison-analysis');
  });

  // TC421: Matching Algorithm Feedback
  test('TC421: Provide feedback to improve matching algorithm', async ({ page }) => {
    await page.goto('/matches/feedback');
    
    // Rate recent matches
    const recentMatches = await page.locator('[data-testid^="recent-match-"]').count();
    
    for (let i = 0; i < Math.min(recentMatches, 3); i++) {
      await page.click(`[data-testid="recent-match-${i}"] [data-testid="rate-match"]`);
      await page.click('[data-testid="rating-4-stars"]'); // Good match
      
      await page.selectOption('[data-testid="feedback-reason"]', 'Great compatibility');
      await page.fill('[data-testid="feedback-details"]', 'Shared interests and values aligned well');
      await page.click('[data-testid="submit-match-feedback"]');
      await expect(page.locator('[data-testid="feedback-submitted"]')).toBeVisible();
    }
    
    // Provide algorithm improvement suggestions
    await page.click('[data-testid="suggest-improvements"]');
    await page.check('[data-testid="improve-personality-matching"]');
    await page.check('[data-testid="improve-lifestyle-compatibility"]');
    await page.fill('[data-testid="improvement-details"]', 'Consider adding compatibility based on weekend activities and social energy levels');
    
    await page.click('[data-testid="submit-improvement-suggestions"]');
    await expect(page.locator('[data-testid="suggestions-submitted"]')).toBeVisible();
    
    // View personalized algorithm insights
    await page.click('[data-testid="view-algorithm-insights"]');
    await expect(page.locator('[data-testid="personal-matching-patterns"]')).toBeVisible();
    await expect(page.locator('[data-testid="algorithm-learning-progress"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'algorithm-feedback-complete');
  });

  // TC422: Advanced Search and Filters
  test('TC422: Use comprehensive search with multiple filter combinations', async ({ page }) => {
    await page.goto('/search/advanced');
    
    // Basic demographics
    await page.fill('[data-testid="age-range-min"]', '26');
    await page.fill('[data-testid="age-range-max"]', '34');
    await page.fill('[data-testid="location-radius"]', '40');
    
    // Education and career
    await page.selectOption('[data-testid="education-level"]', 'College Graduate');
    await page.selectOption('[data-testid="income-range"]', '$50k-$100k');
    await page.fill('[data-testid="profession-keyword"]', 'Engineer');
    
    // Lifestyle filters
    await page.selectOption('[data-testid="activity-level"]', 'Active');
    await page.selectOption('[data-testid="smoking-status"]', 'Non-smoker');
    await page.selectOption('[data-testid="drinking-status"]', 'Social');
    
    // Relationship preferences
    await page.selectOption('[data-testid="relationship-goal"]', 'Long-term');
    await page.selectOption('[data-testid="children-status"]', 'Want children');
    
    // Physical preferences
    await page.fill('[data-testid="height-min"]', '5\'4"');
    await page.fill('[data-testid="height-max"]', '6\'0"');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'advanced-search-filters-set');
    
    await page.click('[data-testid="run-advanced-search"]');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    // Verify search results
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="results-count"]')).toContainText(/\d+ profiles found/);
    
    // Save search criteria
    await page.click('[data-testid="save-search"]');
    await page.fill('[data-testid="search-name"]', 'My Ideal Match Criteria');
    await page.click('[data-testid="confirm-save-search"]');
    await expect(page.locator('[data-testid="search-saved"]')).toBeVisible();
    
    // Test saved search
    await page.click('[data-testid="saved-searches"]');
    await page.click('[data-testid="load-saved-search"]');
    await expect(page.locator('[data-testid="search-criteria-loaded"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'saved-search-loaded');
  });

  // TC423: Match History and Analytics
  test('TC423: View matching history and success analytics', async ({ page }) => {
    await page.goto('/matches/analytics');
    
    // View match statistics
    await expect(page.locator('[data-testid="total-matches-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="mutual-matches-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="conversations-started-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="dates-arranged-count"]')).toBeVisible();
    
    // View matching trends
    await page.click('[data-testid="view-trends"]');
    await expect(page.locator('[data-testid="matching-trends-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-rate-trend"]')).toBeVisible();
    
    // Profile performance insights
    await page.click('[data-testid="profile-performance"]');
    await expect(page.locator('[data-testid="profile-views-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-likes-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="response-rate"]')).toBeVisible();
    
    // Suggestions for improvement
    await page.click('[data-testid="improvement-suggestions"]');
    await expect(page.locator('[data-testid="profile-optimization-tips"]')).toBeVisible();
    await expect(page.locator('[data-testid="photo-suggestions"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'matching-analytics-overview');
    
    // Export match data
    await page.click('[data-testid="export-match-data"]');
    await page.selectOption('[data-testid="export-format"]', 'CSV');
    await page.click('[data-testid="download-export"]');
    
    // Wait for download (in real test, you'd verify file was downloaded)
    await page.waitForTimeout(2000);
    await expect(page.locator('[data-testid="export-success"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'match-data-exported');
  });

  // TC424: Cross-Platform Profile Synchronization
  test('TC424: Ensure profile sync across devices and platforms', async ({ page, context }) => {
    // Modify profile on first device
    await page.goto('/profile/edit');
    await page.fill('[data-testid="profile-bio"]', 'Updated bio from desktop - Adventure seeker and coffee enthusiast');
    await page.click('[data-testid="add-interest"]');
    await page.fill('[data-testid="new-interest"]', 'rock climbing');
    await page.click('[data-testid="save-new-interest"]');
    
    await page.click('[data-testid="save-profile"]');
    await expect(page.locator('[data-testid="profile-saved"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'profile-updated-desktop');
    
    // Simulate sync trigger
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('trigger-profile-sync'));
    });
    await page.waitForTimeout(2000);
    
    // Open second browser context (simulating mobile device)
    const mobileContext = await context.browser()?.newContext({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    });
    const mobilePage = await mobileContext?.newPage();
    
    if (mobilePage) {
      await mobilePage.goto('/');
      await mobilePage.fill('[data-testid="email-input"]', 'matchmaker@test.com');
      await mobilePage.fill('[data-testid="password-input"]', 'TestPassword123!');
      await mobilePage.click('[data-testid="login-button"]');
      await mobilePage.waitForURL('/dashboard');
      
      // Check if profile changes are synced
      await mobilePage.goto('/profile');
      await expect(mobilePage.locator('[data-testid="profile-bio"]')).toContainText('Updated bio from desktop');
      await expect(mobilePage.locator('[data-testid="interest-rock-climbing"]')).toBeVisible();
      
      await MatchmakingTestUtils.takeScreenshot(mobilePage, 'profile-synced-mobile');
      
      // Make change on mobile
      await mobilePage.click('[data-testid="edit-profile"]');
      await mobilePage.fill('[data-testid="profile-tagline"]', 'Mobile update: Always exploring new places');
      await mobilePage.click('[data-testid="save-profile"]');
      
      await mobileContext?.close();
    }
    
    // Verify mobile changes are synced back to desktop
    await page.reload();
    await page.goto('/profile');
    await expect(page.locator('[data-testid="profile-tagline"]')).toContainText('Mobile update: Always exploring new places');
    
    await MatchmakingTestUtils.takeScreenshot(page, 'mobile-changes-synced-desktop');
  });

  // TC425: Matchmaking Performance and Load Testing
  test('TC425: Test system performance under matching load', async ({ page }) => {
    await page.goto('/matches');
    
    // Start performance monitoring
    await page.evaluate(() => {
      window.performance.mark('matching-start');
    });
    
    // Simulate heavy matching activity
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="refresh-matches"]');
      await MatchmakingTestUtils.waitForMatchAlgorithm(page);
      
      // Interact with matches quickly
      await page.click('[data-testid="first-match"]');
      await page.click('[data-testid="like-button"]');
      await page.click('[data-testid="next-match"]');
      await page.click('[data-testid="pass-button"]');
      await page.click('[data-testid="next-match"]');
    }
    
    // Check performance metrics
    const performanceData = await page.evaluate(() => {
      window.performance.mark('matching-end');
      window.performance.measure('matching-session', 'matching-start', 'matching-end');
      
      const measure = window.performance.getEntriesByName('matching-session')[0];
      return {
        duration: measure.duration,
        navigation: window.performance.getEntriesByType('navigation')[0],
        resources: window.performance.getEntriesByType('resource').length
      };
    });
    
    // Verify performance is acceptable (under 5 seconds for full session)
    expect(performanceData.duration).toBeLessThan(5000);
    
    // Test concurrent user simulation
    await page.evaluate(() => {
      // Simulate multiple users by rapid-fire requests
      for (let i = 0; i < 10; i++) {
        fetch('/api/matches/discover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: `user-${i}` })
        }).catch(() => {}); // Ignore errors in test
      }
    });
    
    // Verify system remains responsive
    await page.click('[data-testid="discover-new-matches"]');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    await expect(page.locator('[data-testid="matches-loaded"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'performance-test-complete');
    
    console.log('Performance Metrics:', performanceData);
  });

  // TC426: Matchmaking Security and Privacy Validation
  test('TC426: Validate security measures in matching system', async ({ page }) => {
    await page.goto('/matches');
    
    // Test data privacy in match display
    await page.click('[data-testid="first-match"]');
    
    // Verify sensitive data is not exposed
    await expect(page.locator('[data-testid="full-email"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="phone-number"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="full-address"]')).not.toBeVisible();
    
    // Verify only appropriate information is shown
    await expect(page.locator('[data-testid="first-name-only"]')).toBeVisible();
    await expect(page.locator('[data-testid="general-location"]')).toBeVisible();
    await expect(page.locator('[data-testid="public-interests"]')).toBeVisible();
    
    // Test blocked user protection
    await page.goto('/profile/blocked-users');
    await page.fill('[data-testid="block-user-search"]', 'blocked-user@example.com');
    await page.click('[data-testid="add-to-blocked"]');
    await expect(page.locator('[data-testid="user-blocked-success"]')).toBeVisible();
    
    // Verify blocked users don't appear in matches
    await page.goto('/matches');
    await MatchmakingTestUtils.waitForMatchAlgorithm(page);
    
    const matchCards = await page.locator('[data-testid="match-card"]').count();
    for (let i = 0; i < Math.min(matchCards, 10); i++) {
      const matchName = await page.locator(`[data-testid="match-card"]:nth-child(${i + 1}) [data-testid="match-name"]`).textContent();
      expect(matchName).not.toContain('Blocked User');
    }
    
    // Test reporting functionality
    await page.click('[data-testid="first-match"]');
    await page.click('[data-testid="report-user"]');
    await page.selectOption('[data-testid="report-reason"]', 'Inappropriate behavior');
    await page.fill('[data-testid="report-details"]', 'Test report for security validation');
    await page.click('[data-testid="submit-report"]');
    await expect(page.locator('[data-testid="report-submitted"]')).toBeVisible();
    
    // Test location privacy
    await page.goto('/profile/privacy');
    await page.check('[data-testid="hide-precise-location"]');
    await page.selectOption('[data-testid="location-sharing-level"]', 'City only');
    await page.click('[data-testid="save-privacy-settings"]');
    
    // Verify location privacy is enforced
    await page.goto('/matches');
    await page.click('[data-testid="view-my-profile-as-others"]');
    await expect(page.locator('[data-testid="precise-location"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="city-level-location"]')).toBeVisible();
    
    await MatchmakingTestUtils.takeScreenshot(page, 'security-privacy-validation-complete');
  });
});
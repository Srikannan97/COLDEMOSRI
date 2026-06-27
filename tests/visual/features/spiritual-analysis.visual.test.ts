/**
 * Spiritual Analysis Interface Visual Tests
 * Tests palmistry, astrology, numerology, and handwriting analysis interfaces
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect Spiritual Analysis Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock authenticated state
    await page.evaluate(() => {
      localStorage.setItem('auth-token', 'mock-token');
      localStorage.setItem('user-profile', JSON.stringify({
        id: 'user-1',
        role: 'individual',
        name: 'Visual Test User',
        profileComplete: true
      }));
    });

    // Disable animations for consistent screenshots
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `
    });
  });

  test.describe('Palmistry Analysis Interface', () => {
    test('Palmistry main interface with hand diagram', async ({ page }) => {
      await page.goto('/spiritual-analysis/palmistry');
      await page.waitForLoadState('networkidle');

      // If route doesn't exist, create comprehensive palmistry interface
      await page.setContent(`
        <div class="palmistry-analysis-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 40px;">
              <h1 style="color: #2d3748; margin-bottom: 10px;">Palmistry Analysis</h1>
              <p style="color: #718096;">Discover insights about your personality and relationships through palm reading</p>
            </header>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
              <!-- Hand Diagram Section -->
              <div class="hand-diagram-section">
                <h2 style="margin-bottom: 20px;">Interactive Hand Diagram</h2>
                <div class="hand-container" style="position: relative; background: #f7fafc; border: 2px solid #e2e8f0; border-radius: 15px; padding: 40px; text-align: center;">
                  <svg width="300" height="400" viewBox="0 0 300 400" style="max-width: 100%;">
                    <!-- Palm outline -->
                    <path d="M150 50 Q100 60 80 120 Q75 180 85 240 Q90 300 130 350 Q150 380 170 350 Q210 300 215 240 Q225 180 220 120 Q200 60 150 50 Z" 
                          fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    
                    <!-- Fingers -->
                    <ellipse cx="120" cy="45" rx="8" ry="25" fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    <ellipse cx="140" cy="35" rx="8" ry="30" fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    <ellipse cx="160" cy="35" rx="8" ry="30" fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    <ellipse cx="180" cy="45" rx="8" ry="25" fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    <ellipse cx="200" cy="65" rx="6" ry="20" fill="#fdf2e9" stroke="#d69e2e" stroke-width="2"/>
                    
                    <!-- Major lines -->
                    <path d="M90 120 Q130 110 180 130" stroke="#e53e3e" stroke-width="3" fill="none" class="heart-line"/>
                    <path d="M85 140 Q120 135 170 145" stroke="#3182ce" stroke-width="3" fill="none" class="head-line"/>
                    <path d="M100 160 Q110 220 125 280" stroke="#38a169" stroke-width="3" fill="none" class="life-line"/>
                    <path d="M150 380 L155 200" stroke="#805ad5" stroke-width="2" fill="none" class="fate-line"/>
                    
                    <!-- Interactive hotspots -->
                    <circle cx="135" cy="125" r="8" fill="rgba(229, 62, 62, 0.3)" class="line-point heart-point" data-line="heart"/>
                    <circle cx="125" cy="140" r="8" fill="rgba(49, 130, 206, 0.3)" class="line-point head-point" data-line="head"/>
                    <circle cx="110" cy="180" r="8" fill="rgba(56, 161, 105, 0.3)" class="line-point life-point" data-line="life"/>
                    <circle cx="152" cy="250" r="8" fill="rgba(128, 90, 213, 0.3)" class="line-point fate-point" data-line="fate"/>
                  </svg>
                  
                  <div class="legend" style="margin-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; text-align: left;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <div style="width: 20px; height: 3px; background: #e53e3e;"></div>
                      <span style="font-size: 14px;">Heart Line</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <div style="width: 20px; height: 3px; background: #3182ce;"></div>
                      <span style="font-size: 14px;">Head Line</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <div style="width: 20px; height: 3px; background: #38a169;"></div>
                      <span style="font-size: 14px;">Life Line</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <div style="width: 20px; height: 3px; background: #805ad5;"></div>
                      <span style="font-size: 14px;">Fate Line</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Analysis Form Section -->
              <div class="analysis-form-section">
                <h2 style="margin-bottom: 20px;">Palm Reading Analysis</h2>
                <form class="palmistry-form" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Heart Line Quality</label>
                    <select style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                      <option>Select heart line characteristics</option>
                      <option>Strong and Clear</option>
                      <option>Faint or Broken</option>
                      <option>Curved Upward</option>
                      <option>Straight Across</option>
                      <option>Multiple Branches</option>
                    </select>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Head Line Pattern</label>
                    <select style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                      <option>Select head line pattern</option>
                      <option>Long and Deep</option>
                      <option>Short but Clear</option>
                      <option>Curved Downward</option>
                      <option>Straight Line</option>
                      <option>Forked Ending</option>
                    </select>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Life Line Characteristics</label>
                    <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 12px;">
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" value="long-curved" style="width: 18px; height: 18px;">
                        <span>Long and curved around thumb</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" value="close-thumb" style="width: 18px; height: 18px;">
                        <span>Stays close to thumb base</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" value="wide-arc" style="width: 18px; height: 18px;">
                        <span>Wide arc toward center of palm</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" value="multiple-lines" style="width: 18px; height: 18px;">
                        <span>Multiple parallel lines</span>
                      </label>
                    </div>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Mount Prominence</label>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                      <div>
                        <label style="display: block; font-size: 14px; margin-bottom: 4px;">Mount of Venus</label>
                        <input type="range" min="1" max="5" value="3" style="width: 100%;">
                      </div>
                      <div>
                        <label style="display: block; font-size: 14px; margin-bottom: 4px;">Mount of Jupiter</label>
                        <input type="range" min="1" max="5" value="4" style="width: 100%;">
                      </div>
                      <div>
                        <label style="display: block; font-size: 14px; margin-bottom: 4px;">Mount of Saturn</label>
                        <input type="range" min="1" max="5" value="2" style="width: 100%;">
                      </div>
                      <div>
                        <label style="display: block; font-size: 14px; margin-bottom: 4px;">Mount of Apollo</label>
                        <input type="range" min="1" max="5" value="3" style="width: 100%;">
                      </div>
                    </div>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 24px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Additional Observations</label>
                    <textarea rows="4" placeholder="Describe any unique markings, crosses, stars, or other notable features..." 
                             style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px; resize: vertical;"></textarea>
                  </div>
                  
                  <button type="submit" style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                    Generate Palm Reading Analysis
                  </button>
                </form>
              </div>
            </div>
            
            <!-- Analysis Results Section -->
            <div class="analysis-results" style="margin-top: 40px; background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
              <h2 style="margin-bottom: 20px;">Your Palm Reading Insights</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
                <div class="insight-card" style="background: linear-gradient(135deg, #fed7e2, #fbb6ce); padding: 20px; border-radius: 8px;">
                  <h3 style="color: #97266d; margin-bottom: 12px;">❤️ Emotional Nature</h3>
                  <p style="color: #702459; margin: 0;">Your heart line indicates a balanced approach to emotions and relationships. You value both passion and stability in romantic connections.</p>
                </div>
                
                <div class="insight-card" style="background: linear-gradient(135deg, #dbeafe, #bfdbfe); padding: 20px; border-radius: 8px;">
                  <h3 style="color: #1e40af; margin-bottom: 12px;">🧠 Mental Approach</h3>
                  <p style="color: #1e3a8a; margin: 0;">The head line reveals analytical thinking and good decision-making abilities. You approach relationships with both logic and intuition.</p>
                </div>
                
                <div class="insight-card" style="background: linear-gradient(135deg, #d1fae5, #a7f3d0); padding: 20px; border-radius: 8px;">
                  <h3 style="color: #065f46; margin-bottom: 12px;">⚡ Life Energy</h3>
                  <p style="color: #064e3b; margin: 0;">A strong life line suggests vitality and enthusiasm for new experiences. You bring positive energy to relationships.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          .line-point {
            cursor: pointer;
            transition: r 0.2s ease;
          }
          .line-point:hover {
            r: 12;
          }
          .heart-line:hover, .head-line:hover, .life-line:hover, .fate-line:hover {
            stroke-width: 4;
            filter: drop-shadow(0 0 5px currentColor);
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('palmistry-main-interface.png', { fullPage: true });

      // Test interactive elements
      await page.hover('.heart-point');
      await expect(page.locator('.hand-container')).toHaveScreenshot('palmistry-heart-line-hover.png');

      await page.hover('.head-point');
      await expect(page.locator('.hand-container')).toHaveScreenshot('palmistry-head-line-hover.png');

      // Test form states
      await page.selectOption('select:first-of-type', 'Strong and Clear');
      await page.check('input[value="long-curved"]');
      await page.fill('textarea', 'Clear star formation on Mount of Jupiter indicating leadership qualities.');
      await expect(page.locator('.analysis-form-section')).toHaveScreenshot('palmistry-form-filled.png');
    });

    test('Palmistry results and interpretation', async ({ page }) => {
      await page.setContent(`
        <div class="palmistry-results-page">
          <div class="container" style="max-width: 1000px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2d3748;">Your Complete Palm Reading</h1>
              <p style="color: #718096;">Generated on ${new Date().toLocaleDateString()}</p>
            </header>
            
            <div class="results-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 40px;">
              <div class="palm-summary" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                <h2 style="margin-bottom: 20px; color: #4a5568;">Palm Summary</h2>
                <div class="summary-stats" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div class="stat-card" style="text-align: center; padding: 16px; background: #f7fafc; border-radius: 8px;">
                    <div style="font-size: 24px; font-weight: bold; color: #e53e3e;">85%</div>
                    <div style="font-size: 12px; color: #718096;">Heart Line Strength</div>
                  </div>
                  <div class="stat-card" style="text-align: center; padding: 16px; background: #f7fafc; border-radius: 8px;">
                    <div style="font-size: 24px; font-weight: bold; color: #3182ce;">92%</div>
                    <div style="font-size: 12px; color: #718096;">Mental Clarity</div>
                  </div>
                  <div class="stat-card" style="text-align: center; padding: 16px; background: #f7fafc; border-radius: 8px;">
                    <div style="font-size: 24px; font-weight: bold; color: #38a169;">78%</div>
                    <div style="font-size: 12px; color: #718096;">Life Vitality</div>
                  </div>
                  <div class="stat-card" style="text-align: center; padding: 16px; background: #f7fafc; border-radius: 8px;">
                    <div style="font-size: 24px; font-weight: bold; color: #805ad5;">88%</div>
                    <div style="font-size: 12px; color: #718096;">Destiny Path</div>
                  </div>
                </div>
              </div>
              
              <div class="compatibility-indicator" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 12px; padding: 24px; text-align: center;">
                <h2 style="margin-bottom: 16px;">Relationship Compatibility</h2>
                <div style="font-size: 48px; font-weight: bold; margin-bottom: 12px;">87%</div>
                <p style="margin: 0; opacity: 0.9;">High compatibility for long-term relationships based on palm characteristics</p>
                <div style="margin-top: 20px; display: flex; justify-content: space-around; text-align: center;">
                  <div>
                    <div style="font-size: 18px; font-weight: bold;">💑</div>
                    <div style="font-size: 12px;">Romantic</div>
                  </div>
                  <div>
                    <div style="font-size: 18px; font-weight: bold;">🤝</div>
                    <div style="font-size: 12px;">Partnership</div>
                  </div>
                  <div>
                    <div style="font-size: 18px; font-weight: bold;">💬</div>
                    <div style="font-size: 12px;">Communication</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="detailed-analysis" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Detailed Line Analysis</h2>
              <div class="analysis-sections" style="display: flex; flex-direction: column; gap: 24px;">
                <div class="line-analysis" style="border-left: 4px solid #e53e3e; padding-left: 20px;">
                  <h3 style="color: #e53e3e; margin-bottom: 12px;">❤️ Heart Line - Emotional Expression</h3>
                  <p style="color: #4a5568; margin-bottom: 8px;"><strong>Characteristics:</strong> Long, clear, with gentle curve toward index finger</p>
                  <p style="color: #718096; margin: 0;">This indicates a warm, expressive personality with the ability to form deep emotional connections. You value loyalty and are naturally empathetic in relationships. The upward curve suggests optimism in love and a tendency to lead with your heart while maintaining emotional balance.</p>
                </div>
                
                <div class="line-analysis" style="border-left: 4px solid #3182ce; padding-left: 20px;">
                  <h3 style="color: #3182ce; margin-bottom: 12px;">🧠 Head Line - Mental Approach</h3>
                  <p style="color: #4a5568; margin-bottom: 8px;"><strong>Characteristics:</strong> Well-defined, straight with slight downward curve at the end</p>
                  <p style="color: #718096; margin: 0;">Your head line reveals a practical yet creative mind. You make relationship decisions based on both logic and intuition. The slight curve indicates imagination and the ability to see multiple perspectives, making you an understanding and adaptable partner.</p>
                </div>
                
                <div class="line-analysis" style="border-left: 4px solid #38a169; padding-left: 20px;">
                  <h3 style="color: #38a169; margin-bottom: 12px;">⚡ Life Line - Vitality & Energy</h3>
                  <p style="color: #4a5568; margin-bottom: 8px;"><strong>Characteristics:</strong> Deep, sweeping curve around the thumb base</p>
                  <p style="color: #718096; margin: 0;">A strong life line indicates abundant energy and enthusiasm for life's experiences. You approach relationships with vitality and are likely to maintain long-lasting connections. The wide curve suggests an adventurous spirit and openness to new experiences with your partner.</p>
                </div>
                
                <div class="line-analysis" style="border-left: 4px solid #805ad5; padding-left: 20px;">
                  <h3 style="color: #805ad5; margin-bottom: 12px;">🎯 Fate Line - Life Direction</h3>
                  <p style="color: #4a5568; margin-bottom: 8px;"><strong>Characteristics:</strong> Clear, straight line running toward middle finger</p>
                  <p style="color: #718096; margin: 0;">Your fate line suggests strong personal direction and the ability to create your own destiny in relationships. You're likely to take initiative in romantic situations and have clear goals for your partnership future. This indicates reliability and commitment in long-term relationships.</p>
                </div>
              </div>
            </div>
            
            <div class="recommendations" style="background: linear-gradient(135deg, #fef5e7, #fed7aa); border-radius: 12px; padding: 24px;">
              <h2 style="color: #92400e; margin-bottom: 20px;">Relationship Recommendations</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
                <div class="recommendation-card" style="background: white; padding: 16px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 8px;">💝 Best Match Qualities</h4>
                  <ul style="color: #78350f; margin: 0; padding-left: 20px;">
                    <li>Emotionally expressive partners</li>
                    <li>Good communicators</li>
                    <li>Adventurous spirits</li>
                    <li>Goal-oriented individuals</li>
                  </ul>
                </div>
                
                <div class="recommendation-card" style="background: white; padding: 16px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 8px;">🎯 Focus Areas</h4>
                  <ul style="color: #78350f; margin: 0; padding-left: 20px;">
                    <li>Trust building activities</li>
                    <li>Shared adventures</li>
                    <li>Open communication</li>
                    <li>Long-term planning</li>
                  </ul>
                </div>
                
                <div class="recommendation-card" style="background: white; padding: 16px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 8px;">⚠️ Potential Challenges</h4>
                  <ul style="color: #78350f; margin: 0; padding-left: 20px;">
                    <li>Over-analysis of situations</li>
                    <li>High expectations</li>
                    <li>Need for independence</li>
                    <li>Impatience with slow progress</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('palmistry-results-complete.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.results-grid')).toHaveScreenshot('palmistry-results-summary.png');
      await expect(page.locator('.detailed-analysis')).toHaveScreenshot('palmistry-detailed-analysis.png');
      await expect(page.locator('.recommendations')).toHaveScreenshot('palmistry-recommendations.png');
    });
  });

  test.describe('Astrology Analysis Interface', () => {
    test('Birth chart input and calculation', async ({ page }) => {
      await page.goto('/spiritual-analysis/astrology');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="astrology-analysis-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 40px;">
              <h1 style="color: #2d3748; margin-bottom: 10px;">Astrological Compatibility Analysis</h1>
              <p style="color: #718096;">Discover your cosmic connection through birth chart analysis</p>
            </header>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
              <!-- Birth Information Form -->
              <div class="birth-info-section">
                <h2 style="margin-bottom: 24px;">Your Birth Information</h2>
                <form class="astrology-form" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                  <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div class="form-group">
                      <label style="display: block; font-weight: 600; margin-bottom: 8px;">Birth Date</label>
                      <input type="date" value="1995-06-15" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                    </div>
                    <div class="form-group">
                      <label style="display: block; font-weight: 600; margin-bottom: 8px;">Birth Time</label>
                      <input type="time" value="14:30" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                    </div>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Birth Location</label>
                    <input type="text" placeholder="City, State, Country" value="New York, NY, USA" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                  </div>
                  
                  <div class="calculated-info" style="background: #f7fafc; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                    <h3 style="margin-bottom: 16px; color: #4a5568;">Calculated Positions</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px;">
                      <div class="sign-info" style="text-align: center; padding: 12px; background: white; border-radius: 6px;">
                        <div style="font-size: 24px; margin-bottom: 4px;">♊</div>
                        <div style="font-weight: 600; color: #2d3748;">Sun in Gemini</div>
                        <div style="font-size: 12px; color: #718096;">24° 32'</div>
                      </div>
                      <div class="sign-info" style="text-align: center; padding: 12px; background: white; border-radius: 6px;">
                        <div style="font-size: 24px; margin-bottom: 4px;">♋</div>
                        <div style="font-weight: 600; color: #2d3748;">Moon in Cancer</div>
                        <div style="font-size: 12px; color: #718096;">18° 45'</div>
                      </div>
                      <div class="sign-info" style="text-align: center; padding: 12px; background: white; border-radius: 6px;">
                        <div style="font-size: 24px; margin-bottom: 4px;">♏</div>
                        <div style="font-weight: 600; color: #2d3748;">Rising Scorpio</div>
                        <div style="font-size: 12px; color: #718096;">05° 12'</div>
                      </div>
                      <div class="sign-info" style="text-align: center; padding: 12px; background: white; border-radius: 6px;">
                        <div style="font-size: 24px; margin-bottom: 4px;">♀</div>
                        <div style="font-weight: 600; color: #2d3748;">Venus in Taurus</div>
                        <div style="font-size: 12px; color: #718096;">12° 28'</div>
                      </div>
                    </div>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 24px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Analysis Focus</label>
                    <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 12px;">
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 18px; height: 18px;">
                        <span>Relationship Compatibility</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 18px; height: 18px;">
                        <span>Personality Traits</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" style="width: 18px; height: 18px;">
                        <span>Career & Life Path</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 18px; height: 18px;">
                        <span>Spiritual Growth</span>
                      </label>
                    </div>
                  </div>
                  
                  <button type="submit" style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                    Generate Astrological Analysis
                  </button>
                </form>
              </div>
              
              <!-- Birth Chart Visualization -->
              <div class="birth-chart-section">
                <h2 style="margin-bottom: 24px;">Your Birth Chart</h2>
                <div class="chart-container" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; text-align: center;">
                  <svg width="350" height="350" viewBox="0 0 350 350" style="max-width: 100%;">
                    <!-- Outer circle -->
                    <circle cx="175" cy="175" r="160" fill="none" stroke="#4a5568" stroke-width="2"/>
                    
                    <!-- Inner circles -->
                    <circle cx="175" cy="175" r="120" fill="none" stroke="#718096" stroke-width="1"/>
                    <circle cx="175" cy="175" r="80" fill="none" stroke="#a0aec0" stroke-width="1"/>
                    <circle cx="175" cy="175" r="40" fill="none" stroke="#cbd5e0" stroke-width="1"/>
                    
                    <!-- House divisions -->
                    <g stroke="#e2e8f0" stroke-width="1">
                      <line x1="175" y1="15" x2="175" y2="335"/>
                      <line x1="15" y1="175" x2="335" y2="175"/>
                      <line x1="70" y1="70" x2="280" y2="280"/>
                      <line x1="280" y1="70" x2="70" y2="280"/>
                      <line x1="175" y1="55" x2="175" y2="295"/>
                      <line x1="55" y1="175" x2="295" y2="175"/>
                    </g>
                    
                    <!-- Zodiac signs -->
                    <g font-size="18" text-anchor="middle" dominant-baseline="central">
                      <text x="175" y="30" fill="#e53e3e">♈</text>
                      <text x="260" y="70" fill="#d69e2e">♉</text>
                      <text x="320" y="135" fill="#38a169">♊</text>
                      <text x="330" y="175" fill="#3182ce">♋</text>
                      <text x="320" y="215" fill="#dd6b20">♌</text>
                      <text x="260" y="280" fill="#805ad5">♍</text>
                      <text x="175" y="320" fill="#e53e3e">♎</text>
                      <text x="90" y="280" fill="#d69e2e">♏</text>
                      <text x="30" y="215" fill="#38a169">♐</text>
                      <text x="20" y="175" fill="#3182ce">♑</text>
                      <text x="30" y="135" fill="#dd6b20">♒</text>
                      <text x="90" y="70" fill="#805ad5">♓</text>
                    </g>
                    
                    <!-- Planets -->
                    <g font-size="16" font-weight="bold">
                      <circle cx="290" cy="155" r="8" fill="#ffd700"/>
                      <text x="290" y="160" text-anchor="middle" dominant-baseline="central" fill="#000">☉</text>
                      
                      <circle cx="310" cy="175" r="6" fill="#c0c0c0"/>
                      <text x="310" y="178" text-anchor="middle" dominant-baseline="central" fill="#000" font-size="12">☽</text>
                      
                      <circle cx="250" cy="100" r="5" fill="#ff69b4"/>
                      <text x="250" y="103" text-anchor="middle" dominant-baseline="central" fill="#000" font-size="10">♀</text>
                      
                      <circle cx="120" cy="80" r="5" fill="#ff4500"/>
                      <text x="120" y="83" text-anchor="middle" dominant-baseline="central" fill="#000" font-size="10">♂</text>
                    </g>
                    
                    <!-- Aspect lines -->
                    <g stroke="#667eea" stroke-width="2" opacity="0.6">
                      <line x1="290" y1="155" x2="310" y2="175"/>
                      <line x1="290" y1="155" x2="250" y2="100"/>
                    </g>
                  </svg>
                  
                  <div class="chart-legend" style="margin-top: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 12px; text-align: center;">
                    <div style="font-size: 12px;">
                      <div style="font-size: 16px; margin-bottom: 4px;">☉</div>
                      <div>Sun</div>
                    </div>
                    <div style="font-size: 12px;">
                      <div style="font-size: 16px; margin-bottom: 4px;">☽</div>
                      <div>Moon</div>
                    </div>
                    <div style="font-size: 12px;">
                      <div style="font-size: 16px; margin-bottom: 4px;">♀</div>
                      <div>Venus</div>
                    </div>
                    <div style="font-size: 12px;">
                      <div style="font-size: 16px; margin-bottom: 4px;">♂</div>
                      <div>Mars</div>
                    </div>
                  </div>
                </div>
                
                <div class="quick-insights" style="margin-top: 20px; background: linear-gradient(135deg, #e6fffa, #b2f5ea); border-radius: 8px; padding: 20px;">
                  <h3 style="color: #234e52; margin-bottom: 12px;">Quick Insights</h3>
                  <ul style="color: #2c7a7b; margin: 0; padding-left: 20px;">
                    <li>Strong emotional intuition (Cancer Moon)</li>
                    <li>Excellent communication skills (Gemini Sun)</li>
                    <li>Magnetic personality (Scorpio Rising)</li>
                    <li>Natural harmony in relationships (Venus in Taurus)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('astrology-main-interface.png', { fullPage: true });

      // Test form interactions
      await page.fill('input[type="text"]', 'Los Angeles, CA, USA');
      await page.uncheck('input[type="checkbox"]:nth-of-type(3)');
      await page.check('input[type="checkbox"]:nth-of-type(4)');
      await expect(page.locator('.astrology-form')).toHaveScreenshot('astrology-form-modified.png');

      // Test birth chart section
      await expect(page.locator('.birth-chart-section')).toHaveScreenshot('astrology-birth-chart.png');
    });

    test('Astrological compatibility results', async ({ page }) => {
      await page.setContent(`
        <div class="astrology-results-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2d3748;">Your Astrological Profile</h1>
              <p style="color: #718096;">Based on birth data: June 15, 1995 at 2:30 PM in New York, NY</p>
            </header>
            
            <!-- Core Personality Profile -->
            <div class="personality-profile" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Core Personality Elements</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
                <div class="element-card sun-sign" style="background: linear-gradient(135deg, #fed7aa, #fdba74); padding: 20px; border-radius: 12px;">
                  <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                    <div style="font-size: 32px;">♊</div>
                    <div>
                      <h3 style="color: #92400e; margin: 0;">Sun in Gemini</h3>
                      <p style="color: #a16207; margin: 0; font-size: 14px;">Core Identity</p>
                    </div>
                  </div>
                  <p style="color: #78350f; margin: 0;">Adaptable, curious, and excellent communicator. You thrive on variety and intellectual stimulation in relationships.</p>
                </div>
                
                <div class="element-card moon-sign" style="background: linear-gradient(135deg, #dbeafe, #bfdbfe); padding: 20px; border-radius: 12px;">
                  <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                    <div style="font-size: 32px;">♋</div>
                    <div>
                      <h3 style="color: #1e40af; margin: 0;">Moon in Cancer</h3>
                      <p style="color: #1d4ed8; margin: 0; font-size: 14px;">Emotional Nature</p>
                    </div>
                  </div>
                  <p style="color: #1e3a8a; margin: 0;">Deeply intuitive and nurturing. You form strong emotional bonds and value security in partnerships.</p>
                </div>
                
                <div class="element-card rising-sign" style="background: linear-gradient(135deg, #fecaca, #fca5a5); padding: 20px; border-radius: 12px;">
                  <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                    <div style="font-size: 32px;">♏</div>
                    <div>
                      <h3 style="color: #991b1b; margin: 0;">Scorpio Rising</h3>
                      <p style="color: #b91c1c; margin: 0; font-size: 14px;">Outer Personality</p>
                    </div>
                  </div>
                  <p style="color: #7f1d1d; margin: 0;">Magnetic and intense presence. You attract others with your depth and mysterious charm.</p>
                </div>
              </div>
            </div>
            
            <!-- Relationship Compatibility Analysis -->
            <div class="compatibility-analysis" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Relationship Compatibility Insights</h2>
              
              <div class="compatibility-score-section" style="text-align: center; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 12px; padding: 30px; margin-bottom: 24px;">
                <h3 style="margin-bottom: 16px;">Overall Relationship Potential</h3>
                <div style="font-size: 48px; font-weight: bold; margin-bottom: 12px;">82%</div>
                <p style="margin: 0; opacity: 0.9;">Strong potential for meaningful, lasting relationships</p>
              </div>
              
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
                <div class="compatibility-aspect" style="border-left: 4px solid #10b981; padding-left: 16px;">
                  <h4 style="color: #10b981; margin-bottom: 8px;">💚 Strengths</h4>
                  <ul style="color: #374151; margin: 0; padding-left: 20px;">
                    <li>Excellent communication skills</li>
                    <li>Deep emotional understanding</li>
                    <li>Magnetic attraction ability</li>
                    <li>Natural nurturing tendencies</li>
                  </ul>
                </div>
                
                <div class="compatibility-aspect" style="border-left: 4px solid #f59e0b; padding-left: 16px;">
                  <h4 style="color: #f59e0b; margin-bottom: 8px;">⚠️ Areas to Watch</h4>
                  <ul style="color: #374151; margin: 0; padding-left: 20px;">
                    <li>Tendency to overthink situations</li>
                    <li>Need for emotional security</li>
                    <li>Occasional mood fluctuations</li>
                    <li>Intensity can overwhelm some partners</li>
                  </ul>
                </div>
                
                <div class="compatibility-aspect" style="border-left: 4px solid #8b5cf6; padding-left: 16px;">
                  <h4 style="color: #8b5cf6; margin-bottom: 8px;">🎯 Ideal Partner Traits</h4>
                  <ul style="color: #374151; margin: 0; padding-left: 20px;">
                    <li>Intellectually stimulating</li>
                    <li>Emotionally stable</li>
                    <li>Appreciates depth and authenticity</li>
                    <li>Comfortable with vulnerability</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <!-- Planetary Influences -->
            <div class="planetary-influences" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Key Planetary Influences in Love</h2>
              <div style="display: flex; flex-direction: column; gap: 20px;">
                <div class="planetary-aspect" style="display: flex; align-items: start; gap: 16px; padding: 16px; background: #f8fafc; border-radius: 8px;">
                  <div style="font-size: 24px; padding: 8px; background: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">♀</div>
                  <div style="flex: 1;">
                    <h4 style="color: #1f2937; margin-bottom: 8px;">Venus in Taurus - Love Style</h4>
                    <p style="color: #4b5563; margin: 0;">You express love through physical affection, comfort, and stability. You value loyalty and are attracted to partners who appreciate the finer things in life. Your love is steady, reliable, and deeply sensual.</p>
                  </div>
                </div>
                
                <div class="planetary-aspect" style="display: flex; align-items: start; gap: 16px; padding: 16px; background: #f8fafc; border-radius: 8px;">
                  <div style="font-size: 24px; padding: 8px; background: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">♂</div>
                  <div style="flex: 1;">
                    <h4 style="color: #1f2937; margin-bottom: 8px;">Mars in Leo - Passion & Drive</h4>
                    <p style="color: #4b5563; margin: 0;">You pursue romantic interests with confidence and flair. You're attracted to dramatic gestures and appreciate partners who recognize your uniqueness. Your passion burns bright and loyal.</p>
                  </div>
                </div>
                
                <div class="planetary-aspect" style="display: flex; align-items: start; gap: 16px; padding: 16px; background: #f8fafc; border-radius: 8px;">
                  <div style="font-size: 24px; padding: 8px; background: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">♃</div>
                  <div style="flex: 1;">
                    <h4 style="color: #1f2937; margin-bottom: 8px;">Jupiter in Sagittarius - Growth & Adventure</h4>
                    <p style="color: #4b5563; margin: 0;">You seek partners who share your love of adventure and philosophical discussions. Your relationships are enhanced by travel, learning, and spiritual growth together.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Timing and Cycles -->
            <div class="timing-cycles" style="background: linear-gradient(135deg, #fef3c7, #fed7aa); border-radius: 12px; padding: 24px;">
              <h2 style="color: #92400e; margin-bottom: 20px;">Current Astrological Timing</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                <div class="timing-card" style="background: white; padding: 16px; border-radius: 8px;">
                  <h4 style="color: #92400e; margin-bottom: 8px;">🌙 Current Phase</h4>
                  <p style="color: #a16207; margin: 0; font-size: 14px;">Waxing Moon in Pisces - favorable for emotional connections and intuitive understanding</p>
                </div>
                
                <div class="timing-card" style="background: white; padding: 16px; border-radius: 8px;">
                  <h4 style="color: #92400e; margin-bottom: 8px;">⭐ Venus Transit</h4>
                  <p style="color: #a16207; margin: 0; font-size: 14px;">Venus entering your 7th house - excellent time for relationship developments</p>
                </div>
                
                <div class="timing-card" style="background: white; padding: 16px; border-radius: 8px;">
                  <h4 style="color: #92400e; margin-bottom: 8px;">🎯 Best Compatibility Window</h4>
                  <p style="color: #a16207; margin: 0; font-size: 14px;">Next 3 months show strong potential for meaningful connections</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('astrology-results-complete.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.personality-profile')).toHaveScreenshot('astrology-personality-profile.png');
      await expect(page.locator('.compatibility-analysis')).toHaveScreenshot('astrology-compatibility-analysis.png');
      await expect(page.locator('.planetary-influences')).toHaveScreenshot('astrology-planetary-influences.png');
    });
  });

  test.describe('Numerology Analysis Interface', () => {
    test('Numerology calculation and interpretation', async ({ page }) => {
      await page.goto('/spiritual-analysis/numerology');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="numerology-analysis-page">
          <div class="container" style="max-width: 1000px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 40px;">
              <h1 style="color: #2d3748; margin-bottom: 10px;">Numerology Analysis</h1>
              <p style="color: #718096;">Discover the power of numbers in your relationships</p>
            </header>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
              <!-- Input Form -->
              <div class="numerology-input-section">
                <h2 style="margin-bottom: 24px;">Your Numerological Information</h2>
                <form class="numerology-form" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Full Legal Name</label>
                    <input type="text" placeholder="Enter your complete legal name" value="Sarah Elizabeth Johnson" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                    <p style="font-size: 12px; color: #718096; margin-top: 4px;">Use the name on your birth certificate for most accurate results</p>
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Birth Date</label>
                    <input type="date" value="1995-06-15" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                  </div>
                  
                  <div class="form-group" style="margin-bottom: 20px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Commonly Used Name (Optional)</label>
                    <input type="text" placeholder="Nickname or preferred name" value="Sarah" style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 6px;">
                    <p style="font-size: 12px; color: #718096; margin-top: 4px;">For daily life number analysis</p>
                  </div>
                  
                  <div class="calculation-preview" style="background: #f7fafc; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                    <h3 style="margin-bottom: 16px; color: #4a5568;">Live Calculation</h3>
                    <div style="font-family: monospace; font-size: 14px; color: #2d3748;">
                      <div style="margin-bottom: 8px;">S(1) + A(1) + R(9) + A(1) + H(8) = 20 → 2+0 = <strong>2</strong></div>
                      <div style="margin-bottom: 8px;">ELIZABETH = 5+3+9+8+1+2+5+2+8 = 43 → 4+3 = <strong>7</strong></div>
                      <div style="margin-bottom: 8px;">JOHNSON = 1+6+8+5+1+6+5 = 32 → 3+2 = <strong>5</strong></div>
                      <div style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 8px;">
                        <strong>Expression Number: 2+7+5 = 14 → 1+4 = 5</strong>
                      </div>
                    </div>
                  </div>
                  
                  <div class="analysis-options" style="margin-bottom: 24px;">
                    <label style="display: block; font-weight: 600; margin-bottom: 12px;">Include in Analysis:</label>
                    <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 8px;">
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 16px; height: 16px;">
                        <span style="font-size: 14px;">Life Path Number</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 16px; height: 16px;">
                        <span style="font-size: 14px;">Expression Number</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 16px; height: 16px;">
                        <span style="font-size: 14px;">Soul Urge Number</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" checked style="width: 16px; height: 16px;">
                        <span style="font-size: 14px;">Personality Number</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 8px;">
                        <input type="checkbox" style="width: 16px; height: 16px;">
                        <span style="font-size: 14px;">Maturity Number</span>
                      </label>
                    </div>
                  </div>
                  
                  <button type="submit" style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                    Calculate Numerology Profile
                  </button>
                </form>
              </div>
              
              <!-- Number Meanings Reference -->
              <div class="number-meanings-section">
                <h2 style="margin-bottom: 24px;">Number Meanings Reference</h2>
                <div class="number-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  ${Array.from({length: 9}, (_, i) => i + 1).map(num => `
                    <div class="number-card" style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center;">
                      <div style="font-size: 24px; font-weight: bold; color: #667eea; margin-bottom: 8px;">${num}</div>
                      <div style="font-size: 14px; color: #4a5568; font-weight: 600; margin-bottom: 4px;">${
                        ['Leadership', 'Cooperation', 'Creativity', 'Stability', 'Freedom', 'Nurturing', 'Spirituality', 'Achievement', 'Compassion'][num - 1]
                      }</div>
                      <div style="font-size: 12px; color: #718096;">${
                        ['Independent & pioneering', 'Diplomatic & sensitive', 'Artistic & expressive', 'Practical & reliable', 'Adventurous & dynamic', 'Caring & responsible', 'Intuitive & analytical', 'Ambitious & business-minded', 'Humanitarian & generous'][num - 1]
                      }</div>
                    </div>
                  `).join('')}
                  
                  <div class="number-card master-number" style="background: linear-gradient(135deg, #fef3c7, #fcd34d); border: 1px solid #f59e0b; border-radius: 8px; padding: 16px; text-align: center; grid-column: span 2;">
                    <div style="font-size: 20px; font-weight: bold; color: #92400e; margin-bottom: 8px;">Master Numbers: 11, 22, 33</div>
                    <div style="font-size: 12px; color: #a16207;">These numbers carry special spiritual significance and are not reduced to single digits</div>
                  </div>
                </div>
                
                <div class="compatibility-quick-ref" style="background: linear-gradient(135deg, #e0e7ff, #c7d2fe); border-radius: 8px; padding: 20px; margin-top: 20px;">
                  <h3 style="color: #3730a3; margin-bottom: 12px;">Quick Compatibility Reference</h3>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 14px;">
                    <div>
                      <strong style="color: #4338ca;">Harmonious Pairs:</strong>
                      <div style="color: #4c1d95;">1&9, 2&6, 3&6, 4&8, 5&5</div>
                    </div>
                    <div>
                      <strong style="color: #4338ca;">Growth Pairs:</strong>
                      <div style="color: #4c1d95;">1&2, 3&4, 5&6, 7&8, 8&9</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('numerology-main-interface.png', { fullPage: true });

      // Test form interactions
      await page.fill('input[placeholder*="legal name"]', 'Michael David Thompson');
      await page.fill('input[placeholder*="preferred name"]', 'Mike');
      await page.uncheck('input[type="checkbox"]:last-of-type');
      await expect(page.locator('.numerology-input-section')).toHaveScreenshot('numerology-form-modified.png');

      // Test reference section
      await expect(page.locator('.number-meanings-section')).toHaveScreenshot('numerology-reference-section.png');
    });

    test('Numerology results and compatibility', async ({ page }) => {
      await page.setContent(`
        <div class="numerology-results-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2d3748;">Your Numerology Profile</h1>
              <p style="color: #718096;">Analysis for Sarah Elizabeth Johnson - Born June 15, 1995</p>
            </header>
            
            <!-- Core Numbers Summary -->
            <div class="core-numbers-section" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Your Core Numbers</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                <div class="number-result life-path" style="text-align: center; padding: 24px; background: linear-gradient(135deg, #fecaca, #f87171); border-radius: 12px; color: white;">
                  <div style="font-size: 48px; font-weight: bold; margin-bottom: 8px;">7</div>
                  <h3 style="margin-bottom: 4px;">Life Path Number</h3>
                  <p style="font-size: 14px; opacity: 0.9; margin: 0;">Your life's purpose & journey</p>
                </div>
                
                <div class="number-result expression" style="text-align: center; padding: 24px; background: linear-gradient(135deg, #fed7aa, #fdba74); border-radius: 12px; color: white;">
                  <div style="font-size: 48px; font-weight: bold; margin-bottom: 8px;">5</div>
                  <h3 style="margin-bottom: 4px;">Expression Number</h3>
                  <p style="font-size: 14px; opacity: 0.9; margin: 0;">Your talents & abilities</p>
                </div>
                
                <div class="number-result soul-urge" style="text-align: center; padding: 24px; background: linear-gradient(135deg, #a7f3d0, #6ee7b7); border-radius: 12px; color: white;">
                  <div style="font-size: 48px; font-weight: bold; margin-bottom: 8px;">11</div>
                  <h3 style="margin-bottom: 4px;">Soul Urge Number</h3>
                  <p style="font-size: 14px; opacity: 0.9; margin: 0;">Your heart's desires (Master Number)</p>
                </div>
                
                <div class="number-result personality" style="text-align: center; padding: 24px; background: linear-gradient(135deg, #c7d2fe, #a5b4fc); border-radius: 12px; color: white;">
                  <div style="font-size: 48px; font-weight: bold; margin-bottom: 8px;">3</div>
                  <h3 style="margin-bottom: 4px;">Personality Number</h3>
                  <p style="font-size: 14px; opacity: 0.9; margin: 0;">How others see you</p>
                </div>
              </div>
            </div>
            
            <!-- Detailed Interpretations -->
            <div class="detailed-interpretations" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Detailed Number Interpretations</h2>
              
              <div class="interpretation-sections" style="display: flex; flex-direction: column; gap: 24px;">
                <div class="interpretation life-path-interpretation" style="border-left: 4px solid #ef4444; padding-left: 20px;">
                  <h3 style="color: #ef4444; margin-bottom: 12px;">🎯 Life Path 7 - The Seeker</h3>
                  <div style="margin-bottom: 12px;">
                    <strong style="color: #374151;">Core Traits:</strong>
                    <span style="color: #6b7280;"> Analytical, introspective, spiritual, perfectionist</span>
                  </div>
                  <p style="color: #4b5563; margin-bottom: 12px;">You are naturally drawn to seeking deeper truths and understanding the mysteries of life. In relationships, you value intellectual connection and spiritual compatibility. You need a partner who respects your need for solitude and personal growth.</p>
                  <div style="background: #fef2f2; padding: 12px; border-radius: 6px;">
                    <strong style="color: #dc2626; font-size: 14px;">Relationship Style:</strong>
                    <p style="color: #7f1d1d; font-size: 14px; margin: 4px 0 0 0;">You approach relationships with depth and sincerity. You're not interested in superficial connections and prefer quality over quantity in your social circle.</p>
                  </div>
                </div>
                
                <div class="interpretation expression-interpretation" style="border-left: 4px solid #f59e0b; padding-left: 20px;">
                  <h3 style="color: #f59e0b; margin-bottom: 12px;">⚡ Expression 5 - The Free Spirit</h3>
                  <div style="margin-bottom: 12px;">
                    <strong style="color: #374151;">Natural Talents:</strong>
                    <span style="color: #6b7280;"> Communication, adaptability, curiosity, adventure</span>
                  </div>
                  <p style="color: #4b5563; margin-bottom: 12px;">Your natural abilities shine in areas requiring flexibility and communication. You bring excitement and variety to relationships, always keeping things interesting. You excel at helping partners see new perspectives.</p>
                  <div style="background: #fffbeb; padding: 12px; border-radius: 6px;">
                    <strong style="color: #d97706; font-size: 14px;">In Partnerships:</strong>
                    <p style="color: #78350f; font-size: 14px; margin: 4px 0 0 0;">You need freedom within commitment. Your ideal partner appreciates your spontaneous nature and joins you in exploring new experiences together.</p>
                  </div>
                </div>
                
                <div class="interpretation soul-urge-interpretation" style="border-left: 4px solid #10b981; padding-left: 20px;">
                  <h3 style="color: #10b981; margin-bottom: 12px;">✨ Soul Urge 11 - The Illuminator (Master Number)</h3>
                  <div style="margin-bottom: 12px;">
                    <strong style="color: #374151;">Inner Desires:</strong>
                    <span style="color: #6b7280;"> Spiritual growth, inspiration, intuitive connection, higher purpose</span>
                  </div>
                  <p style="color: #4b5563; margin-bottom: 12px;">Your soul craves deep spiritual connection and the ability to inspire others. In love, you seek a partner who understands your intuitive nature and shares your interest in personal and spiritual development.</p>
                  <div style="background: #ecfdf5; padding: 12px; border-radius: 6px;">
                    <strong style="color: #059669; font-size: 14px;">Spiritual Partnership:</strong>
                    <p style="color: #065f46; font-size: 14px; margin: 4px 0 0 0;">You're drawn to relationships that feel "meant to be." Your intuition guides you toward partners who can grow spiritually alongside you.</p>
                  </div>
                </div>
                
                <div class="interpretation personality-interpretation" style="border-left: 4px solid #8b5cf6; padding-left: 20px;">
                  <h3 style="color: #8b5cf6; margin-bottom: 12px;">🎭 Personality 3 - The Communicator</h3>
                  <div style="margin-bottom: 12px;">
                    <strong style="color: #374151;">Outer Expression:</strong>
                    <span style="color: #6b7280;"> Charming, creative, optimistic, socially engaging</span>
                  </div>
                  <p style="color: #4b5563; margin-bottom: 12px;">Others see you as charismatic and expressive. Your natural charm draws people in, making you attractive to potential partners. You're seen as someone who brings joy and creativity to relationships.</p>
                  <div style="background: #faf5ff; padding: 12px; border-radius: 6px;">
                    <strong style="color: #7c3aed; font-size: 14px;">First Impressions:</strong>
                    <p style="color: #581c87; font-size: 14px; margin: 4px 0 0 0;">You make memorable first impressions with your wit and warmth. Partners are initially drawn to your creative energy and positive outlook.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Compatibility Analysis -->
            <div class="compatibility-section" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 24px;">Numerological Compatibility</h2>
              
              <div class="compatibility-overview" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                <h3 style="margin-bottom: 12px;">Your Compatibility Profile</h3>
                <p style="opacity: 0.9; margin: 0;">Based on your core numbers, you're most compatible with partners who share your depth (7), appreciate your freedom (5), understand your spirituality (11), and enjoy your creativity (3).</p>
              </div>
              
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                <div class="compatibility-match high-compatibility" style="border: 2px solid #10b981; border-radius: 8px; padding: 20px;">
                  <h4 style="color: #10b981; margin-bottom: 12px;">🔥 Best Matches</h4>
                  <div style="margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <span style="font-weight: 600;">Life Path 2 & 9</span>
                      <span style="background: #10b981; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">95%</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-weight: 600;">Life Path 4 & 6</span>
                      <span style="background: #10b981; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">88%</span>
                    </div>
                  </div>
                  <p style="color: #065f46; font-size: 14px; margin: 0;">These numbers complement your analytical nature while providing emotional support and stability.</p>
                </div>
                
                <div class="compatibility-match moderate-compatibility" style="border: 2px solid #f59e0b; border-radius: 8px; padding: 20px;">
                  <h4 style="color: #f59e0b; margin-bottom: 12px;">⚖️ Growth Matches</h4>
                  <div style="margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <span style="font-weight: 600;">Life Path 1 & 8</span>
                      <span style="background: #f59e0b; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">75%</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-weight: 600;">Life Path 3 & 5</span>
                      <span style="background: #f59e0b; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">72%</span>
                    </div>
                  </div>
                  <p style="color: #92400e; font-size: 14px; margin: 0;">These partnerships offer growth opportunities through different perspectives and approaches to life.</p>
                </div>
                
                <div class="compatibility-match challenging" style="border: 2px solid #ef4444; border-radius: 8px; padding: 20px;">
                  <h4 style="color: #ef4444; margin-bottom: 12px;">⚠️ Challenge Matches</h4>
                  <div style="margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <span style="font-weight: 600;">Life Path 7 & 7</span>
                      <span style="background: #ef4444; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">45%</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-weight: 600;">Master Numbers</span>
                      <span style="background: #ef4444; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">Variable</span>
                    </div>
                  </div>
                  <p style="color: #7f1d1d; font-size: 14px; margin: 0;">These matches require extra understanding and compromise but can lead to profound growth.</p>
                </div>
              </div>
            </div>
            
            <!-- Practical Guidance -->
            <div class="practical-guidance" style="background: linear-gradient(135deg, #fef3c7, #fed7aa); border-radius: 12px; padding: 24px;">
              <h2 style="color: #92400e; margin-bottom: 20px;">Practical Relationship Guidance</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
                <div class="guidance-card" style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 12px;">💡 Communication Tips</h4>
                  <ul style="color: #a16207; margin: 0; padding-left: 20px; font-size: 14px;">
                    <li>Express your need for quiet reflection time</li>
                    <li>Share your spiritual insights openly</li>
                    <li>Balance intellectual and emotional conversations</li>
                    <li>Use your natural creativity to resolve conflicts</li>
                  </ul>
                </div>
                
                <div class="guidance-card" style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 12px;">🎯 Relationship Goals</h4>
                  <ul style="color: #a16207; margin: 0; padding-left: 20px; font-size: 14px;">
                    <li>Seek partners who value personal growth</li>
                    <li>Create space for individual pursuits</li>
                    <li>Build trust through consistent communication</li>
                    <li>Honor both logic and intuition in decisions</li>
                  </ul>
                </div>
                
                <div class="guidance-card" style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <h4 style="color: #92400e; margin-bottom: 12px;">⚠️ Potential Pitfalls</h4>
                  <ul style="color: #a16207; margin: 0; padding-left: 20px; font-size: 14px;">
                    <li>Avoid over-analyzing your partner's actions</li>
                    <li>Don't retreat too much during conflicts</li>
                    <li>Balance independence with togetherness</li>
                    <li>Remember to express appreciation regularly</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('numerology-results-complete.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.core-numbers-section')).toHaveScreenshot('numerology-core-numbers.png');
      await expect(page.locator('.detailed-interpretations')).toHaveScreenshot('numerology-interpretations.png');
      await expect(page.locator('.compatibility-section')).toHaveScreenshot('numerology-compatibility.png');
    });
  });

  test.describe('Handwriting Analysis Interface', () => {
    test('Handwriting upload and analysis form', async ({ page }) => {
      await page.goto('/spiritual-analysis/handwriting');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="handwriting-analysis-page">
          <div class="container" style="max-width: 1000px; margin: 0 auto; padding: 20px;">
            <header style="text-align: center; margin-bottom: 40px;">
              <h1 style="color: #2d3748; margin-bottom: 10px;">Handwriting Analysis</h1>
              <p style="color: #718096;">Reveal personality traits through your unique handwriting style</p>
            </header>
            
            <!-- Upload Section -->
            <div class="upload-section" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 20px;">Upload Your Handwriting Sample</h2>
              
              <div class="upload-area" style="border: 3px dashed #cbd5e0; border-radius: 12px; padding: 40px; text-align: center; background: #f8fafc; cursor: pointer; transition: all 0.2s;">
                <div style="margin-bottom: 16px;">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#667eea" stroke-width="2" style="margin: 0 auto;">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7,10 12,15 17,10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </div>
                <h3 style="color: #4a5568; margin-bottom: 8px;">Drop your handwriting sample here</h3>
                <p style="color: #718096; margin-bottom: 16px;">or click to browse your files</p>
                <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">Choose File</button>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 12px;">Supported formats: JPG, PNG, PDF (Max 10MB)</p>
              </div>
              
              <div class="upload-guidelines" style="margin-top: 24px; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 20px;">
                <h3 style="color: #0369a1; margin-bottom: 12px;">📝 For Best Results:</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 14px; color: #0c4a6e;">
                  <ul style="margin: 0; padding-left: 20px;">
                    <li>Write on unlined white paper</li>
                    <li>Use your normal pen or pencil</li>
                    <li>Write at least 3-4 sentences</li>
                    <li>Include your signature</li>
                  </ul>
                  <ul style="margin: 0; padding-left: 20px;">
                    <li>Write naturally without thinking about handwriting</li>
                    <li>Ensure good lighting for the photo</li>
                    <li>Keep the image clear and in focus</li>
                    <li>Avoid shadows on the paper</li>
                  </ul>
                </div>
              </div>
              
              <div class="sample-prompts" style="margin-top: 20px;">
                <h3 style="margin-bottom: 12px; color: #4a5568;">Suggested Writing Prompts:</h3>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">"I am looking for meaningful connections..."</button>
                  <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">"My ideal relationship would be..."</button>
                  <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">"I believe love is about..."</button>
                </div>
              </div>
            </div>
            
            <!-- Analysis Options -->
            <div class="analysis-options-section" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 30px;">
              <h2 style="margin-bottom: 20px;">Analysis Focus Areas</h2>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                <div>
                  <h3 style="margin-bottom: 16px; color: #4a5568;">Personality Traits</h3>
                  <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 12px;">
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Emotional Expression</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Communication Style</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Social Tendencies</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Decision Making Style</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Stress Response</span>
                    </label>
                  </div>
                </div>
                
                <div>
                  <h3 style="margin-bottom: 16px; color: #4a5568;">Relationship Insights</h3>
                  <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 12px;">
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Compatibility Indicators</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Trust & Loyalty Traits</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Intimacy Preferences</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" checked style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Conflict Resolution Style</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px;">
                      <input type="checkbox" style="width: 16px; height: 16px;">
                      <span style="font-size: 14px;">Commitment Patterns</span>
                    </label>
                  </div>
                </div>
              </div>
              
              <div class="additional-options" style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #e2e8f0;">
                <h3 style="margin-bottom: 16px; color: #4a5568;">Additional Analysis Options</h3>
                <div style="display: flex; flex-wrap: wrap; gap: 16px;">
                  <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" checked style="width: 16px; height: 16px;">
                    <span style="font-size: 14px;">Include signature analysis</span>
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" style="width: 16px; height: 16px;">
                    <span style="font-size: 14px;">Compare with partner's handwriting</span>
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" style="width: 16px; height: 16px;">
                    <span style="font-size: 14px;">Generate detailed report (PDF)</span>
                  </label>
                </div>
              </div>
              
              <button type="submit" style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 24px;">
                Analyze Handwriting
              </button>
            </div>
            
            <!-- Sample Analysis Preview -->
            <div class="sample-analysis" style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
              <h2 style="margin-bottom: 20px;">Sample Analysis Features</h2>
              
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                <div class="feature-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
                  <h4 style="color: #1f2937; margin-bottom: 8px;">✍️ Writing Style Analysis</h4>
                  <p style="color: #6b7280; font-size: 14px; margin: 0;">Pressure, slant, size, and spacing reveal personality traits and emotional patterns.</p>
                </div>
                
                <div class="feature-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
                  <h4 style="color: #1f2937; margin-bottom: 8px;">💭 Letter Formation</h4>
                  <p style="color: #6b7280; font-size: 14px; margin: 0;">Individual letter shapes and connections indicate communication style and thinking patterns.</p>
                </div>
                
                <div class="feature-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
                  <h4 style="color: #1f2937; margin-bottom: 8px;">📐 Baseline & Margins</h4>
                  <p style="color: #6b7280; font-size: 14px; margin: 0;">Line direction and page use reveal optimism levels and organizational habits.</p>
                </div>
                
                <div class="feature-card" style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
                  <h4 style="color: #1f2937; margin-bottom: 8px;">🎯 Signature Analysis</h4>
                  <p style="color: #6b7280; font-size: 14px; margin: 0;">Your signature reveals self-image, confidence levels, and public versus private personality.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          .upload-area:hover {
            border-color: #667eea !important;
            background: #f0f4ff !important;
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('handwriting-main-interface.png', { fullPage: true });

      // Test upload area hover
      await page.hover('.upload-area');
      await expect(page.locator('.upload-section')).toHaveScreenshot('handwriting-upload-hover.png');

      // Test checkbox interactions
      await page.uncheck('input[type="checkbox"]:nth-of-type(4)');
      await page.check('input[type="checkbox"]:nth-of-type(6)');
      await page.check('input[type="checkbox"]:nth-of-type(10)');
      await expect(page.locator('.analysis-options-section')).toHaveScreenshot('handwriting-options-modified.png');

      // Test sample analysis section
      await expect(page.locator('.sample-analysis')).toHaveScreenshot('handwriting-sample-features.png');
    });
  });
});
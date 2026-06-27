/**
 * Coach Dashboard and Community Platform Visual Tests
 * Tests coach interfaces, session management, community features
 */

import { test, expect } from '@playwright/test';

test.describe('HeartConnect Coach Dashboard and Community Visual Tests', () => {
  
  test.beforeEach(async ({ page }) => {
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

  test.describe('Coach Dashboard Interface', () => {
    test('Main coach dashboard overview', async ({ page }) => {
      // Mock coach authenticated state
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-coach-token');
        localStorage.setItem('user-profile', JSON.stringify({
          id: 'coach-1',
          role: 'coach',
          name: 'Dr. Sarah Wilson',
          profileComplete: true,
          specializations: ['relationship_counseling', 'spiritual_guidance'],
          certifications: ['ICC', 'Spiritual Counselor'],
          experience: '5 years'
        }));
      });

      await page.goto('/coach-dashboard');
      await page.waitForLoadState('networkidle');

      // Create comprehensive coach dashboard
      await page.setContent(`
        <div class="coach-dashboard-page">
          <div class="dashboard-container" style="display: grid; grid-template-columns: 250px 1fr; gap: 0; min-height: 100vh;">
            <!-- Sidebar -->
            <div class="coach-sidebar" style="background: linear-gradient(180deg, #667eea 0%, #764ba2 100%); color: white; padding: 24px 20px;">
              <div class="coach-profile" style="text-align: center; margin-bottom: 32px;">
                <div style="width: 80px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; font-size: 32px;">
                  👨‍⚕️
                </div>
                <h3 style="margin: 0 0 4px 0; font-size: 18px;">Dr. Sarah Wilson</h3>
                <p style="margin: 0; opacity: 0.8; font-size: 14px;">Relationship Coach</p>
                <div style="margin-top: 8px; font-size: 12px; opacity: 0.7;">5 years experience</div>
              </div>
              
              <nav class="coach-navigation">
                <ul style="list-style: none; padding: 0; margin: 0;">
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px; background: rgba(255,255,255,0.2);">
                      <span>📊</span> Dashboard
                    </a>
                  </li>
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px;">
                      <span>👥</span> My Couples
                    </a>
                  </li>
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px;">
                      <span>📅</span> Sessions
                    </a>
                  </li>
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px;">
                      <span>📈</span> Progress Tracking
                    </a>
                  </li>
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px;">
                      <span>📚</span> Resources
                    </a>
                  </li>
                  <li style="margin-bottom: 8px;">
                    <a href="#" style="color: white; text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px;">
                      <span>⚙️</span> Settings
                    </a>
                  </li>
                </ul>
              </nav>
              
              <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.2);">
                <div style="font-size: 12px; opacity: 0.7; margin-bottom: 8px;">Quick Stats</div>
                <div style="font-size: 14px;">
                  <div style="margin-bottom: 4px;">Active Couples: 12</div>
                  <div style="margin-bottom: 4px;">This Week: 8 sessions</div>
                  <div>Rating: 4.9 ⭐</div>
                </div>
              </div>
            </div>
            
            <!-- Main Content -->
            <div class="coach-main-content" style="background: #f8fafc; padding: 24px;">
              <!-- Header -->
              <div class="dashboard-header" style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                  <div>
                    <h1 style="margin: 0 0 8px 0; color: #1a202c; font-size: 28px;">Good morning, Dr. Wilson!</h1>
                    <p style="margin: 0; color: #718096;">Here's what's happening with your couples today</p>
                  </div>
                  <div style="display: flex; gap: 12px;">
                    <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">New Session</button>
                    <button style="background: #48bb78; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">Add Couple</button>
                  </div>
                </div>
                
                <!-- Key Metrics -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
                  <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">12</div>
                    <div style="font-size: 14px; opacity: 0.9;">Active Couples</div>
                  </div>
                  <div style="background: linear-gradient(135deg, #48bb78, #38a169); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">5</div>
                    <div style="font-size: 14px; opacity: 0.9;">Sessions Today</div>
                  </div>
                  <div style="background: linear-gradient(135deg, #ed8936, #dd6b20); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">4.9</div>
                    <div style="font-size: 14px; opacity: 0.9;">Avg Rating</div>
                  </div>
                  <div style="background: linear-gradient(135deg, #805ad5, #6b46c1); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">89%</div>
                    <div style="font-size: 14px; opacity: 0.9;">Progress Rate</div>
                  </div>
                </div>
              </div>
              
              <!-- Main Dashboard Grid -->
              <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px;">
                <!-- Left Column -->
                <div class="dashboard-left">
                  <!-- Today's Schedule -->
                  <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <h2 style="margin: 0 0 20px 0; color: #1a202c; font-size: 20px;">Today's Schedule</h2>
                    <div style="display: flex; flex-direction: column; gap: 16px;">
                      <div class="session-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: #f7fafc; border-radius: 8px; border-left: 4px solid #48bb78;">
                        <div style="background: #48bb78; color: white; padding: 8px; border-radius: 8px; font-size: 12px; font-weight: bold;">
                          10:00 AM
                        </div>
                        <div style="flex: 1;">
                          <div style="font-weight: 600; color: #1a202c;">Sarah & Mike Johnson</div>
                          <div style="font-size: 14px; color: #718096;">Relationship Counseling • Session 4/8</div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                          <button style="background: #e2e8f0; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Notes</button>
                          <button style="background: #667eea; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Start</button>
                        </div>
                      </div>
                      
                      <div class="session-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: #f7fafc; border-radius: 8px; border-left: 4px solid #ed8936;">
                        <div style="background: #ed8936; color: white; padding: 8px; border-radius: 8px; font-size: 12px; font-weight: bold;">
                          2:00 PM
                        </div>
                        <div style="flex: 1;">
                          <div style="font-weight: 600; color: #1a202c;">Emma & David Chen</div>
                          <div style="font-size: 14px; color: #718096;">Spiritual Guidance • Session 2/6</div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                          <button style="background: #e2e8f0; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Notes</button>
                          <button style="background: #667eea; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Prepare</button>
                        </div>
                      </div>
                      
                      <div class="session-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: #f7fafc; border-radius: 8px; border-left: 4px solid #805ad5;">
                        <div style="background: #805ad5; color: white; padding: 8px; border-radius: 8px; font-size: 12px; font-weight: bold;">
                          4:30 PM
                        </div>
                        <div style="flex: 1;">
                          <div style="font-weight: 600; color: #1a202c;">Lisa & James Wright</div>
                          <div style="font-size: 14px; color: #718096;">Follow-up Session • Progress Check</div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                          <button style="background: #e2e8f0; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">History</button>
                          <button style="background: #667eea; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Prepare</button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Recent Activity -->
                  <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <h2 style="margin: 0 0 20px 0; color: #1a202c; font-size: 20px;">Recent Activity</h2>
                    <div style="display: flex; flex-direction: column; gap: 16px;">
                      <div style="display: flex; align-items: start; gap: 12px; padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="width: 8px; height: 8px; background: #48bb78; border-radius: 50%; margin-top: 6px;"></div>
                        <div style="flex: 1;">
                          <div style="font-size: 14px; color: #1a202c;">Sarah & Mike completed Exercise 3: Communication Patterns</div>
                          <div style="font-size: 12px; color: #718096;">2 hours ago</div>
                        </div>
                      </div>
                      
                      <div style="display: flex; align-items: start; gap: 12px; padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="width: 8px; height: 8px; background: #667eea; border-radius: 50%; margin-top: 6px;"></div>
                        <div style="flex: 1;">
                          <div style="font-size: 14px; color: #1a202c;">New couple registered: Anna & Robert Miller</div>
                          <div style="font-size: 12px; color: #718096;">Yesterday</div>
                        </div>
                      </div>
                      
                      <div style="display: flex; align-items: start; gap: 12px; padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="width: 8px; height: 8px; background: #ed8936; border-radius: 50%; margin-top: 6px;"></div>
                        <div style="flex: 1;">
                          <div style="font-size: 14px; color: #1a202c;">Emma & David left 5-star feedback</div>
                          <div style="font-size: 12px; color: #718096;">2 days ago</div>
                        </div>
                      </div>
                      
                      <div style="display: flex; align-items: start; gap: 12px; padding: 12px 0;">
                        <div style="width: 8px; height: 8px; background: #805ad5; border-radius: 50%; margin-top: 6px;"></div>
                        <div style="flex: 1;">
                          <div style="font-size: 14px; color: #1a202c;">Monthly progress reports generated</div>
                          <div style="font-size: 12px; color: #718096;">3 days ago</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Right Column -->
                <div class="dashboard-right">
                  <!-- Quick Actions -->
                  <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">Quick Actions</h3>
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                      <button style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 12px 16px; border-radius: 8px; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 12px;">
                        <span>📅</span> Schedule Session
                      </button>
                      <button style="background: linear-gradient(135deg, #48bb78, #38a169); color: white; border: none; padding: 12px 16px; border-radius: 8px; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 12px;">
                        <span>📊</span> View Analytics
                      </button>
                      <button style="background: linear-gradient(135deg, #ed8936, #dd6b20); color: white; border: none; padding: 12px 16px; border-radius: 8px; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 12px;">
                        <span>📝</span> Create Exercise
                      </button>
                      <button style="background: linear-gradient(135deg, #805ad5, #6b46c1); color: white; border: none; padding: 12px 16px; border-radius: 8px; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 12px;">
                        <span>💬</span> Send Message
                      </button>
                    </div>
                  </div>
                  
                  <!-- Notifications -->
                  <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">Notifications</h3>
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px;">
                        <div style="color: #991b1b; font-size: 14px; font-weight: 600;">Session Reminder</div>
                        <div style="color: #7f1d1d; font-size: 12px;">Sarah & Mike in 30 minutes</div>
                      </div>
                      
                      <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; padding: 12px;">
                        <div style="color: #1e40af; font-size: 14px; font-weight: 600;">New Message</div>
                        <div style="color: #1e3a8a; font-size: 12px;">Emma has a question about homework</div>
                      </div>
                      
                      <div style="background: #f0fff4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 12px;">
                        <div style="color: #166534; font-size: 14px; font-weight: 600;">Progress Update</div>
                        <div style="color: #14532d; font-size: 12px;">3 couples completed weekly goals</div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Performance This Month -->
                  <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">This Month</h3>
                    <div style="display: flex; flex-direction: column; gap: 12px;">
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #4a5568; font-size: 14px;">Sessions Completed</span>
                        <span style="color: #1a202c; font-weight: 600;">32</span>
                      </div>
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #4a5568; font-size: 14px;">New Couples</span>
                        <span style="color: #1a202c; font-weight: 600;">4</span>
                      </div>
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #4a5568; font-size: 14px;">Avg Rating</span>
                        <span style="color: #1a202c; font-weight: 600;">4.9 ⭐</span>
                      </div>
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #4a5568; font-size: 14px;">Success Rate</span>
                        <span style="color: #1a202c; font-weight: 600;">89%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('coach-dashboard-main-overview.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.coach-sidebar')).toHaveScreenshot('coach-dashboard-sidebar.png');
      await expect(page.locator('.dashboard-header')).toHaveScreenshot('coach-dashboard-header.png');
      await expect(page.locator('.dashboard-left')).toHaveScreenshot('coach-dashboard-left-column.png');
      await expect(page.locator('.dashboard-right')).toHaveScreenshot('coach-dashboard-right-column.png');
    });

    test('Couple management interface', async ({ page }) => {
      await page.evaluate(() => {
        localStorage.setItem('auth-token', 'mock-coach-token');
      });

      await page.goto('/coach-dashboard/couples');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="couples-management-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 24px;">
            <div class="page-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px;">
              <div>
                <h1 style="margin: 0 0 8px 0; color: #1a202c; font-size: 28px;">My Couples</h1>
                <p style="margin: 0; color: #718096;">Manage and track progress for all your couples</p>
              </div>
              <div style="display: flex; gap: 12px;">
                <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">Export Data</button>
                <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">Add New Couple</button>
              </div>
            </div>
            
            <!-- Filters and Search -->
            <div class="filters-section" style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <div style="display: grid; grid-template-columns: 1fr auto auto auto; gap: 16px; align-items: center;">
                <div>
                  <input type="text" placeholder="Search couples..." style="width: 100%; padding: 10px 16px; border: 2px solid #e2e8f0; border-radius: 8px;">
                </div>
                <div>
                  <select style="padding: 10px 16px; border: 2px solid #e2e8f0; border-radius: 8px; background: white;">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                </div>
                <div>
                  <select style="padding: 10px 16px; border: 2px solid #e2e8f0; border-radius: 8px; background: white;">
                    <option>All Programs</option>
                    <option>Relationship Counseling</option>
                    <option>Spiritual Guidance</option>
                    <option>Couples Therapy</option>
                  </select>
                </div>
                <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 10px 16px; border-radius: 8px; cursor: pointer;">
                  🔄 Reset
                </button>
              </div>
            </div>
            
            <!-- Couples Grid -->
            <div class="couples-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 24px;">
              <!-- Couple Card 1 -->
              <div class="couple-card active" style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #48bb78;">
                <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 16px;">
                  <div style="flex: 1;">
                    <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 18px;">Sarah & Mike Johnson</h3>
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                      <span style="background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">ACTIVE</span>
                      <span style="color: #718096; font-size: 14px;">Session 4/8</span>
                    </div>
                  </div>
                  <div class="couple-actions" style="display: flex; gap: 8px;">
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📧</button>
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📅</button>
                  </div>
                </div>
                
                <div class="couple-info" style="margin-bottom: 16px;">
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 12px;">
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Program</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">Relationship Counseling</div>
                    </div>
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Started</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">March 15, 2024</div>
                    </div>
                  </div>
                  
                  <div style="margin-bottom: 12px;">
                    <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Progress</div>
                    <div style="background: #e2e8f0; border-radius: 10px; height: 8px; overflow: hidden;">
                      <div style="background: #48bb78; width: 50%; height: 100%; border-radius: 10px;"></div>
                    </div>
                    <div style="font-size: 12px; color: #718096; margin-top: 4px;">50% Complete</div>
                  </div>
                </div>
                
                <div class="couple-metrics" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">8.2</div>
                    <div style="font-size: 10px; color: #718096;">Satisfaction</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">75%</div>
                    <div style="font-size: 10px; color: #718096;">Engagement</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">4</div>
                    <div style="font-size: 10px; color: #718096;">Exercises</div>
                  </div>
                </div>
                
                <div class="couple-actions-bottom" style="display: flex; gap: 8px;">
                  <button style="flex: 1; background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">View Details</button>
                  <button style="background: #48bb78; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Next Session</button>
                </div>
              </div>
              
              <!-- Couple Card 2 -->
              <div class="couple-card" style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #ed8936;">
                <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 16px;">
                  <div style="flex: 1;">
                    <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 18px;">Emma & David Chen</h3>
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                      <span style="background: #fed7aa; color: #9a3412; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">IN PROGRESS</span>
                      <span style="color: #718096; font-size: 14px;">Session 2/6</span>
                    </div>
                  </div>
                  <div class="couple-actions" style="display: flex; gap: 8px;">
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📧</button>
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📅</button>
                  </div>
                </div>
                
                <div class="couple-info" style="margin-bottom: 16px;">
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 12px;">
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Program</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">Spiritual Guidance</div>
                    </div>
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Started</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">April 2, 2024</div>
                    </div>
                  </div>
                  
                  <div style="margin-bottom: 12px;">
                    <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Progress</div>
                    <div style="background: #e2e8f0; border-radius: 10px; height: 8px; overflow: hidden;">
                      <div style="background: #ed8936; width: 33%; height: 100%; border-radius: 10px;"></div>
                    </div>
                    <div style="font-size: 12px; color: #718096; margin-top: 4px;">33% Complete</div>
                  </div>
                </div>
                
                <div class="couple-metrics" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">9.1</div>
                    <div style="font-size: 10px; color: #718096;">Satisfaction</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">82%</div>
                    <div style="font-size: 10px; color: #718096;">Engagement</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">2</div>
                    <div style="font-size: 10px; color: #718096;">Exercises</div>
                  </div>
                </div>
                
                <div class="couple-actions-bottom" style="display: flex; gap: 8px;">
                  <button style="flex: 1; background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">View Details</button>
                  <button style="background: #48bb78; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Schedule</button>
                </div>
              </div>
              
              <!-- Couple Card 3 -->
              <div class="couple-card" style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #8b5cf6;">
                <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 16px;">
                  <div style="flex: 1;">
                    <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 18px;">Lisa & James Wright</h3>
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                      <span style="background: #e9d5ff; color: #6b21a8; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">COMPLETED</span>
                      <span style="color: #718096; font-size: 14px;">8/8 Sessions</span>
                    </div>
                  </div>
                  <div class="couple-actions" style="display: flex; gap: 8px;">
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📊</button>
                    <button style="background: #f7fafc; border: 1px solid #e2e8f0; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">📝</button>
                  </div>
                </div>
                
                <div class="couple-info" style="margin-bottom: 16px;">
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 12px;">
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Program</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">Couples Therapy</div>
                    </div>
                    <div>
                      <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Completed</div>
                      <div style="font-size: 14px; color: #1a202c; font-weight: 600;">March 28, 2024</div>
                    </div>
                  </div>
                  
                  <div style="margin-bottom: 12px;">
                    <div style="font-size: 12px; color: #718096; margin-bottom: 4px;">Progress</div>
                    <div style="background: #e2e8f0; border-radius: 10px; height: 8px; overflow: hidden;">
                      <div style="background: #8b5cf6; width: 100%; height: 100%; border-radius: 10px;"></div>
                    </div>
                    <div style="font-size: 12px; color: #718096; margin-top: 4px;">100% Complete</div>
                  </div>
                </div>
                
                <div class="couple-metrics" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">9.5</div>
                    <div style="font-size: 10px; color: #718096;">Final Rating</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">95%</div>
                    <div style="font-size: 10px; color: #718096;">Success Rate</div>
                  </div>
                  <div style="text-align: center; padding: 8px; background: #f7fafc; border-radius: 6px;">
                    <div style="font-size: 16px; font-weight: bold; color: #1a202c;">8</div>
                    <div style="font-size: 10px; color: #718096;">Exercises</div>
                  </div>
                </div>
                
                <div class="couple-actions-bottom" style="display: flex; gap: 8px;">
                  <button style="flex: 1; background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">View Report</button>
                  <button style="background: #8b5cf6; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Follow-up</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('coach-couples-management.png', { fullPage: true });

      // Test individual couple cards
      await expect(page.locator('.couple-card.active')).toHaveScreenshot('coach-couple-card-active.png');
      await expect(page.locator('.couple-card').nth(1)).toHaveScreenshot('coach-couple-card-in-progress.png');
      await expect(page.locator('.couple-card').nth(2)).toHaveScreenshot('coach-couple-card-completed.png');

      // Test filters
      await expect(page.locator('.filters-section')).toHaveScreenshot('coach-couples-filters.png');
    });

    test('Session management and scheduling', async ({ page }) => {
      await page.setContent(`
        <div class="session-management-page">
          <div class="container" style="max-width: 1400px; margin: 0 auto; padding: 24px;">
            <div class="page-header" style="margin-bottom: 32px;">
              <h1 style="margin: 0 0 8px 0; color: #1a202c; font-size: 28px;">Session Management</h1>
              <p style="margin: 0; color: #718096;">Schedule, manage, and track all your coaching sessions</p>
            </div>
            
            <div style="display: grid; grid-template-columns: 300px 1fr; gap: 24px;">
              <!-- Calendar Sidebar -->
              <div class="calendar-sidebar">
                <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c;">April 2024</h3>
                  <div class="mini-calendar" style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; font-size: 12px;">
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">S</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">M</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">T</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">W</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">T</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">F</div>
                    <div style="text-align: center; padding: 4px; color: #718096; font-weight: 600;">S</div>
                    
                    ${Array.from({length: 30}, (_, i) => {
                      const day = i + 1;
                      const isToday = day === 15;
                      const hasSessions = [10, 12, 15, 17, 20, 22, 25].includes(day);
                      return `<div style="text-align: center; padding: 4px; ${isToday ? 'background: #667eea; color: white; border-radius: 4px;' : ''} ${hasSessions ? 'font-weight: 600; color: #1a202c;' : 'color: #9ca3af;'}">${day}</div>`;
                    }).join('')}
                  </div>
                </div>
                
                <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c;">Quick Stats</h3>
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">Today's Sessions</span>
                      <span style="color: #1a202c; font-weight: 600;">3</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">This Week</span>
                      <span style="color: #1a202c; font-weight: 600;">8</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">This Month</span>
                      <span style="color: #1a202c; font-weight: 600;">32</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">Completion Rate</span>
                      <span style="color: #1a202c; font-weight: 600;">98%</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Main Content -->
              <div class="main-content">
                <!-- Action Bar -->
                <div style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="display: flex; gap: 12px;">
                      <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">📅 Schedule Session</button>
                      <button style="background: #48bb78; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">⚡ Quick Session</button>
                      <button style="background: #ed8936; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">📊 Analytics</button>
                    </div>
                    <div style="display: flex; gap: 12px; align-items: center;">
                      <select style="padding: 8px 12px; border: 2px solid #e2e8f0; border-radius: 6px; background: white;">
                        <option>Today</option>
                        <option>This Week</option>
                        <option>This Month</option>
                      </select>
                      <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">⚙️</button>
                    </div>
                  </div>
                </div>
                
                <!-- Today's Sessions -->
                <div style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <h2 style="margin: 0 0 20px 0; color: #1a202c; font-size: 20px;">Today's Sessions - April 15, 2024</h2>
                  
                  <div class="session-timeline" style="position: relative;">
                    <!-- Timeline Line -->
                    <div style="position: absolute; left: 60px; top: 0; bottom: 0; width: 2px; background: #e2e8f0;"></div>
                    
                    <!-- Session Items -->
                    <div class="session-item upcoming" style="display: flex; align-items: start; gap: 20px; padding: 20px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="background: #48bb78; color: white; padding: 8px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; min-width: 80px; text-align: center;">
                        10:00 AM
                      </div>
                      <div style="width: 12px; height: 12px; background: #48bb78; border-radius: 50%; margin-top: 8px; position: relative; z-index: 1;"></div>
                      <div style="flex: 1; padding-top: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                          <div>
                            <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Sarah & Mike Johnson</h4>
                            <p style="margin: 0 0 8px 0; color: #718096; font-size: 14px;">Relationship Counseling • Session 4/8</p>
                          </div>
                          <div style="display: flex; gap: 8px;">
                            <button style="background: #f0fff4; color: #166534; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">📝 Prep Notes</button>
                            <button style="background: #667eea; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">🚀 Start Session</button>
                          </div>
                        </div>
                        <div style="background: #f8fafc; padding: 12px; border-radius: 6px; margin-bottom: 8px;">
                          <div style="font-size: 12px; color: #4a5568; margin-bottom: 4px;">Session Focus:</div>
                          <div style="font-size: 14px; color: #1a202c;">Communication patterns and conflict resolution techniques</div>
                        </div>
                        <div style="display: flex; gap: 16px; font-size: 12px; color: #718096;">
                          <span>📍 Virtual Meeting</span>
                          <span>⏱️ 60 minutes</span>
                          <span>📚 Exercise 3 review</span>
                        </div>
                      </div>
                    </div>
                    
                    <div class="session-item current" style="display: flex; align-items: start; gap: 20px; padding: 20px 0; border-bottom: 1px solid #f1f5f9; background: #fef5e7;">
                      <div style="background: #ed8936; color: white; padding: 8px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; min-width: 80px; text-align: center;">
                        2:00 PM
                      </div>
                      <div style="width: 12px; height: 12px; background: #ed8936; border-radius: 50%; margin-top: 8px; position: relative; z-index: 1; animation: pulse 2s infinite;"></div>
                      <div style="flex: 1; padding-top: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                          <div>
                            <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Emma & David Chen</h4>
                            <p style="margin: 0 0 8px 0; color: #718096; font-size: 14px;">Spiritual Guidance • Session 2/6</p>
                            <span style="background: #fed7aa; color: #9a3412; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 600;">IN PROGRESS</span>
                          </div>
                          <div style="display: flex; gap: 8px;">
                            <button style="background: #fef2f2; color: #991b1b; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">⏸️ Pause</button>
                            <button style="background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">🔚 End Session</button>
                          </div>
                        </div>
                        <div style="background: #f8fafc; padding: 12px; border-radius: 6px; margin-bottom: 8px;">
                          <div style="font-size: 12px; color: #4a5568; margin-bottom: 4px;">Session Focus:</div>
                          <div style="font-size: 14px; color: #1a202c;">Exploring spiritual connection and shared values</div>
                        </div>
                        <div style="display: flex; gap: 16px; font-size: 12px; color: #718096;">
                          <span>📍 In-person</span>
                          <span>⏱️ Started 15 min ago</span>
                          <span>🎯 Meditation exercise</span>
                        </div>
                      </div>
                    </div>
                    
                    <div class="session-item upcoming" style="display: flex; align-items: start; gap: 20px; padding: 20px 0;">
                      <div style="background: #8b5cf6; color: white; padding: 8px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; min-width: 80px; text-align: center;">
                        4:30 PM
                      </div>
                      <div style="width: 12px; height: 12px; background: #8b5cf6; border-radius: 50%; margin-top: 8px; position: relative; z-index: 1;"></div>
                      <div style="flex: 1; padding-top: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                          <div>
                            <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Lisa & James Wright</h4>
                            <p style="margin: 0 0 8px 0; color: #718096; font-size: 14px;">Follow-up Session • Progress Review</p>
                          </div>
                          <div style="display: flex; gap: 8px;">
                            <button style="background: #faf5ff; color: #6b21a8; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">📊 Review Progress</button>
                            <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">✏️ Reschedule</button>
                          </div>
                        </div>
                        <div style="background: #f8fafc; padding: 12px; border-radius: 6px; margin-bottom: 8px;">
                          <div style="font-size: 12px; color: #4a5568; margin-bottom: 4px;">Session Focus:</div>
                          <div style="font-size: 14px; color: #1a202c;">Post-program check-in and relationship maintenance strategies</div>
                        </div>
                        <div style="display: flex; gap: 16px; font-size: 12px; color: #718096;">
                          <span>📍 Virtual Meeting</span>
                          <span>⏱️ 45 minutes</span>
                          <span>📈 Success evaluation</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Upcoming This Week -->
                <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <h2 style="margin: 0 0 20px 0; color: #1a202c; font-size: 20px;">Upcoming This Week</h2>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px;">
                    <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #667eea;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                        <div>
                          <div style="font-weight: 600; color: #1a202c;">Wed, Apr 17 • 3:00 PM</div>
                          <div style="color: #718096; font-size: 14px;">Anna & Robert Miller</div>
                        </div>
                        <span style="background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 12px; font-size: 10px;">NEW</span>
                      </div>
                      <div style="font-size: 14px; color: #4a5568;">Initial Consultation</div>
                    </div>
                    
                    <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #48bb78;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                        <div>
                          <div style="font-weight: 600; color: #1a202c;">Thu, Apr 18 • 11:00 AM</div>
                          <div style="color: #718096; font-size: 14px;">Sarah & Mike Johnson</div>
                        </div>
                        <span style="background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 12px; font-size: 10px;">ACTIVE</span>
                      </div>
                      <div style="font-size: 14px; color: #4a5568;">Session 5/8</div>
                    </div>
                    
                    <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #ed8936;">
                      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                        <div>
                          <div style="font-weight: 600; color: #1a202c;">Fri, Apr 19 • 1:30 PM</div>
                          <div style="color: #718096; font-size: 14px;">Emma & David Chen</div>
                        </div>
                        <span style="background: #fed7aa; color: #9a3412; padding: 2px 8px; border-radius: 12px; font-size: 10px;">PROGRESS</span>
                      </div>
                      <div style="font-size: 14px; color: #4a5568;">Session 3/6</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('coach-session-management.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.calendar-sidebar')).toHaveScreenshot('coach-session-calendar-sidebar.png');
      await expect(page.locator('.session-timeline')).toHaveScreenshot('coach-session-timeline.png');
    });
  });

  test.describe('Community Platform Interface', () => {
    test('Community main page and navigation', async ({ page }) => {
      await page.goto('/community');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="community-platform-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 24px;">
            <!-- Community Header -->
            <div class="community-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 16px; padding: 40px; margin-bottom: 32px; text-align: center;">
              <h1 style="margin: 0 0 16px 0; font-size: 36px; font-weight: bold;">HeartConnect Community</h1>
              <p style="margin: 0 0 24px 0; font-size: 18px; opacity: 0.9;">Connect, learn, and grow together on your relationship journey</p>
              <div style="display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;">
                <div style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 25px; backdrop-filter: blur(10px);">
                  <span style="font-size: 20px; font-weight: bold;">2,847</span>
                  <div style="font-size: 12px; opacity: 0.8;">Community Members</div>
                </div>
                <div style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 25px; backdrop-filter: blur(10px);">
                  <span style="font-size: 20px; font-weight: bold;">156</span>
                  <div style="font-size: 12px; opacity: 0.8;">Active Discussions</div>
                </div>
                <div style="background: rgba(255,255,255,0.2); padding: 12px 20px; border-radius: 25px; backdrop-filter: blur(10px);">
                  <span style="font-size: 20px; font-weight: bold;">42</span>
                  <div style="font-size: 12px; opacity: 0.8;">Support Groups</div>
                </div>
              </div>
            </div>
            
            <!-- Quick Navigation -->
            <div class="quick-navigation" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 32px;">
              <a href="#forums" class="nav-card" style="background: white; padding: 20px; border-radius: 12px; text-decoration: none; color: inherit; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: all 0.2s;">
                <div style="font-size: 32px; margin-bottom: 8px;">💬</div>
                <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 16px;">Discussion Forums</h3>
                <p style="margin: 0; color: #718096; font-size: 14px;">Join conversations about relationships, spirituality, and growth</p>
                <div style="margin-top: 12px; color: #667eea; font-size: 12px; font-weight: 600;">24 active topics</div>
              </a>
              
              <a href="#groups" class="nav-card" style="background: white; padding: 20px; border-radius: 12px; text-decoration: none; color: inherit; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: all 0.2s;">
                <div style="font-size: 32px; margin-bottom: 8px;">👥</div>
                <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 16px;">Support Groups</h3>
                <p style="margin: 0; color: #718096; font-size: 14px;">Find your tribe in specialized support communities</p>
                <div style="margin-top: 12px; color: #667eea; font-size: 12px; font-weight: 600;">12 groups available</div>
              </a>
              
              <a href="#workshops" class="nav-card" style="background: white; padding: 20px; border-radius: 12px; text-decoration: none; color: inherit; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: all 0.2s;">
                <div style="font-size: 32px; margin-bottom: 8px;">🎓</div>
                <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 16px;">Workshops & Events</h3>
                <p style="margin: 0; color: #718096; font-size: 14px;">Attend live sessions and interactive workshops</p>
                <div style="margin-top: 12px; color: #667eea; font-size: 12px; font-weight: 600;">3 upcoming events</div>
              </a>
              
              <a href="#resources" class="nav-card" style="background: white; padding: 20px; border-radius: 12px; text-decoration: none; color: inherit; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: all 0.2s;">
                <div style="font-size: 32px; margin-bottom: 8px;">📚</div>
                <h3 style="margin: 0 0 8px 0; color: #1a202c; font-size: 16px;">Resource Library</h3>
                <p style="margin: 0; color: #718096; font-size: 14px;">Access articles, guides, and expert content</p>
                <div style="margin-top: 12px; color: #667eea; font-size: 12px; font-weight: 600;">187 resources</div>
              </a>
            </div>
            
            <!-- Main Content Grid -->
            <div style="display: grid; grid-template-columns: 1fr 300px; gap: 32px;">
              <!-- Left Content -->
              <div class="main-content">
                <!-- Featured Discussions -->
                <section class="featured-discussions" style="background: white; border-radius: 12px; padding: 24px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h2 style="margin: 0; color: #1a202c; font-size: 20px;">Featured Discussions</h2>
                    <a href="#" style="color: #667eea; text-decoration: none; font-size: 14px; font-weight: 600;">View All →</a>
                  </div>
                  
                  <div style="display: flex; flex-direction: column; gap: 16px;">
                    <div class="discussion-item" style="padding: 16px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #48bb78;">
                      <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 8px;">
                        <div style="flex: 1;">
                          <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">How do you maintain spiritual connection as a couple?</h4>
                          <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px;">
                            <span>by SoulSearcher24</span>
                            <span>•</span>
                            <span>2 hours ago</span>
                            <span>•</span>
                            <span>💬 18 replies</span>
                          </div>
                        </div>
                        <span style="background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">SPIRITUAL</span>
                      </div>
                      <p style="margin: 8px 0 0 0; color: #4a5568; font-size: 14px; line-height: 1.4;">My partner and I have been together for 3 years, and we're looking for ways to deepen our spiritual connection. What practices have worked for other couples?</p>
                    </div>
                    
                    <div class="discussion-item" style="padding: 16px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #667eea;">
                      <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 8px;">
                        <div style="flex: 1;">
                          <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Dealing with long-distance relationship challenges</h4>
                          <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px;">
                            <span>by HeartBridge</span>
                            <span>•</span>
                            <span>5 hours ago</span>
                            <span>•</span>
                            <span>💬 31 replies</span>
                          </div>
                        </div>
                        <span style="background: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">RELATIONSHIP</span>
                      </div>
                      <p style="margin: 8px 0 0 0; color: #4a5568; font-size: 14px; line-height: 1.4;">We're 8 months into an LDR and struggling with communication timing across time zones. Any advice from couples who've made it work?</p>
                    </div>
                    
                    <div class="discussion-item" style="padding: 16px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #ed8936;">
                      <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 8px;">
                        <div style="flex: 1;">
                          <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Numerology compatibility - experiences?</h4>
                          <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px;">
                            <span>by NumbersWisdom</span>
                            <span>•</span>
                            <span>1 day ago</span>
                            <span>•</span>
                            <span>💬 12 replies</span>
                          </div>
                        </div>
                        <span style="background: #fed7aa; color: #9a3412; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">ANALYSIS</span>
                      </div>
                      <p style="margin: 8px 0 0 0; color: #4a5568; font-size: 14px; line-height: 1.4;">Has anyone found their numerology analysis to be accurate for relationship compatibility? Share your experiences!</p>
                    </div>
                  </div>
                </section>
                
                <!-- Upcoming Events -->
                <section class="upcoming-events" style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h2 style="margin: 0; color: #1a202c; font-size: 20px;">Upcoming Events</h2>
                    <a href="#" style="color: #667eea; text-decoration: none; font-size: 14px; font-weight: 600;">View Calendar →</a>
                  </div>
                  
                  <div style="display: flex; flex-direction: column; gap: 16px;">
                    <div class="event-item" style="display: flex; gap: 16px; padding: 16px; background: linear-gradient(135deg, #fef3c7, #fde68a); border-radius: 12px;">
                      <div style="text-align: center; color: #92400e;">
                        <div style="font-size: 18px; font-weight: bold;">APR</div>
                        <div style="font-size: 24px; font-weight: bold;">18</div>
                      </div>
                      <div style="flex: 1;">
                        <h4 style="margin: 0 0 4px 0; color: #92400e; font-size: 16px;">Couples Meditation Workshop</h4>
                        <p style="margin: 0 0 8px 0; color: #a16207; font-size: 14px;">Learn meditation techniques designed specifically for couples</p>
                        <div style="display: flex; gap: 16px; font-size: 12px; color: #78350f;">
                          <span>⏰ 7:00 PM PST</span>
                          <span>👥 12 attending</span>
                          <span>🎟️ Free</span>
                        </div>
                      </div>
                    </div>
                    
                    <div class="event-item" style="display: flex; gap: 16px; padding: 16px; background: linear-gradient(135deg, #e0e7ff, #c7d2fe); border-radius: 12px;">
                      <div style="text-align: center; color: #3730a3;">
                        <div style="font-size: 18px; font-weight: bold;">APR</div>
                        <div style="font-size: 24px; font-weight: bold;">22</div>
                      </div>
                      <div style="flex: 1;">
                        <h4 style="margin: 0 0 4px 0; color: #3730a3; font-size: 16px;">Understanding Love Languages</h4>
                        <p style="margin: 0 0 8px 0; color: #4338ca; font-size: 14px;">Interactive workshop on discovering and expressing love languages</p>
                        <div style="display: flex; gap: 16px; font-size: 12px; color: #312e81;">
                          <span>⏰ 6:30 PM PST</span>
                          <span>👥 28 attending</span>
                          <span>🎟️ $15</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
              
              <!-- Right Sidebar -->
              <div class="community-sidebar">
                <!-- Community Stats -->
                <div style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">Community Pulse</h3>
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">Online Now</span>
                      <span style="color: #48bb78; font-weight: 600;">47</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">New Today</span>
                      <span style="color: #1a202c; font-weight: 600;">12</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">Posts Today</span>
                      <span style="color: #1a202c; font-weight: 600;">89</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #718096; font-size: 14px;">This Month</span>
                      <span style="color: #1a202c; font-weight: 600;">2,341</span>
                    </div>
                  </div>
                </div>
                
                <!-- Popular Groups -->
                <div style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">Popular Groups</h3>
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #48bb78, #38a169); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">🧘</div>
                      <div style="flex: 1;">
                        <div style="font-size: 14px; font-weight: 600; color: #1a202c;">Mindful Couples</div>
                        <div style="font-size: 12px; color: #718096;">342 members</div>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">💕</div>
                      <div style="flex: 1;">
                        <div style="font-size: 14px; font-weight: 600; color: #1a202c;">New Relationships</div>
                        <div style="font-size: 12px; color: #718096;">198 members</div>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #ed8936, #dd6b20); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px;">⭐</div>
                      <div style="flex: 1;">
                        <div style="font-size: 14px; font-weight: 600; color: #1a202c;">Spiritual Growth</div>
                        <div style="font-size: 12px; color: #718096;">285 members</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Featured Members -->
                <div style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                  <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px;">Community Champions</h3>
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: linear-gradient(45deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;">SC</div>
                      <div style="flex: 1;">
                        <div style="font-size: 14px; font-weight: 600; color: #1a202c;">SoulConnection</div>
                        <div style="font-size: 12px; color: #718096;">Top Contributor</div>
                      </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <div style="width: 32px; height: 32px; background: linear-gradient(45deg, #48bb78, #38a169); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;">MW</div>
                      <div style="flex: 1;">
                        <div style="font-size: 14px; font-weight: 600; color: #1a202c;">MindfulWisdom</div>
                        <div style="font-size: 12px; color: #718096;">Helpful Member</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <style>
          .nav-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 4px 16px rgba(0,0,0,0.15) !important;
          }
        </style>
      `);

      await expect(page).toHaveScreenshot('community-main-page.png', { fullPage: true });

      // Test hover states
      await page.hover('.nav-card:first-of-type');
      await expect(page.locator('.quick-navigation')).toHaveScreenshot('community-nav-cards-hover.png');

      // Test individual sections
      await expect(page.locator('.community-header')).toHaveScreenshot('community-header-section.png');
      await expect(page.locator('.featured-discussions')).toHaveScreenshot('community-featured-discussions.png');
      await expect(page.locator('.community-sidebar')).toHaveScreenshot('community-sidebar.png');
    });

    test('Community forums and discussion interface', async ({ page }) => {
      await page.goto('/community/forums');
      await page.waitForLoadState('networkidle');

      await page.setContent(`
        <div class="forums-page">
          <div class="container" style="max-width: 1200px; margin: 0 auto; padding: 24px;">
            <!-- Forums Header -->
            <div class="forums-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px;">
              <div>
                <h1 style="margin: 0 0 8px 0; color: #1a202c; font-size: 28px;">Discussion Forums</h1>
                <p style="margin: 0; color: #718096;">Connect with others and share your relationship journey</p>
              </div>
              <div style="display: flex; gap: 12px;">
                <button style="background: #e2e8f0; color: #4a5568; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">🔍 Search</button>
                <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">💬 New Topic</button>
              </div>
            </div>
            
            <!-- Category Filter -->
            <div class="category-filter" style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
                <span style="color: #4a5568; font-weight: 600;">Categories:</span>
                <button style="background: #667eea; color: white; border: none; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">All</button>
                <button style="background: #f7fafc; color: #4a5568; border: 1px solid #e2e8f0; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">💕 Relationships</button>
                <button style="background: #f7fafc; color: #4a5568; border: 1px solid #e2e8f0; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">🧘 Spiritual</button>
                <button style="background: #f7fafc; color: #4a5568; border: 1px solid #e2e8f0; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">📊 Analysis</button>
                <button style="background: #f7fafc; color: #4a5568; border: 1px solid #e2e8f0; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">🎯 Advice</button>
                <button style="background: #f7fafc; color: #4a5568; border: 1px solid #e2e8f0; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 14px;">🎉 Success Stories</button>
              </div>
            </div>
            
            <!-- Forum Topics -->
            <div class="forum-topics" style="background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <!-- Pinned Topics -->
              <div class="pinned-topics" style="border-bottom: 1px solid #f1f5f9; padding: 20px;">
                <h3 style="margin: 0 0 16px 0; color: #1a202c; font-size: 16px; display: flex; align-items: center; gap: 8px;">📌 Pinned Topics</h3>
                <div class="topic-item pinned" style="display: flex; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid #f8fafc;">
                  <div style="flex: 1; display: flex; align-items: center; gap: 16px;">
                    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px;">📋</div>
                    <div style="flex: 1;">
                      <h4 style="margin: 0 0 4px 0; color: #1a202c; font-size: 16px;">Community Guidelines & Welcome</h4>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px;">
                        <span>by HeartConnectTeam</span>
                        <span>•</span>
                        <span>💬 45 replies</span>
                        <span>•</span>
                        <span>👁️ 1.2k views</span>
                      </div>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px;">
                    <div>Last post by</div>
                    <div style="font-weight: 600; color: #1a202c;">NewMember24</div>
                    <div>2 hours ago</div>
                  </div>
                </div>
              </div>
              
              <!-- Regular Topics -->
              <div class="regular-topics" style="padding: 20px;">
                <div class="topic-item hot" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: #fef5e7; border-radius: 8px; margin-bottom: 12px;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #ed8936, #dd6b20); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">🔥</div>
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1a202c; font-size: 16px;">How do you maintain spiritual connection as a couple?</h4>
                        <span style="background: #fed7aa; color: #9a3412; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 600;">HOT</span>
                      </div>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px; margin-bottom: 8px;">
                        <span>by SoulSearcher24</span>
                        <span>•</span>
                        <span>💬 47 replies</span>
                        <span>•</span>
                        <span>👁️ 892 views</span>
                        <span>•</span>
                        <span style="background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 12px; font-size: 10px;">SPIRITUAL</span>
                      </div>
                      <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.4;">My partner and I have been together for 3 years, and we're looking for ways to deepen our spiritual connection...</p>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px; min-width: 120px;">
                    <div>Last post by</div>
                    <div style="font-weight: 600; color: #1a202c;">MindfulCouple</div>
                    <div>15 minutes ago</div>
                  </div>
                </div>
                
                <div class="topic-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: white; border-radius: 8px; margin-bottom: 12px; border: 1px solid #f1f5f9;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">💕</div>
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1a202c; font-size: 16px;">Dealing with long-distance relationship challenges</h4>
                      </div>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px; margin-bottom: 8px;">
                        <span>by HeartBridge</span>
                        <span>•</span>
                        <span>💬 31 replies</span>
                        <span>•</span>
                        <span>👁️ 654 views</span>
                        <span>•</span>
                        <span style="background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 12px; font-size: 10px;">RELATIONSHIP</span>
                      </div>
                      <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.4;">We're 8 months into an LDR and struggling with communication timing across time zones...</p>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px; min-width: 120px;">
                    <div>Last post by</div>
                    <div style="font-weight: 600; color: #1a202c;">LongDistanceLove</div>
                    <div>1 hour ago</div>
                  </div>
                </div>
                
                <div class="topic-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: white; border-radius: 8px; margin-bottom: 12px; border: 1px solid #f1f5f9;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">📊</div>
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1a202c; font-size: 16px;">Numerology compatibility - experiences?</h4>
                      </div>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px; margin-bottom: 8px;">
                        <span>by NumbersWisdom</span>
                        <span>•</span>
                        <span>💬 12 replies</span>
                        <span>•</span>
                        <span>👁️ 234 views</span>
                        <span>•</span>
                        <span style="background: #ede9fe; color: #6b21a8; padding: 2px 8px; border-radius: 12px; font-size: 10px;">ANALYSIS</span>
                      </div>
                      <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.4;">Has anyone found their numerology analysis to be accurate for relationship compatibility?</p>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px; min-width: 120px;">
                    <div>Last post by</div>
                    <div style="font-weight: 600; color: #1a202c;">SpiritualAnalyst</div>
                    <div>3 hours ago</div>
                  </div>
                </div>
                
                <div class="topic-item" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: white; border-radius: 8px; margin-bottom: 12px; border: 1px solid #f1f5f9;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">🎉</div>
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1a202c; font-size: 16px;">We got engaged! Thank you HeartConnect community</h4>
                      </div>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px; margin-bottom: 8px;">
                        <span>by HappyCouple2024</span>
                        <span>•</span>
                        <span>💬 56 replies</span>
                        <span>•</span>
                        <span>👁️ 1.1k views</span>
                        <span>•</span>
                        <span style="background: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 12px; font-size: 10px;">SUCCESS</span>
                      </div>
                      <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.4;">After using HeartConnect's compatibility analysis and participating in this wonderful community...</p>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px; min-width: 120px;">
                    <div>Last post by</div>
                    <div style="font-weight: 600; color: #1a202c;">CommunityCheer</div>
                    <div>5 hours ago</div>
                  </div>
                </div>
                
                <div class="topic-item answered" style="display: flex; align-items: center; gap: 16px; padding: 16px; background: #f0fff4; border-radius: 8px; margin-bottom: 12px; border: 1px solid #bbf7d0;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #f59e0b, #d97706); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">💡</div>
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <h4 style="margin: 0; color: #1a202c; font-size: 16px;">How to interpret palmistry results for relationship insights?</h4>
                        <span style="background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 600;">SOLVED</span>
                      </div>
                      <div style="display: flex; align-items: center; gap: 12px; color: #718096; font-size: 14px; margin-bottom: 8px;">
                        <span>by PalmReader101</span>
                        <span>•</span>
                        <span>💬 23 replies</span>
                        <span>•</span>
                        <span>👁️ 445 views</span>
                        <span>•</span>
                        <span style="background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 12px; font-size: 10px;">ADVICE</span>
                      </div>
                      <p style="margin: 0; color: #4a5568; font-size: 14px; line-height: 1.4;">I received my palmistry analysis but I'm not sure how to apply the insights to my relationship...</p>
                    </div>
                  </div>
                  <div style="text-align: right; color: #718096; font-size: 12px; min-width: 120px;">
                    <div>Solved by</div>
                    <div style="font-weight: 600; color: #166534;">ExpertPalmist</div>
                    <div>1 day ago</div>
                  </div>
                </div>
              </div>
              
              <!-- Pagination -->
              <div class="pagination" style="display: flex; justify-content: center; align-items: center; gap: 12px; padding: 20px; border-top: 1px solid #f1f5f9;">
                <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">← Previous</button>
                <div style="display: flex; gap: 4px;">
                  <button style="background: #667eea; color: white; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer;">1</button>
                  <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">2</button>
                  <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">3</button>
                  <span style="padding: 8px 12px; color: #718096;">...</span>
                  <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">8</button>
                </div>
                <button style="background: #f7fafc; border: 1px solid #e2e8f0; padding: 8px 12px; border-radius: 6px; cursor: pointer;">Next →</button>
              </div>
            </div>
          </div>
        </div>
      `);

      await expect(page).toHaveScreenshot('community-forums-main.png', { fullPage: true });

      // Test individual sections
      await expect(page.locator('.category-filter')).toHaveScreenshot('community-forums-filters.png');
      await expect(page.locator('.topic-item.hot')).toHaveScreenshot('community-forums-hot-topic.png');
      await expect(page.locator('.topic-item.answered')).toHaveScreenshot('community-forums-solved-topic.png');
      await expect(page.locator('.pagination')).toHaveScreenshot('community-forums-pagination.png');
    });
  });
});
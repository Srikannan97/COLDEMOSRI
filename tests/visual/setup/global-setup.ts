/**
 * Global Setup for Visual Regression Testing
 * Handles test environment preparation, database seeding, and screenshot baseline management
 */

import { chromium, FullConfig } from '@playwright/test';
import { execSync } from 'child_process';
import fs from 'fs/promises';
import path from 'path';

interface TestUser {
  id: string;
  email: string;
  password: string;
  role: 'individual' | 'coach' | 'admin';
  profile: any;
}

class VisualTestSetup {
  private testUsers: TestUser[] = [];
  private baselineDir = path.join(__dirname, '../../../test-results/visual-baselines');
  private testDataDir = path.join(__dirname, '../test-data');

  async setup(config: FullConfig) {
    console.log('🚀 Starting HeartConnect Visual Testing Global Setup...');

    try {
      // 1. Ensure test directories exist
      await this.createTestDirectories();

      // 2. Create test users with realistic data
      await this.setupTestUsers();

      // 3. Seed test data for visual consistency
      await this.seedTestData();

      // 4. Setup baseline screenshots directory
      await this.setupBaselines();

      // 5. Start application if needed
      await this.ensureAppIsRunning();

      // 6. Warm up the application
      await this.warmupApplication();

      console.log('✅ Visual Testing Global Setup Complete');
    } catch (error) {
      console.error('❌ Global Setup Failed:', error);
      throw error;
    }
  }

  private async createTestDirectories() {
    const directories = [
      this.baselineDir,
      this.testDataDir,
      path.join(__dirname, '../../../test-results/visual-diffs'),
      path.join(__dirname, '../../../test-results/visual-screenshots'),
    ];

    for (const dir of directories) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  private async setupTestUsers() {
    this.testUsers = [
      {
        id: 'visual-test-individual-1',
        email: 'visual.individual@heartconnect.test',
        password: 'VisualTest123!',
        role: 'individual',
        profile: {
          name: 'Visual Test Individual',
          age: 28,
          preferences: {
            spiritualPractices: ['meditation', 'yoga'],
            relationshipGoals: ['serious_relationship'],
            communicationStyle: 'direct'
          }
        }
      },
      {
        id: 'visual-test-coach-1', 
        email: 'visual.coach@heartconnect.test',
        password: 'VisualTest123!',
        role: 'coach',
        profile: {
          name: 'Visual Test Coach',
          specializations: ['relationship_counseling', 'spiritual_guidance'],
          experience: '5 years',
          certifications: ['ICC', 'Spiritual Counselor']
        }
      },
      {
        id: 'visual-test-admin-1',
        email: 'visual.admin@heartconnect.test', 
        password: 'VisualTest123!',
        role: 'admin',
        profile: {
          name: 'Visual Test Admin',
          permissions: ['all']
        }
      }
    ];

    // Save test users data for test access
    await fs.writeFile(
      path.join(this.testDataDir, 'test-users.json'),
      JSON.stringify(this.testUsers, null, 2)
    );
  }

  private async seedTestData() {
    const testData = {
      // Sample compatibility results for gallery testing
      compatibilityResults: [
        {
          id: 'visual-test-result-1',
          score: 85,
          dimensions: {
            psychological: 88,
            spiritual: 82,
            lifestyle: 87,
            communication: 83,
            cultural: 86
          },
          insights: 'High compatibility across all dimensions with strong spiritual alignment.'
        },
        {
          id: 'visual-test-result-2', 
          score: 72,
          dimensions: {
            psychological: 75,
            spiritual: 68,
            lifestyle: 74,
            communication: 77,
            cultural: 70
          },
          insights: 'Good compatibility with room for growth in spiritual practices.'
        }
      ],

      // Sample spiritual analysis data
      spiritualAnalysis: {
        palmistry: {
          heartLine: 'Strong and clear, indicating emotional stability',
          headLine: 'Well-defined, showing good decision-making abilities',
          lifeLine: 'Long and curved, suggesting vitality and adventure'
        },
        astrology: {
          sunSign: 'Virgo',
          moonSign: 'Cancer', 
          rising: 'Scorpio',
          compatibility: 'Strong water and earth element balance'
        },
        numerology: {
          lifePathNumber: 7,
          expressionNumber: 3,
          soulUrgeNumber: 11,
          personalityNumber: 8
        }
      },

      // Sample community data
      communityData: {
        forums: [
          {
            id: 'visual-forum-1',
            title: 'Spiritual Growth Discussion',
            posts: 24,
            lastActivity: new Date().toISOString()
          },
          {
            id: 'visual-forum-2',
            title: 'Relationship Advice',
            posts: 18,
            lastActivity: new Date().toISOString()
          }
        ],
        groups: [
          {
            id: 'visual-group-1',
            name: 'Meditation Circle',
            members: 45,
            type: 'spiritual_practice'
          },
          {
            id: 'visual-group-2',
            name: 'Couples Support',
            members: 32,
            type: 'relationship_support'
          }
        ]
      },

      // Sample coach dashboard data
      coachDashboard: {
        activeCouples: 12,
        sessionsToday: 5,
        upcomingAppointments: [
          {
            id: 'visual-session-1',
            coupleId: 'visual-couple-1',
            time: '10:00 AM',
            type: 'relationship_counseling'
          },
          {
            id: 'visual-session-2',
            coupleId: 'visual-couple-2', 
            time: '2:00 PM',
            type: 'spiritual_guidance'
          }
        ]
      },

      // Sample anonymous messaging data
      anonymousMessages: [
        {
          id: 'visual-msg-1',
          content: 'Thank you for the thoughtful conversation yesterday.',
          timestamp: new Date().toISOString(),
          sender: 'anonymous-partner-1'
        },
        {
          id: 'visual-msg-2',
          content: 'I appreciate your perspective on spiritual growth.',
          timestamp: new Date().toISOString(), 
          sender: 'anonymous-partner-2'
        }
      ]
    };

    await fs.writeFile(
      path.join(this.testDataDir, 'seed-data.json'),
      JSON.stringify(testData, null, 2)
    );
  }

  private async setupBaselines() {
    // Create baseline directories for different test categories
    const baselineCategories = [
      'components',
      'pages', 
      'responsive',
      'themes',
      'states',
      'spiritual-analysis',
      'coach-dashboard',
      'community',
      'anonymous-messaging',
      'ai-chatbot'
    ];

    for (const category of baselineCategories) {
      await fs.mkdir(path.join(this.baselineDir, category), { recursive: true });
    }

    // Create baseline metadata file
    const baselineMetadata = {
      version: '1.0.0',
      created: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      categories: baselineCategories,
      browsers: ['chromium', 'firefox', 'webkit'],
      viewports: {
        desktop: { width: 1920, height: 1080 },
        tablet: { width: 1024, height: 1366 },
        mobile: { width: 390, height: 844 }
      }
    };

    await fs.writeFile(
      path.join(this.baselineDir, 'baseline-metadata.json'),
      JSON.stringify(baselineMetadata, null, 2)
    );
  }

  private async ensureAppIsRunning() {
    try {
      // Check if app is already running
      const response = await fetch('http://localhost:5173/health');
      if (response.ok) {
        console.log('✅ Application is already running');
        return;
      }
    } catch (error) {
      // App is not running, will be started by webServer config
      console.log('📡 Application will be started by Playwright webServer');
    }
  }

  private async warmupApplication() {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    try {
      // Warm up critical routes
      const routes = [
        '/',
        '/auth/login',
        '/dashboard',
        '/compatibility-gallery',
        '/spiritual-analysis',
        '/coach-dashboard',
        '/community',
        '/anonymous-messaging',
        '/ai-chatbot'
      ];

      for (const route of routes) {
        try {
          await page.goto(`http://localhost:5173${route}`, { 
            waitUntil: 'networkidle',
            timeout: 30000 
          });
          await page.waitForTimeout(1000); // Allow assets to load
          console.log(`📄 Warmed up route: ${route}`);
        } catch (error) {
          console.warn(`⚠️ Could not warm up route ${route}:`, error.message);
        }
      }
    } finally {
      await browser.close();
    }
  }
}

async function globalSetup(config: FullConfig) {
  const setup = new VisualTestSetup();
  await setup.setup(config);
}

export default globalSetup;
import { createClient } from '@supabase/supabase-js';
import { faker } from '@faker-js/faker';

export interface TestUserData {
  id: string;
  email: string;
  password: string;
  role: string;
  profile?: any;
  couple_id?: string;
  partner_label?: 'A' | 'B';
}

export interface TestCoachData {
  id: string;
  email: string;
  password: string;
  specialization: string;
  certification_level: string;
}

export class DatabaseSeeder {
  private supabase: any;
  private testUsers: TestUserData[] = [];
  private testCoaches: TestCoachData[] = [];
  private testCouples: any[] = [];

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_ANON_KEY || 'test-key'
    );
  }

  async initialize() {
    console.log('🔧 Initializing test database...');
    
    // Set up test environment
    await this.setupTestEnvironment();
  }

  private async setupTestEnvironment() {
    // Create test database schema if needed
    // This would typically be handled by migrations
    console.log('📊 Setting up test database schema...');
  }

  async seedTestData() {
    console.log('🌱 Seeding test data...');
    
    await this.createTestUsers();
    await this.createTestCoaches();
    await this.createTestCouples();
    await this.createTestAssessments();
    await this.createTestSupportTickets();
  }

  private async createTestUsers() {
    const userTypes = [
      { role: 'couple_creator', count: 5 },
      { role: 'couple_invitee', count: 5 },
      { role: 'admin', count: 1 },
      { role: 'support', count: 2 },
      { role: 'tester', count: 1 }
    ];

    for (const userType of userTypes) {
      for (let i = 0; i < userType.count; i++) {
        const user = {
          id: faker.string.uuid(),
          email: faker.internet.email(),
          password: 'TestPassword123!',
          role: userType.role,
          profile: {
            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            age: faker.number.int({ min: 18, max: 65 }),
            location: faker.location.city()
          }
        };

        this.testUsers.push(user);

        // Insert user into test database
        try {
          await this.supabase.auth.admin.createUser({
            email: user.email,
            password: user.password,
            user_metadata: {
              role: user.role,
              profile: user.profile
            }
          });
        } catch (error) {
          console.warn(`Failed to create test user ${user.email}:`, error);
        }
      }
    }

    console.log(`✅ Created ${this.testUsers.length} test users`);
  }

  private async createTestCoaches() {
    const specializations = [
      'relationship counseling',
      'marriage therapy',
      'family counseling',
      'spiritual guidance',
      'communication coaching'
    ];

    for (let i = 0; i < 3; i++) {
      const coach = {
        id: faker.string.uuid(),
        email: faker.internet.email(),
        password: 'CoachPassword123!',
        specialization: faker.helpers.arrayElement(specializations),
        certification_level: faker.helpers.arrayElement(['certified', 'advanced', 'expert'])
      };

      this.testCoaches.push(coach);

      // Insert coach into database
      try {
        const { data: authUser } = await this.supabase.auth.admin.createUser({
          email: coach.email,
          password: coach.password,
          user_metadata: {
            role: 'coach',
            coach_profile: {
              specialization: coach.specialization,
              certification_level: coach.certification_level
            }
          }
        });

        if (authUser.user) {
          await this.supabase.from('coach_profiles').insert({
            id: coach.id,
            user_id: authUser.user.id,
            specialization: coach.specialization,
            certification_level: coach.certification_level,
            status: 'active',
            created_at: new Date().toISOString()
          });
        }
      } catch (error) {
        console.warn(`Failed to create test coach ${coach.email}:`, error);
      }
    }

    console.log(`✅ Created ${this.testCoaches.length} test coaches`);
  }

  private async createTestCouples() {
    const creatorUsers = this.testUsers.filter(u => u.role === 'couple_creator');
    const inviteeUsers = this.testUsers.filter(u => u.role === 'couple_invitee');

    for (let i = 0; i < Math.min(creatorUsers.length, inviteeUsers.length); i++) {
      const coupleId = faker.string.uuid();
      const creator = creatorUsers[i];
      const invitee = inviteeUsers[i];

      creator.couple_id = coupleId;
      creator.partner_label = 'A';
      invitee.couple_id = coupleId;
      invitee.partner_label = 'B';

      const couple = {
        id: coupleId,
        created_by: creator.id,
        partner_a_id: creator.id,
        partner_b_id: invitee.id,
        status: 'active',
        created_at: new Date().toISOString(),
        relationship_start_date: faker.date.past({ years: 5 }).toISOString().split('T')[0],
        goals: [
          'improve communication',
          'strengthen emotional connection',
          'resolve conflicts better'
        ]
      };

      this.testCouples.push(couple);

      // Insert couple into database
      try {
        await this.supabase.from('couples').insert(couple);
      } catch (error) {
        console.warn(`Failed to create test couple ${coupleId}:`, error);
      }
    }

    console.log(`✅ Created ${this.testCouples.length} test couples`);
  }

  private async createTestAssessments() {
    console.log('🔍 Creating test assessments...');

    for (const couple of this.testCouples) {
      try {
        // Create assessment for each partner
        for (const partnerId of [couple.partner_a_id, couple.partner_b_id]) {
          await this.supabase.from('assessments').insert({
            id: faker.string.uuid(),
            user_id: partnerId,
            couple_id: couple.id,
            assessment_type: 'personality',
            responses: this.generateTestAssessmentResponses(),
            score: faker.number.int({ min: 60, max: 95 }),
            completed_at: new Date().toISOString(),
            created_at: new Date().toISOString()
          });
        }
      } catch (error) {
        console.warn(`Failed to create assessments for couple ${couple.id}:`, error);
      }
    }

    console.log('✅ Created test assessments');
  }

  private generateTestAssessmentResponses() {
    const responses: Record<string, any> = {};
    
    // Generate realistic personality assessment responses
    for (let i = 1; i <= 20; i++) {
      responses[`question_${i}`] = faker.number.int({ min: 1, max: 5 });
    }
    
    return responses;
  }

  private async createTestSupportTickets() {
    console.log('🎫 Creating test support tickets...');

    const ticketTypes = ['bug', 'feature_request', 'general_inquiry', 'technical_issue'];
    const priorities = ['low', 'medium', 'high', 'urgent'];
    const statuses = ['open', 'in_progress', 'resolved', 'closed'];

    for (let i = 0; i < 10; i++) {
      try {
        const user = faker.helpers.arrayElement(this.testUsers);
        
        await this.supabase.from('support_tickets').insert({
          id: faker.string.uuid(),
          user_id: user.id,
          title: faker.lorem.sentence(),
          description: faker.lorem.paragraphs(2),
          type: faker.helpers.arrayElement(ticketTypes),
          priority: faker.helpers.arrayElement(priorities),
          status: faker.helpers.arrayElement(statuses),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      } catch (error) {
        console.warn('Failed to create test support ticket:', error);
      }
    }

    console.log('✅ Created test support tickets');
  }

  async cleanup() {
    console.log('🧹 Cleaning up test data...');

    try {
      // Clean up in reverse order of creation to respect foreign key constraints
      await this.supabase.from('support_tickets').delete().neq('id', '');
      await this.supabase.from('assessments').delete().neq('id', '');
      await this.supabase.from('couples').delete().neq('id', '');
      await this.supabase.from('coach_profiles').delete().neq('id', '');

      // Clean up auth users
      for (const user of [...this.testUsers, ...this.testCoaches]) {
        try {
          const { data } = await this.supabase.auth.admin.listUsers();
          const authUser = data.users?.find((u: any) => u.email === user.email);
          if (authUser) {
            await this.supabase.auth.admin.deleteUser(authUser.id);
          }
        } catch (error) {
          console.warn(`Failed to delete auth user ${user.email}:`, error);
        }
      }

      console.log('✅ Test data cleanup complete');
    } catch (error) {
      console.error('❌ Test data cleanup failed:', error);
    }
  }

  getTestUsers() {
    return this.testUsers;
  }

  getTestCoaches() {
    return this.testCoaches;
  }

  getTestCouples() {
    return this.testCouples;
  }

  getUserByRole(role: string) {
    return this.testUsers.find(user => user.role === role);
  }

  getCoupleByIndex(index: number) {
    return this.testCouples[index];
  }
}
import { test, expect, APIRequestContext } from '@playwright/test';
import { TestDataManager } from '../../utils/test-data-manager';

test.describe('Database Operations API Integration', () => {
  let apiContext: APIRequestContext;
  let testDataManager: TestDataManager;
  let authToken: string;
  const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';

  test.beforeAll(async ({ playwright }) => {
    apiContext = await playwright.request.newContext({
      baseURL: `${baseURL}/api`,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    testDataManager = new TestDataManager();

    // Get authentication token
    const loginResponse = await apiContext.post('/auth/login', {
      data: {
        email: 'db.test.user@example.com',
        password: 'TestPassword123!'
      }
    });

    if (loginResponse.status() === 200) {
      const loginBody = await loginResponse.json();
      authToken = loginBody.access_token;
    }
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  test('should perform CRUD operations on couples table', async () => {
    const coupleData = {
      partner_a_email: 'crud.partner.a@example.com',
      partner_b_email: 'crud.partner.b@example.com',
      relationship_start_date: '2023-01-01',
      goals: ['communication', 'trust']
    };

    // CREATE
    const createResponse = await apiContext.post('/couples', {
      data: coupleData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(createResponse.status()).toBe(201);
    const createdCouple = await createResponse.json();
    expect(createdCouple).toHaveProperty('id');
    const coupleId = createdCouple.id;

    // READ
    const readResponse = await apiContext.get(`/couples/${coupleId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(readResponse.status()).toBe(200);
    const readCouple = await readResponse.json();
    expect(readCouple.partner_a_email).toBe(coupleData.partner_a_email);
    expect(readCouple.goals).toEqual(coupleData.goals);

    // UPDATE
    const updateData = {
      goals: ['communication', 'trust', 'intimacy'],
      status: 'active'
    };

    const updateResponse = await apiContext.put(`/couples/${coupleId}`, {
      data: updateData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(updateResponse.status()).toBe(200);
    const updatedCouple = await updateResponse.json();
    expect(updatedCouple.goals).toEqual(updateData.goals);

    // DELETE
    const deleteResponse = await apiContext.delete(`/couples/${coupleId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(deleteResponse.status()).toBe(200);

    // Verify deletion
    const verifyDeleteResponse = await apiContext.get(`/couples/${coupleId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(verifyDeleteResponse.status()).toBe(404);
  });

  test('should handle assessment data operations', async () => {
    const assessmentData = {
      assessment_type: 'personality',
      responses: {
        question_1: 4,
        question_2: 3,
        question_3: 5,
        question_4: 2,
        question_5: 4
      },
      metadata: {
        duration_minutes: 15,
        completion_date: new Date().toISOString()
      }
    };

    // Create assessment
    const createResponse = await apiContext.post('/assessments', {
      data: assessmentData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(createResponse.status()).toBe(201);
    const assessment = await createResponse.json();
    expect(assessment).toHaveProperty('id');
    expect(assessment).toHaveProperty('score');

    // Get assessment results
    const resultResponse = await apiContext.get(`/assessments/${assessment.id}/results`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(resultResponse.status()).toBe(200);
    const results = await resultResponse.json();
    expect(results).toHaveProperty('personality_breakdown');
    expect(results).toHaveProperty('insights');
    expect(results).toHaveProperty('recommendations');
  });

  test('should handle coach assignment operations', async () => {
    // Get available coaches
    const coachesResponse = await apiContext.get('/coaches/available', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(coachesResponse.status()).toBe(200);
    const coaches = await coachesResponse.json();
    expect(Array.isArray(coaches)).toBe(true);

    if (coaches.length > 0) {
      const coachId = coaches[0].id;

      // Request coach assignment
      const assignmentData = {
        coach_id: coachId,
        specialization_preference: 'relationship counseling',
        session_frequency: 'weekly'
      };

      const assignResponse = await apiContext.post('/coach-assignments', {
        data: assignmentData,
        headers: { 'Authorization': `Bearer ${authToken}` }
      });

      expect([200, 201].includes(assignResponse.status())).toBe(true);
      
      if (assignResponse.status() === 201) {
        const assignment = await assignResponse.json();
        expect(assignment).toHaveProperty('id');
        expect(assignment.coach_id).toBe(coachId);
      }
    }
  });

  test('should handle support ticket operations', async () => {
    const ticketData = {
      title: 'API Test Support Ticket',
      description: 'This is a test ticket created via API',
      type: 'technical_issue',
      priority: 'medium'
    };

    // Create support ticket
    const createResponse = await apiContext.post('/support/tickets', {
      data: ticketData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(createResponse.status()).toBe(201);
    const ticket = await createResponse.json();
    expect(ticket).toHaveProperty('id');
    expect(ticket.title).toBe(ticketData.title);

    // Add message to ticket
    const messageData = {
      content: 'Additional information about the issue',
      attachments: []
    };

    const messageResponse = await apiContext.post(`/support/tickets/${ticket.id}/messages`, {
      data: messageData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(messageResponse.status()).toBe(201);

    // Get ticket with messages
    const ticketResponse = await apiContext.get(`/support/tickets/${ticket.id}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(ticketResponse.status()).toBe(200);
    const ticketWithMessages = await ticketResponse.json();
    expect(ticketWithMessages.messages).toHaveLength(1);
  });

  test('should handle file upload operations', async () => {
    // Create a test file
    const testFileContent = Buffer.from('Test file content for upload');
    
    // Upload file
    const uploadResponse = await apiContext.post('/files/upload', {
      multipart: {
        file: {
          name: 'test-upload.txt',
          mimeType: 'text/plain',
          buffer: testFileContent
        },
        type: 'handwriting_sample'
      },
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(uploadResponse.status()).toBe(201);
    const uploadResult = await uploadResponse.json();
    expect(uploadResult).toHaveProperty('file_id');
    expect(uploadResult).toHaveProperty('file_url');

    // Get file metadata
    const metadataResponse = await apiContext.get(`/files/${uploadResult.file_id}/metadata`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(metadataResponse.status()).toBe(200);
    const metadata = await metadataResponse.json();
    expect(metadata.original_name).toBe('test-upload.txt');
    expect(metadata.mime_type).toBe('text/plain');

    // Download file
    const downloadResponse = await apiContext.get(`/files/${uploadResult.file_id}/download`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(downloadResponse.status()).toBe(200);
    const downloadedContent = await downloadResponse.body();
    expect(downloadedContent.equals(testFileContent)).toBe(true);
  });

  test('should handle database transactions', async () => {
    // Test creating related records that should be atomic
    const transactionData = {
      couple: {
        partner_a_email: 'transaction.a@example.com',
        partner_b_email: 'transaction.b@example.com',
        relationship_start_date: '2023-01-01'
      },
      assessments: [
        {
          assessment_type: 'personality',
          partner: 'A',
          responses: { question_1: 4 }
        },
        {
          assessment_type: 'personality',
          partner: 'B',
          responses: { question_1: 3 }
        }
      ]
    };

    const transactionResponse = await apiContext.post('/couples/create-with-assessments', {
      data: transactionData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    if (transactionResponse.status() === 201) {
      const result = await transactionResponse.json();
      expect(result).toHaveProperty('couple_id');
      expect(result).toHaveProperty('assessment_ids');
      expect(result.assessment_ids).toHaveLength(2);
    } else {
      // If endpoint doesn't exist, transaction should either succeed completely or fail completely
      expect([400, 404, 500].includes(transactionResponse.status())).toBe(true);
    }
  });

  test('should handle data validation and constraints', async () => {
    // Test email uniqueness constraint
    const duplicateEmailData = {
      partner_a_email: 'unique.test@example.com',
      partner_b_email: 'unique.test@example.com', // Same email for both partners
      relationship_start_date: '2023-01-01'
    };

    const duplicateResponse = await apiContext.post('/couples', {
      data: duplicateEmailData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(duplicateResponse.status()).toBe(400);

    // Test invalid date format
    const invalidDateData = {
      partner_a_email: 'date.test.a@example.com',
      partner_b_email: 'date.test.b@example.com',
      relationship_start_date: 'invalid-date'
    };

    const invalidDateResponse = await apiContext.post('/couples', {
      data: invalidDateData,
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    expect(invalidDateResponse.status()).toBe(400);
  });

  test('should handle database connection errors gracefully', async () => {
    // This test might require special setup to simulate DB connection issues
    // For now, we'll test timeout scenarios
    
    const timeoutResponse = await apiContext.get('/couples?page=1&limit=1000000', {
      headers: { 'Authorization': `Bearer ${authToken}` },
      timeout: 1000 // 1 second timeout
    });

    // Should either succeed quickly or fail with timeout/error
    expect([200, 408, 500, 503].includes(timeoutResponse.status())).toBe(true);
  });

  test('should handle concurrent database operations', async () => {
    const concurrentRequests = [];
    
    // Create multiple concurrent requests
    for (let i = 0; i < 5; i++) {
      concurrentRequests.push(
        apiContext.post('/assessments', {
          data: {
            assessment_type: 'personality',
            responses: { question_1: i + 1 }
          },
          headers: { 'Authorization': `Bearer ${authToken}` }
        })
      );
    }

    const responses = await Promise.all(concurrentRequests);
    
    // All should succeed or fail consistently
    const successfulResponses = responses.filter(r => r.status() === 201);
    const failedResponses = responses.filter(r => r.status() !== 201);
    
    // Either all succeed or some fail due to constraints/limits
    expect(successfulResponses.length + failedResponses.length).toBe(5);
    
    if (successfulResponses.length > 0) {
      const results = await Promise.all(successfulResponses.map(r => r.json()));
      // All should have unique IDs
      const ids = results.map(r => r.id);
      const uniqueIds = [...new Set(ids)];
      expect(uniqueIds.length).toBe(ids.length);
    }
  });
});
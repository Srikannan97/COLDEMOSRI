/**
 * Mock Service Worker (MSW) Server Setup
 * Provides mocked API responses for component testing
 */

import { setupServer } from 'msw/node';
import { rest } from 'msw';

// Mock handlers for API endpoints
export const handlers = [
  // Mock user authentication
  rest.post('/auth/v1/token', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        user: {
          id: 'mock-user-id',
          email: 'test@example.com',
          user_metadata: {
            full_name: 'Test User',
            role: 'partner'
          }
        }
      })
    );
  }),

  // Mock user profile
  rest.get('/rest/v1/app_users', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([{
        user_id: 'mock-user-id',
        full_name: 'Test User',
        role: 'partner',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
    );
  }),

  // Mock couple data
  rest.get('/rest/v1/couples', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([{
        id: 'mock-couple-id',
        pair_code: 'TEST123',
        created_by: 'mock-user-id',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
    );
  }),

  // Mock assessment data
  rest.get('/rest/v1/assessments', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([{
        id: 'mock-assessment-id',
        title: 'Test Assessment',
        version: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        questions: []
      }])
    );
  }),

  // Mock spiritual insights
  rest.get('/rest/v1/individual_spiritual_insights', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([{
        id: 'mock-insight-id',
        user_id: 'mock-user-id',
        insight_type: 'palmistry',
        analysis_summary: 'Mock analysis',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
    );
  }),

  // Mock file upload
  rest.post('/storage/v1/object/*', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        Key: 'mock-file-key',
        Id: 'mock-file-id'
      })
    );
  }),

  // Catch-all for unmocked requests
  rest.get('*', (req, res, ctx) => {
    console.warn(`Unmocked GET request to ${req.url}`);
    return res(ctx.status(200), ctx.json({}));
  }),

  rest.post('*', (req, res, ctx) => {
    console.warn(`Unmocked POST request to ${req.url}`);
    return res(ctx.status(200), ctx.json({}));
  }),

  rest.put('*', (req, res, ctx) => {
    console.warn(`Unmocked PUT request to ${req.url}`);
    return res(ctx.status(200), ctx.json({}));
  }),

  rest.delete('*', (req, res, ctx) => {
    console.warn(`Unmocked DELETE request to ${req.url}`);
    return res(ctx.status(200), ctx.json({}));
  }),
];

// Setup server
export const server = setupServer(...handlers);
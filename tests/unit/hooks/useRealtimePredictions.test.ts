/**
 * Unit tests for useRealtimePredictions hook
 * Tests real-time updates, WebSocket connections, and state management
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRealtimePredictions } from '../../../src/hooks/useRealtimePredictions';
import type { RealtimePredictionConfig } from '../../../src/types/predictions';

// Mock useAuth context
const mockUser = { id: 'test-user-123' };
const mockUseAuth = jest.fn(() => ({ user: mockUser }));

jest.mock('../../../src/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}));

// Mock Supabase client
const mockChannel = {
  on: jest.fn().mockReturnThis(),
  subscribe: jest.fn(),
  unsubscribe: jest.fn()
};

const mockSupabase = {
  channel: jest.fn(() => mockChannel),
  from: jest.fn(),
  functions: {
    invoke: jest.fn()
  }
};

jest.mock('../../../src/lib/supabase', () => ({
  supabase: mockSupabase
}));

// Mock performance.now for latency testing
Object.defineProperty(window, 'performance', {
  value: {
    now: jest.fn(() => Date.now())
  }
});

describe('useRealtimePredictions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({ user: mockUser });
    
    // Setup default database mocks
    const mockSelect = jest.fn().mockReturnValue({
      eq: jest.fn().mockReturnValue({
        order: jest.fn().mockResolvedValue({
          data: [],
          error: null
        })
      })
    });

    mockSupabase.from.mockReturnValue({
      select: mockSelect
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useRealtimePredictions());

      expect(result.current.state).toEqual({
        personalPredictions: [],
        relationshipPredictions: [],
        isConnected: false,
        lastUpdate: null,
        connectionStatus: 'disconnected',
        pendingUpdates: 0,
        latency: 0
      });
    });

    it('should provide hook methods', () => {
      const { result } = renderHook(() => useRealtimePredictions());

      expect(result.current.subscribe).toBeDefined();
      expect(result.current.unsubscribe).toBeDefined();
      expect(result.current.triggerUpdate).toBeDefined();
      expect(result.current.refreshPredictions).toBeDefined();
    });
  });

  describe('Subscription Management', () => {
    it('should subscribe to real-time updates', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      const config: RealtimePredictionConfig = {
        heartbeatInterval: 30000,
        enablePersonal: true,
        enableRelationship: true
      };

      act(() => {
        result.current.subscribe(config);
      });

      expect(mockSupabase.channel).toHaveBeenCalledWith('personal_predictions_realtime');
      expect(mockSupabase.channel).toHaveBeenCalledWith('relationship_predictions_realtime');
      expect(mockChannel.on).toHaveBeenCalledTimes(2);
      expect(mockChannel.subscribe).toHaveBeenCalledTimes(2);
    });

    it('should not subscribe without user', () => {
      mockUseAuth.mockReturnValue({ user: null });
      const { result } = renderHook(() => useRealtimePredictions());

      const config: RealtimePredictionConfig = {
        heartbeatInterval: 30000
      };

      act(() => {
        result.current.subscribe(config);
      });

      expect(mockSupabase.channel).not.toHaveBeenCalled();
    });

    it('should unsubscribe from channels', () => {
      const { result } = renderHook(() => useRealtimePredictions());

      // First subscribe
      act(() => {
        result.current.subscribe({});
      });

      // Then unsubscribe
      act(() => {
        result.current.unsubscribe();
      });

      expect(mockChannel.unsubscribe).toHaveBeenCalledTimes(2); // personal + relationship
      expect(result.current.state.connectionStatus).toBe('disconnected');
      expect(result.current.state.isConnected).toBe(false);
    });
  });

  describe('Real-time Updates', () => {
    it('should handle prediction updates', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      // Mock database response
      const mockPersonalData = [
        {
          id: '1',
          user_id: 'test-user-123',
          prediction_type: 'astrology',
          prediction_data: { insight: 'strong leadership qualities' },
          created_at: '2023-01-01T00:00:00Z'
        }
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: mockPersonalData,
              error: null
            })
          })
        })
      });

      // Subscribe first
      act(() => {
        result.current.subscribe({});
      });

      // Simulate real-time update
      const mockPayload = {
        table: 'personal_predictions',
        eventType: 'INSERT',
        new: {
          id: '2',
          user_id: 'test-user-123',
          prediction_type: 'numerology'
        }
      };

      // Get the update handler from the mock calls
      const updateHandler = mockChannel.on.mock.calls.find(
        call => call[1].table === 'personal_predictions'
      )?.[2];

      expect(updateHandler).toBeDefined();

      await act(async () => {
        updateHandler(mockPayload);
        // Wait for debounced update processing
        await new Promise(resolve => setTimeout(resolve, 150));
      });

      await waitFor(() => {
        expect(result.current.state.personalPredictions).toHaveLength(1);
        expect(result.current.state.lastUpdate).not.toBeNull();
      });
    });

    it('should batch multiple updates efficiently', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: [],
              error: null
            })
          })
        })
      });

      act(() => {
        result.current.subscribe({});
      });

      const updateHandler = mockChannel.on.mock.calls.find(
        call => call[1].table === 'personal_predictions'
      )?.[2];

      // Send multiple updates rapidly
      await act(async () => {
        updateHandler({ table: 'personal_predictions', eventType: 'INSERT', new: { id: '1' } });
        updateHandler({ table: 'personal_predictions', eventType: 'UPDATE', new: { id: '2' } });
        updateHandler({ table: 'personal_predictions', eventType: 'INSERT', new: { id: '3' } });
        
        await new Promise(resolve => setTimeout(resolve, 150));
      });

      // Should have batched the updates
      expect(mockSupabase.from).toHaveBeenCalledWith('personal_predictions');
    });

    it('should track latency correctly', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      const mockNow = jest.spyOn(performance, 'now');
      mockNow.mockReturnValueOnce(100).mockReturnValueOnce(150); // 50ms latency

      act(() => {
        result.current.subscribe({});
      });

      const updateHandler = mockChannel.on.mock.calls[0]?.[2];

      await act(async () => {
        updateHandler({ table: 'personal_predictions', eventType: 'INSERT' });
      });

      expect(result.current.state.latency).toBe(50);
    });
  });

  describe('Connection Status', () => {
    it('should update connection status on successful subscription', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      act(() => {
        result.current.subscribe({});
      });

      expect(result.current.state.connectionStatus).toBe('connecting');

      // Simulate successful subscription
      const subscribeCallback = mockChannel.subscribe.mock.calls[0]?.[0];

      act(() => {
        subscribeCallback('SUBSCRIBED');
      });

      expect(result.current.state.connectionStatus).toBe('connected');
      expect(result.current.state.isConnected).toBe(true);
    });

    it('should handle connection errors', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      act(() => {
        result.current.subscribe({});
      });

      const subscribeCallback = mockChannel.subscribe.mock.calls[0]?.[0];

      act(() => {
        subscribeCallback('CHANNEL_ERROR');
      });

      // Connection status should remain as connecting or change to error
      expect(result.current.state.connectionStatus).not.toBe('connected');
    });
  });

  describe('Manual Operations', () => {
    it('should trigger prediction updates', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      mockSupabase.functions.invoke.mockResolvedValue({
        data: { success: true },
        error: null
      });

      const updateData = { analysis_type: 'astrology' };

      await act(async () => {
        await result.current.triggerUpdate(updateData);
      });

      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('ml-predictions', {
        body: {
          action: 'predict',
          user_id: 'test-user-123',
          ...updateData
        }
      });

      expect(result.current.state.connectionStatus).toBe('connected');
    });

    it('should handle trigger update errors', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      mockSupabase.functions.invoke.mockResolvedValue({
        data: null,
        error: new Error('Function error')
      });

      await act(async () => {
        await result.current.triggerUpdate({});
      });

      expect(result.current.state.connectionStatus).toBe('error');
    });

    it('should refresh all predictions', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      const mockPersonalData = [{ id: '1', prediction_type: 'astrology' }];
      const mockRelationshipData = [{ id: '2', couple_id: 'couple-123' }];

      // Mock personal predictions query
      const personalQuery = {
        eq: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockPersonalData,
            error: null
          })
        })
      };

      // Mock relationship predictions query
      const relationshipQuery = {
        eq: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockRelationshipData,
            error: null
          })
        })
      };

      mockSupabase.from
        .mockReturnValueOnce({ select: jest.fn().mockReturnValue(personalQuery) })
        .mockReturnValueOnce({ 
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue(relationshipQuery)
          })
        });

      await act(async () => {
        await result.current.refreshPredictions();
      });

      expect(result.current.state.personalPredictions).toEqual(mockPersonalData);
      expect(result.current.state.relationshipPredictions).toEqual(mockRelationshipData);
      expect(result.current.state.connectionStatus).toBe('connected');
      expect(result.current.state.pendingUpdates).toBe(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty user ID', () => {
      mockUseAuth.mockReturnValue({ user: null });
      const { result } = renderHook(() => useRealtimePredictions());

      act(() => {
        result.current.subscribe({});
      });

      expect(mockSupabase.channel).not.toHaveBeenCalled();
    });

    it('should handle database errors gracefully', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: null,
              error: new Error('Database error')
            })
          })
        })
      });

      await act(async () => {
        await result.current.refreshPredictions();
      });

      expect(result.current.state.connectionStatus).toBe('error');
    });

    it('should cleanup subscriptions on unmount', () => {
      const { result, unmount } = renderHook(() => useRealtimePredictions());

      act(() => {
        result.current.subscribe({});
      });

      unmount();

      expect(mockChannel.unsubscribe).toHaveBeenCalled();
    });
  });

  describe('Performance Optimization', () => {
    it('should debounce rapid updates', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: [],
              error: null
            })
          })
        })
      });

      act(() => {
        result.current.subscribe({});
      });

      const updateHandler = mockChannel.on.mock.calls[0]?.[2];

      await act(async () => {
        // Send multiple rapid updates
        for (let i = 0; i < 5; i++) {
          updateHandler({ table: 'personal_predictions', eventType: 'INSERT' });
        }
        
        // Wait for debounce
        await new Promise(resolve => setTimeout(resolve, 150));
      });

      // Should have batched the database calls
      expect(mockSupabase.from).toHaveBeenCalledTimes(1);
    });

    it('should prevent concurrent processing', async () => {
      const { result } = renderHook(() => useRealtimePredictions());

      let resolveFirst: (value: any) => void;
      const firstPromise = new Promise(resolve => {
        resolveFirst = resolve;
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue(firstPromise)
          })
        })
      });

      act(() => {
        result.current.subscribe({});
      });

      const updateHandler = mockChannel.on.mock.calls[0]?.[2];

      // Start first update (won't resolve immediately)
      updateHandler({ table: 'personal_predictions', eventType: 'INSERT' });
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150));
      });

      // Start second update while first is processing
      updateHandler({ table: 'personal_predictions', eventType: 'UPDATE' });

      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 150));
      });

      // Should only have one database call since first is still processing
      expect(mockSupabase.from).toHaveBeenCalledTimes(1);

      // Resolve first promise
      resolveFirst({ data: [], error: null });
    });
  });
});
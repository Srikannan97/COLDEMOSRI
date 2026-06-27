import { 
  RealtimeSubscriptionManager,
  DashboardSubscription,
  ChannelManager,
  ConnectionHealthMonitor,
  MessageQueue,
  ReconnectionManager
} from '../../src/lib/realtime/SubscriptionManager';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';

// Mock Supabase realtime
jest.mock('../../src/lib/supabase', () => ({
  supabase: createMockSupabaseClient(),
}));

describe('Realtime Subscription Manager', () => {
  let subscriptionManager: RealtimeSubscriptionManager;
  let mockSupabase: any;
  let mockChannel: MockRealtimeChannel;

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockChannel = new MockRealtimeChannel();
    mockSupabase.channel.mockReturnValue(mockChannel);
    
    subscriptionManager = new RealtimeSubscriptionManager(mockSupabase);
    jest.clearAllMocks();
  });

  afterEach(() => {
    subscriptionManager.cleanup();
  });

  describe('RealtimeSubscriptionManager Core', () => {
    it('initializes with default configuration', () => {
      expect(subscriptionManager).toBeInstanceOf(RealtimeSubscriptionManager);
      expect(subscriptionManager.getConfig()).toEqual({
        maxRetries: 3,
        retryDelay: 1000,
        heartbeatInterval: 30000,
        connectionTimeout: 10000,
        messageQueueSize: 100,
      });
    });

    it('creates dashboard subscription for couple', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update', 'goal_progress', 'ai_insights'],
      });

      expect(subscription).toBeDefined();
      expect(subscription.channelName).toBe('couple_dashboard_couple-123');
      expect(mockSupabase.channel).toHaveBeenCalledWith('couple_dashboard_couple-123');
      expect(mockChannel.subscribe).toHaveBeenCalled();
    });

    it('creates coach dashboard subscription', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'coach',
        id: 'coach-456',
        events: ['client_update', 'performance_metrics', 'recommendations'],
      });

      expect(subscription.channelName).toBe('coach_dashboard_coach-456');
      expect(subscription.events).toEqual(['client_update', 'performance_metrics', 'recommendations']);
    });

    it('handles subscription creation errors', async () => {
      mockChannel.subscribe.mockRejectedValue(new Error('Connection failed'));

      await expect(
        subscriptionManager.subscribeToDashboard({
          type: 'couple',
          id: 'couple-123',
          events: ['analytics_update'],
        })
      ).rejects.toThrow('Failed to create subscription: Connection failed');
    });

    it('manages multiple subscriptions simultaneously', async () => {
      const sub1 = subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      const sub2 = subscriptionManager.subscribeToDashboard({
        type: 'coach',
        id: 'coach-456',
        events: ['client_update'],
      });

      const [subscription1, subscription2] = await Promise.all([sub1, sub2]);

      expect(subscription1.channelName).toBe('couple_dashboard_couple-123');
      expect(subscription2.channelName).toBe('coach_dashboard_coach-456');
      expect(subscriptionManager.getActiveSubscriptions()).toHaveLength(2);
    });

    it('unsubscribes and cleans up resources', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      await subscriptionManager.unsubscribe(subscription.id);

      expect(mockChannel.unsubscribe).toHaveBeenCalled();
      expect(subscriptionManager.getActiveSubscriptions()).toHaveLength(0);
    });
  });

  describe('DashboardSubscription', () => {
    let dashboardSub: DashboardSubscription;

    beforeEach(async () => {
      dashboardSub = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update', 'goal_progress'],
      });
    });

    it('receives and processes analytics updates', (done) => {
      const updateData = {
        communication_scores: [85, 88, 92],
        trust_levels: [82, 85, 88],
        timestamp: new Date().toISOString(),
      };

      dashboardSub.onMessage('analytics_update', (data) => {
        expect(data).toEqual(updateData);
        expect(data.communication_scores).toEqual([85, 88, 92]);
        done();
      });

      mockChannel.triggerUpdate('analytics_update', updateData);
    });

    it('handles goal progress updates', (done) => {
      const goalUpdate = {
        goal_id: 'goal-456',
        progress: 85,
        milestone_reached: true,
        updated_by: 'coach-123',
      };

      dashboardSub.onMessage('goal_progress', (data) => {
        expect(data.progress).toBe(85);
        expect(data.milestone_reached).toBe(true);
        done();
      });

      mockChannel.triggerUpdate('goal_progress', goalUpdate);
    });

    it('filters messages by subscribed events', () => {
      const messageHandler = jest.fn();
      dashboardSub.onMessage('unsubscribed_event', messageHandler);

      mockChannel.triggerUpdate('unsubscribed_event', { test: 'data' });

      expect(messageHandler).not.toHaveBeenCalled();
    });

    it('queues messages when handler is not ready', () => {
      const messageData = { test: 'queued message' };
      
      // Trigger update before handler is set
      mockChannel.triggerUpdate('analytics_update', messageData);

      const messageHandler = jest.fn();
      dashboardSub.onMessage('analytics_update', messageHandler);

      // Handler should receive queued message
      expect(messageHandler).toHaveBeenCalledWith(messageData);
    });

    it('maintains message order in queue', () => {
      const messages = [
        { sequence: 1, data: 'first' },
        { sequence: 2, data: 'second' },
        { sequence: 3, data: 'third' },
      ];

      messages.forEach(msg => {
        mockChannel.triggerUpdate('analytics_update', msg);
      });

      const receivedMessages: any[] = [];
      dashboardSub.onMessage('analytics_update', (data) => {
        receivedMessages.push(data);
      });

      expect(receivedMessages).toEqual(messages);
    });

    it('implements message deduplication', () => {
      const messageHandler = jest.fn();
      dashboardSub.onMessage('analytics_update', messageHandler);

      const duplicateMessage = { id: 'msg-123', data: 'test' };

      // Send same message twice
      mockChannel.triggerUpdate('analytics_update', duplicateMessage);
      mockChannel.triggerUpdate('analytics_update', duplicateMessage);

      expect(messageHandler).toHaveBeenCalledTimes(1);
    });
  });

  describe('ChannelManager', () => {
    let channelManager: ChannelManager;

    beforeEach(() => {
      channelManager = new ChannelManager(mockSupabase);
    });

    it('manages channel lifecycle', async () => {
      const channel = await channelManager.createChannel('test_channel');

      expect(channel.name).toBe('test_channel');
      expect(channelManager.getChannelCount()).toBe(1);

      await channelManager.destroyChannel('test_channel');
      expect(channelManager.getChannelCount()).toBe(0);
    });

    it('reuses existing channels', async () => {
      const channel1 = await channelManager.createChannel('shared_channel');
      const channel2 = await channelManager.createChannel('shared_channel');

      expect(channel1).toBe(channel2);
      expect(channelManager.getChannelCount()).toBe(1);
    });

    it('handles channel creation failures', async () => {
      mockSupabase.channel.mockImplementation(() => {
        throw new Error('Channel creation failed');
      });

      await expect(
        channelManager.createChannel('failing_channel')
      ).rejects.toThrow('Channel creation failed');
    });

    it('monitors channel health', () => {
      const healthStatus = channelManager.getChannelHealth('test_channel');

      expect(healthStatus).toEqual({
        connected: false,
        lastHeartbeat: null,
        messageCount: 0,
        errorCount: 0,
      });
    });

    it('implements channel pooling for performance', async () => {
      const channels = await Promise.all([
        channelManager.createChannel('channel_1'),
        channelManager.createChannel('channel_2'),
        channelManager.createChannel('channel_3'),
      ]);

      expect(channels).toHaveLength(3);
      expect(channelManager.getChannelPoolStats()).toEqual({
        active: 3,
        idle: 0,
        maxPool: 10,
      });
    });

    it('cleans up idle channels automatically', async () => {
      jest.useFakeTimers();

      const channel = await channelManager.createChannel('idle_channel');
      expect(channelManager.getChannelCount()).toBe(1);

      // Advance time beyond idle timeout
      jest.advanceTimersByTime(600000); // 10 minutes

      await channelManager.cleanupIdleChannels();
      expect(channelManager.getChannelCount()).toBe(0);

      jest.useRealTimers();
    });
  });

  describe('ConnectionHealthMonitor', () => {
    let healthMonitor: ConnectionHealthMonitor;

    beforeEach(() => {
      healthMonitor = new ConnectionHealthMonitor();
    });

    it('tracks connection status', () => {
      healthMonitor.updateConnectionStatus('couple-123', 'connected');
      
      const status = healthMonitor.getConnectionStatus('couple-123');
      expect(status.state).toBe('connected');
      expect(status.lastUpdate).toBeInstanceOf(Date);
    });

    it('monitors heartbeat intervals', () => {
      jest.useFakeTimers();
      
      healthMonitor.startHeartbeat('couple-123');
      
      jest.advanceTimersByTime(30000);
      
      const health = healthMonitor.getHealthMetrics('couple-123');
      expect(health.heartbeatCount).toBeGreaterThan(0);
      expect(health.avgResponseTime).toBeGreaterThan(0);

      jest.useRealTimers();
    });

    it('detects connection degradation', () => {
      // Simulate slow responses
      healthMonitor.recordResponseTime('couple-123', 5000); // 5 seconds
      healthMonitor.recordResponseTime('couple-123', 6000);
      healthMonitor.recordResponseTime('couple-123', 7000);

      const health = healthMonitor.getHealthMetrics('couple-123');
      expect(health.connectionQuality).toBe('degraded');
    });

    it('triggers alerts for connection issues', () => {
      const alertHandler = jest.fn();
      healthMonitor.onAlert(alertHandler);

      // Simulate connection failure
      healthMonitor.recordConnectionFailure('couple-123', 'timeout');

      expect(alertHandler).toHaveBeenCalledWith({
        type: 'connection_failure',
        subscriptionId: 'couple-123',
        error: 'timeout',
        timestamp: expect.any(Date),
      });
    });

    it('provides health dashboard data', () => {
      healthMonitor.updateConnectionStatus('couple-1', 'connected');
      healthMonitor.updateConnectionStatus('couple-2', 'disconnected');
      healthMonitor.updateConnectionStatus('coach-1', 'connected');

      const dashboard = healthMonitor.getHealthDashboard();
      
      expect(dashboard.totalConnections).toBe(3);
      expect(dashboard.activeConnections).toBe(2);
      expect(dashboard.failureRate).toBe(33.33);
    });
  });

  describe('MessageQueue', () => {
    let messageQueue: MessageQueue;

    beforeEach(() => {
      messageQueue = new MessageQueue({ maxSize: 5, retentionTime: 60000 });
    });

    it('enqueues and dequeues messages in order', () => {
      const messages = ['msg1', 'msg2', 'msg3'];
      
      messages.forEach(msg => messageQueue.enqueue(msg));
      
      const dequeuedMessages = [];
      while (!messageQueue.isEmpty()) {
        dequeuedMessages.push(messageQueue.dequeue());
      }
      
      expect(dequeuedMessages).toEqual(messages);
    });

    it('respects maximum queue size', () => {
      // Fill queue beyond capacity
      for (let i = 0; i < 10; i++) {
        messageQueue.enqueue(`message-${i}`);
      }
      
      expect(messageQueue.size()).toBe(5); // Max size
      expect(messageQueue.dequeue()).toBe('message-5'); // Oldest dropped
    });

    it('implements priority queuing', () => {
      const priorityQueue = new MessageQueue({ 
        maxSize: 10, 
        priorityEnabled: true 
      });
      
      priorityQueue.enqueue('low', 1);
      priorityQueue.enqueue('high', 10);
      priorityQueue.enqueue('medium', 5);
      
      expect(priorityQueue.dequeue()).toBe('high');
      expect(priorityQueue.dequeue()).toBe('medium');
      expect(priorityQueue.dequeue()).toBe('low');
    });

    it('expires old messages automatically', () => {
      jest.useFakeTimers();
      
      messageQueue.enqueue('old-message');
      
      // Advance time beyond retention period
      jest.advanceTimersByTime(65000); // 65 seconds
      
      messageQueue.cleanup();
      expect(messageQueue.isEmpty()).toBe(true);
      
      jest.useRealTimers();
    });

    it('provides queue statistics', () => {
      messageQueue.enqueue('msg1');
      messageQueue.enqueue('msg2');
      messageQueue.dequeue();
      
      const stats = messageQueue.getStats();
      expect(stats.currentSize).toBe(1);
      expect(stats.totalEnqueued).toBe(2);
      expect(stats.totalDequeued).toBe(1);
    });
  });

  describe('ReconnectionManager', () => {
    let reconnectionManager: ReconnectionManager;

    beforeEach(() => {
      reconnectionManager = new ReconnectionManager({
        maxRetries: 3,
        initialDelay: 1000,
        maxDelay: 30000,
        backoffMultiplier: 2,
      });
    });

    it('attempts reconnection with exponential backoff', async () => {
      jest.useFakeTimers();
      
      const mockReconnectFn = jest.fn()
        .mockRejectedValueOnce(new Error('Connection failed'))
        .mockRejectedValueOnce(new Error('Connection failed'))
        .mockResolvedValueOnce(true);

      const reconnectPromise = reconnectionManager.reconnect('couple-123', mockReconnectFn);
      
      // Fast-forward through retry attempts
      jest.advanceTimersByTime(1000);  // First retry after 1s
      jest.advanceTimersByTime(2000);  // Second retry after 2s
      jest.advanceTimersByTime(4000);  // Third retry after 4s
      
      await reconnectPromise;
      
      expect(mockReconnectFn).toHaveBeenCalledTimes(3);
      expect(reconnectionManager.getReconnectionStatus('couple-123')).toBe('connected');
      
      jest.useRealTimers();
    });

    it('gives up after max retries exceeded', async () => {
      jest.useFakeTimers();
      
      const mockReconnectFn = jest.fn().mockRejectedValue(new Error('Persistent failure'));
      
      const reconnectPromise = reconnectionManager.reconnect('couple-123', mockReconnectFn);
      
      jest.advanceTimersByTime(100000); // Advance through all retry attempts
      
      await expect(reconnectPromise).rejects.toThrow('Max reconnection attempts exceeded');
      expect(reconnectionManager.getReconnectionStatus('couple-123')).toBe('failed');
      
      jest.useRealTimers();
    });

    it('cancels ongoing reconnection attempts', async () => {
      const mockReconnectFn = jest.fn().mockImplementation(() => new Promise(() => {})); // Never resolves
      
      reconnectionManager.reconnect('couple-123', mockReconnectFn);
      reconnectionManager.cancelReconnection('couple-123');
      
      expect(reconnectionManager.getReconnectionStatus('couple-123')).toBe('cancelled');
    });

    it('tracks reconnection statistics', async () => {
      const mockReconnectFn = jest.fn().mockResolvedValue(true);
      
      await reconnectionManager.reconnect('couple-123', mockReconnectFn);
      
      const stats = reconnectionManager.getReconnectionStats('couple-123');
      expect(stats.attemptCount).toBe(1);
      expect(stats.successCount).toBe(1);
      expect(stats.lastSuccess).toBeInstanceOf(Date);
    });
  });

  describe('Integration Tests', () => {
    it('handles end-to-end subscription lifecycle', async () => {
      const messageHandler = jest.fn();
      
      // Create subscription
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });
      
      subscription.onMessage('analytics_update', messageHandler);
      
      // Simulate data update
      const updateData = { communication_score: 90 };
      mockChannel.triggerUpdate('analytics_update', updateData);
      
      expect(messageHandler).toHaveBeenCalledWith(updateData);
      
      // Clean up subscription
      await subscriptionManager.unsubscribe(subscription.id);
      
      // Verify no more messages received
      mockChannel.triggerUpdate('analytics_update', { score: 95 });
      expect(messageHandler).toHaveBeenCalledTimes(1);
    });

    it('recovers from temporary connection loss', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      const messageHandler = jest.fn();
      subscription.onMessage('analytics_update', messageHandler);

      // Simulate connection loss
      mockChannel.triggerConnectionLoss();

      // Verify reconnection attempt
      expect(subscriptionManager.getConnectionStatus('couple-123')).toBe('reconnecting');

      // Simulate successful reconnection
      mockChannel.triggerReconnection();

      // Verify subscription is active again
      mockChannel.triggerUpdate('analytics_update', { test: 'reconnected' });
      expect(messageHandler).toHaveBeenCalledWith({ test: 'reconnected' });
    });

    it('synchronizes data after reconnection', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      // Simulate reconnection with missed updates
      const missedUpdates = [
        { timestamp: '2024-05-20T10:00:00Z', data: 'update1' },
        { timestamp: '2024-05-20T10:05:00Z', data: 'update2' },
      ];

      mockChannel.triggerReconnectionWithSync(missedUpdates);

      const messageHandler = jest.fn();
      subscription.onMessage('analytics_update', messageHandler);

      expect(messageHandler).toHaveBeenCalledTimes(2);
      expect(messageHandler).toHaveBeenCalledWith(missedUpdates[0]);
      expect(messageHandler).toHaveBeenCalledWith(missedUpdates[1]);
    });
  });

  describe('Performance Tests', () => {
    it('handles high message volume efficiently', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      const messageHandler = jest.fn();
      subscription.onMessage('analytics_update', messageHandler);

      const startTime = performance.now();
      
      // Send 1000 messages rapidly
      for (let i = 0; i < 1000; i++) {
        mockChannel.triggerUpdate('analytics_update', { sequence: i });
      }

      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(1000); // Under 1 second
      expect(messageHandler).toHaveBeenCalledTimes(1000);
    });

    it('maintains performance with multiple concurrent subscriptions', async () => {
      const subscriptions = await Promise.all(
        Array(50).fill(0).map((_, i) =>
          subscriptionManager.subscribeToDashboard({
            type: 'couple',
            id: `couple-${i}`,
            events: ['analytics_update'],
          })
        )
      );

      const handlers = subscriptions.map(() => jest.fn());
      
      subscriptions.forEach((sub, index) => {
        sub.onMessage('analytics_update', handlers[index]);
      });

      const startTime = performance.now();
      
      // Broadcast to all subscriptions
      subscriptions.forEach((_, index) => {
        mockChannel.triggerUpdate('analytics_update', { couple: index });
      });

      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500); // Under 0.5 seconds
      handlers.forEach(handler => {
        expect(handler).toHaveBeenCalledTimes(1);
      });
    });

    it('implements memory-efficient message storage', () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // Create subscription and process many messages
      const subscription = subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      for (let i = 0; i < 10000; i++) {
        mockChannel.triggerUpdate('analytics_update', { 
          data: `Large message data ${i}`.repeat(100)
        });
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;

      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // Less than 50MB
    });
  });

  describe('Error Handling and Resilience', () => {
    it('handles malformed messages gracefully', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      const messageHandler = jest.fn();
      const errorHandler = jest.fn();
      
      subscription.onMessage('analytics_update', messageHandler);
      subscription.onError(errorHandler);

      // Send malformed message
      mockChannel.triggerMalformedMessage('invalid_json_data');

      expect(errorHandler).toHaveBeenCalledWith({
        type: 'message_parse_error',
        error: expect.any(String),
      });
    });

    it('implements circuit breaker for failing connections', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      // Simulate repeated connection failures
      for (let i = 0; i < 5; i++) {
        mockChannel.triggerConnectionError(new Error('Connection timeout'));
      }

      const status = subscriptionManager.getConnectionStatus('couple-123');
      expect(status).toBe('circuit_open');
    });

    it('provides comprehensive error diagnostics', async () => {
      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      mockChannel.triggerConnectionError(new Error('Network unreachable'));

      const diagnostics = subscriptionManager.getDiagnostics(subscription.id);
      
      expect(diagnostics).toEqual({
        subscriptionId: subscription.id,
        channelName: 'couple_dashboard_couple-123',
        connectionState: 'error',
        lastError: 'Network unreachable',
        errorCount: 1,
        uptime: expect.any(Number),
        messageStats: expect.any(Object),
      });
    });

    it('gracefully degrades service during high load', async () => {
      // Simulate high CPU usage
      jest.spyOn(process, 'cpuUsage').mockReturnValue({ user: 900000, system: 100000 });

      const subscription = await subscriptionManager.subscribeToDashboard({
        type: 'couple',
        id: 'couple-123',
        events: ['analytics_update'],
      });

      // Should enable reduced functionality mode
      expect(subscriptionManager.isInDegradedMode()).toBe(true);
      
      // Message processing should be throttled
      const messageHandler = jest.fn();
      subscription.onMessage('analytics_update', messageHandler);

      // Send messages rapidly
      for (let i = 0; i < 100; i++) {
        mockChannel.triggerUpdate('analytics_update', { sequence: i });
      }

      // Not all messages should be processed immediately
      expect(messageHandler).toHaveBeenCalledTimes(lessThan(100));

      jest.restoreAllMocks();
    });
  });
});
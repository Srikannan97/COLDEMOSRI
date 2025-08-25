// =====================================================
// Real-time Progress Tracking Subscriptions
// Phase 4 Implementation
// =====================================================

import { supabase } from '../supabase';
import { RealtimeChannel } from '@supabase/supabase-js';
import {
  ProgressDomainTracking,
  RelationshipHealthScore,
  RelationshipMilestone,
  RelationshipRiskMonitoring
} from './types';

type ProgressEventType = 'domain_update' | 'health_score_update' | 'milestone_achieved' | 'risk_detected';

interface ProgressSubscriptionCallbacks {
  onDomainUpdate?: (data: ProgressDomainTracking) => void;
  onHealthScoreUpdate?: (data: RelationshipHealthScore) => void;
  onMilestoneAchieved?: (data: RelationshipMilestone) => void;
  onRiskDetected?: (data: RelationshipRiskMonitoring) => void;
  onError?: (error: Error) => void;
}

export class ProgressRealtimeManager {
  private channels: Map<string, RealtimeChannel> = new Map();
  private callbacks: Map<string, ProgressSubscriptionCallbacks> = new Map();

  /**
   * Subscribe to real-time progress updates for a couple
   */
  subscribeToProgressUpdates(
    coupleId: string,
    callbacks: ProgressSubscriptionCallbacks
  ): () => void {
    const channelName = `progress_${coupleId}`;
    
    // Remove existing subscription if any
    this.unsubscribe(coupleId);

    try {
      // Create new channel
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'progress_domain_tracking',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            if (callbacks.onDomainUpdate) {
              callbacks.onDomainUpdate(payload.new as ProgressDomainTracking);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'progress_domain_tracking',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            if (callbacks.onDomainUpdate) {
              callbacks.onDomainUpdate(payload.new as ProgressDomainTracking);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_health_scores',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            if (callbacks.onHealthScoreUpdate) {
              callbacks.onHealthScoreUpdate(payload.new as RelationshipHealthScore);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_milestones',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            if (callbacks.onMilestoneAchieved) {
              callbacks.onMilestoneAchieved(payload.new as RelationshipMilestone);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_risk_monitoring',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            if (callbacks.onRiskDetected) {
              callbacks.onRiskDetected(payload.new as RelationshipRiskMonitoring);
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(`Progress subscription active for couple ${coupleId}`);
          } else if (status === 'CHANNEL_ERROR') {
            console.error(`Progress subscription error for couple ${coupleId}`);
            if (callbacks.onError) {
              callbacks.onError(new Error('Subscription channel error'));
            }
          }
        });

      this.channels.set(coupleId, channel);
      this.callbacks.set(coupleId, callbacks);

      // Return unsubscribe function
      return () => this.unsubscribe(coupleId);
    } catch (error) {
      console.error('Error setting up progress subscription:', error);
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
      return () => {};
    }
  }

  /**
   * Subscribe to milestone celebrations
   */
  subscribeToMilestoneCelebrations(
    coupleId: string,
    onMilestone: (milestone: RelationshipMilestone) => void,
    onError?: (error: Error) => void
  ): () => void {
    const channelName = `milestones_${coupleId}`;
    
    try {
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_milestones',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            const milestone = payload.new as RelationshipMilestone;
            // Only trigger celebration for significant milestones
            if (['major', 'transformational'].includes(milestone.significance_level)) {
              onMilestone(milestone);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'relationship_milestones',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            const milestone = payload.new as RelationshipMilestone;
            // Check if milestone was just acknowledged by partner
            if (milestone.partner_a_acknowledged && milestone.partner_b_acknowledged) {
              onMilestone(milestone);
            }
          }
        )
        .subscribe();

      const key = `milestone_${coupleId}`;
      this.channels.set(key, channel);

      return () => {
        channel.unsubscribe();
        this.channels.delete(key);
      };
    } catch (error) {
      console.error('Error setting up milestone subscription:', error);
      if (onError) {
        onError(error as Error);
      }
      return () => {};
    }
  }

  /**
   * Subscribe to risk alerts
   */
  subscribeToRiskAlerts(
    coupleId: string,
    onRiskAlert: (risk: RelationshipRiskMonitoring) => void,
    onError?: (error: Error) => void
  ): () => void {
    const channelName = `risk_alerts_${coupleId}`;
    
    try {
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_risk_monitoring',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            const risk = payload.new as RelationshipRiskMonitoring;
            // Only alert for moderate or higher risk levels
            if (['moderate', 'high', 'critical'].includes(risk.risk_level)) {
              onRiskAlert(risk);
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'relationship_risk_monitoring',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            const risk = payload.new as RelationshipRiskMonitoring;
            // Alert if risk level has increased
            if (risk.risk_level === 'critical' && !risk.coach_notification_sent) {
              onRiskAlert(risk);
            }
          }
        )
        .subscribe();

      const key = `risk_${coupleId}`;
      this.channels.set(key, channel);

      return () => {
        channel.unsubscribe();
        this.channels.delete(key);
      };
    } catch (error) {
      console.error('Error setting up risk alert subscription:', error);
      if (onError) {
        onError(error as Error);
      }
      return () => {};
    }
  }

  /**
   * Subscribe to health score changes with threshold alerts
   */
  subscribeToHealthScoreChanges(
    coupleId: string,
    thresholds: {
      significantImprovement: number; // e.g., 10 points
      concerningDecline: number; // e.g., -5 points
    },
    callbacks: {
      onSignificantImprovement: (score: RelationshipHealthScore) => void;
      onConcerningDecline: (score: RelationshipHealthScore) => void;
      onRegularUpdate: (score: RelationshipHealthScore) => void;
    },
    onError?: (error: Error) => void
  ): () => void {
    const channelName = `health_score_${coupleId}`;
    let previousScore: number | null = null;
    
    try {
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'relationship_health_scores',
            filter: `couple_id=eq.${coupleId}`
          },
          (payload) => {
            const healthScore = payload.new as RelationshipHealthScore;
            const currentScore = healthScore.overall_health_score;
            
            if (previousScore !== null) {
              const change = currentScore - previousScore;
              
              if (change >= thresholds.significantImprovement) {
                callbacks.onSignificantImprovement(healthScore);
              } else if (change <= thresholds.concerningDecline) {
                callbacks.onConcerningDecline(healthScore);
              } else {
                callbacks.onRegularUpdate(healthScore);
              }
            } else {
              callbacks.onRegularUpdate(healthScore);
            }
            
            previousScore = currentScore;
          }
        )
        .subscribe();

      const key = `health_${coupleId}`;
      this.channels.set(key, channel);

      return () => {
        channel.unsubscribe();
        this.channels.delete(key);
      };
    } catch (error) {
      console.error('Error setting up health score subscription:', error);
      if (onError) {
        onError(error as Error);
      }
      return () => {};
    }
  }

  /**
   * Broadcast progress update to partners
   */
  async broadcastProgressUpdate(
    coupleId: string,
    eventType: ProgressEventType,
    data: any,
    fromUserId: string
  ): Promise<void> {
    try {
      const channelName = `progress_broadcast_${coupleId}`;
      const channel = supabase.channel(channelName);
      
      await channel.send({
        type: 'broadcast',
        event: eventType,
        payload: {
          data,
          fromUserId,
          timestamp: new Date().toISOString()
        }
      });
      
      // Clean up the broadcast channel
      setTimeout(() => {
        channel.unsubscribe();
      }, 1000);
    } catch (error) {
      console.error('Error broadcasting progress update:', error);
    }
  }

  /**
   * Subscribe to partner progress broadcasts
   */
  subscribeToPartnerProgressBroadcasts(
    coupleId: string,
    userId: string,
    onProgressBroadcast: (eventType: ProgressEventType, data: any, fromUserId: string) => void,
    onError?: (error: Error) => void
  ): () => void {
    const channelName = `progress_broadcast_${coupleId}`;
    
    try {
      const channel = supabase
        .channel(channelName)
        .on('broadcast', { event: '*' }, (payload) => {
          const { data, fromUserId: fromUser, timestamp } = payload.payload;
          
          // Don't receive our own broadcasts
          if (fromUser !== userId) {
            onProgressBroadcast(payload.event as ProgressEventType, data, fromUser);
          }
        })
        .subscribe();

      const key = `broadcast_${coupleId}`;
      this.channels.set(key, channel);

      return () => {
        channel.unsubscribe();
        this.channels.delete(key);
      };
    } catch (error) {
      console.error('Error setting up progress broadcast subscription:', error);
      if (onError) {
        onError(error as Error);
      }
      return () => {};
    }
  }

  /**
   * Unsubscribe from all progress updates for a couple
   */
  unsubscribe(coupleId: string): void {
    const channel = this.channels.get(coupleId);
    if (channel) {
      channel.unsubscribe();
      this.channels.delete(coupleId);
      this.callbacks.delete(coupleId);
    }
  }

  /**
   * Unsubscribe from all channels
   */
  unsubscribeAll(): void {
    for (const [key, channel] of this.channels) {
      channel.unsubscribe();
    }
    this.channels.clear();
    this.callbacks.clear();
  }

  /**
   * Get subscription status for a couple
   */
  getSubscriptionStatus(coupleId: string): 'active' | 'inactive' | 'error' {
    const channel = this.channels.get(coupleId);
    if (!channel) return 'inactive';
    
    // Note: Supabase doesn't expose channel state directly
    // This is a simplified implementation
    return 'active';
  }

  /**
   * Reconnect all subscriptions
   */
  async reconnectAll(): Promise<void> {
    const reconnectPromises: Promise<void>[] = [];
    
    for (const [coupleId, callbacks] of this.callbacks) {
      reconnectPromises.push(
        new Promise<void>((resolve) => {
          this.unsubscribe(coupleId);
          setTimeout(() => {
            this.subscribeToProgressUpdates(coupleId, callbacks);
            resolve();
          }, 1000);
        })
      );
    }
    
    await Promise.all(reconnectPromises);
  }
}

// Global instance for the application
export const progressRealtimeManager = new ProgressRealtimeManager();

// React hook for progress subscriptions
import { useEffect, useRef } from 'react';

export const useProgressSubscription = (
  coupleId: string,
  callbacks: ProgressSubscriptionCallbacks,
  enabled: boolean = true
) => {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled || !coupleId) return;

    // Set up subscription
    unsubscribeRef.current = progressRealtimeManager.subscribeToProgressUpdates(
      coupleId,
      callbacks
    );

    // Cleanup on unmount or dependency change
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [coupleId, enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);
};

// React hook for milestone celebrations
export const useMilestoneCelebrations = (
  coupleId: string,
  onMilestone: (milestone: RelationshipMilestone) => void,
  enabled: boolean = true
) => {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled || !coupleId) return;

    unsubscribeRef.current = progressRealtimeManager.subscribeToMilestoneCelebrations(
      coupleId,
      onMilestone
    );

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [coupleId, enabled]);

  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);
};
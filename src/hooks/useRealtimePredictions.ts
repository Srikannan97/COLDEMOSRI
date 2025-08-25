/**
 * Real-time prediction updates hook using Supabase WebSocket integration
 * Phase 3: Sprint 2 - Real-Time Intelligence
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import type { 
  PersonalPrediction, 
  RelationshipPrediction, 
  PredictionUpdate,
  RealtimePredictionConfig 
} from '../types/predictions'

interface RealtimePredictionState {
  personalPredictions: PersonalPrediction[]
  relationshipPredictions: RelationshipPrediction[]
  isConnected: boolean
  lastUpdate: Date | null
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error'
  pendingUpdates: number
  latency: number
}

interface RealtimePredictionHook {
  state: RealtimePredictionState
  subscribe: (config: RealtimePredictionConfig) => void
  unsubscribe: () => void
  triggerUpdate: (data: any) => Promise<void>
  refreshPredictions: () => Promise<void>
}

export const useRealtimePredictions = (): RealtimePredictionHook => {
  const { user } = useAuth()
  const [state, setState] = useState<RealtimePredictionState>({
    personalPredictions: [],
    relationshipPredictions: [],
    isConnected: false,
    lastUpdate: null,
    connectionStatus: 'disconnected',
    pendingUpdates: 0,
    latency: 0
  })

  const subscriptionRef = useRef<any>(null)
  const latencyTimerRef = useRef<number>(0)
  const updateQueueRef = useRef<PredictionUpdate[]>([])
  const processingRef = useRef<boolean>(false)

  /**
   * Process queued prediction updates with debouncing
   */
  const processUpdateQueue = useCallback(async () => {
    if (processingRef.current || updateQueueRef.current.length === 0) return

    processingRef.current = true
    const updates = [...updateQueueRef.current]
    updateQueueRef.current = []

    try {
      // Batch process updates for better performance
      const personalUpdates = updates.filter(u => u.type === 'personal')
      const relationshipUpdates = updates.filter(u => u.type === 'relationship')

      if (personalUpdates.length > 0) {
        const { data: personalData, error: personalError } = await supabase
          .from('personal_predictions')
          .select('*')
          .eq('user_id', user?.id)
          .order('created_at', { ascending: false })

        if (!personalError && personalData) {
          setState(prev => ({
            ...prev,
            personalPredictions: personalData,
            lastUpdate: new Date(),
            pendingUpdates: Math.max(0, prev.pendingUpdates - personalUpdates.length)
          }))
        }
      }

      if (relationshipUpdates.length > 0) {
        const { data: relationshipData, error: relationshipError } = await supabase
          .from('relationship_predictions')
          .select(`
            *,
            couples!inner (
              couple_members!inner (
                user_id
              )
            )
          `)
          .eq('couples.couple_members.user_id', user?.id)
          .order('created_at', { ascending: false })

        if (!relationshipError && relationshipData) {
          setState(prev => ({
            ...prev,
            relationshipPredictions: relationshipData,
            lastUpdate: new Date(),
            pendingUpdates: Math.max(0, prev.pendingUpdates - relationshipUpdates.length)
          }))
        }
      }

    } catch (error) {
      console.error('Error processing prediction updates:', error)
    } finally {
      processingRef.current = false
    }
  }, [user?.id])

  /**
   * Handle real-time prediction updates
   */
  const handlePredictionUpdate = useCallback((payload: any) => {
    const startTime = performance.now()
    
    const update: PredictionUpdate = {
      type: payload.table === 'personal_predictions' ? 'personal' : 'relationship',
      event: payload.eventType,
      data: payload.new || payload.old,
      timestamp: new Date()
    }

    // Add to update queue
    updateQueueRef.current.push(update)

    // Update connection metrics
    const latency = performance.now() - startTime
    setState(prev => ({
      ...prev,
      latency: Math.round(latency),
      pendingUpdates: prev.pendingUpdates + 1
    }))

    // Process updates with slight delay for batching
    setTimeout(processUpdateQueue, 100)
  }, [processUpdateQueue])

  /**
   * Subscribe to real-time updates
   */
  const subscribe = useCallback((config: RealtimePredictionConfig) => {
    if (!user?.id || subscriptionRef.current) return

    setState(prev => ({ ...prev, connectionStatus: 'connecting' }))

    // Create subscription for personal predictions
    const personalSubscription = supabase
      .channel('personal_predictions_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'personal_predictions',
          filter: `user_id=eq.${user.id}`
        },
        handlePredictionUpdate
      )

    // Create subscription for relationship predictions
    const relationshipSubscription = supabase
      .channel('relationship_predictions_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'relationship_predictions'
        },
        (payload) => {
          // Filter for user's relationships on client side
          if (payload.new?.couple_id || payload.old?.couple_id) {
            handlePredictionUpdate(payload)
          }
        }
      )

    // Subscribe to channels
    personalSubscription.subscribe((status: string) => {
      console.log('Personal predictions subscription status:', status)
      if (status === 'SUBSCRIBED') {
        setState(prev => ({
          ...prev,
          isConnected: true,
          connectionStatus: 'connected'
        }))
      }
    })

    relationshipSubscription.subscribe((status: string) => {
      console.log('Relationship predictions subscription status:', status)
    })

    subscriptionRef.current = {
      personal: personalSubscription,
      relationship: relationshipSubscription
    }

    // Set up heartbeat for connection monitoring
    const heartbeatInterval = setInterval(() => {
      if (subscriptionRef.current?.personal?.state === 'SUBSCRIBED') {
        latencyTimerRef.current = performance.now()
      } else {
        setState(prev => ({
          ...prev,
          connectionStatus: 'error',
          isConnected: false
        }))
      }
    }, config.heartbeatInterval || 30000)

    return () => clearInterval(heartbeatInterval)
  }, [user?.id, handlePredictionUpdate])

  /**
   * Unsubscribe from real-time updates
   */
  const unsubscribe = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.personal?.unsubscribe()
      subscriptionRef.current.relationship?.unsubscribe()
      subscriptionRef.current = null
    }

    setState(prev => ({
      ...prev,
      isConnected: false,
      connectionStatus: 'disconnected'
    }))
  }, [])

  /**
   * Trigger prediction update manually
   */
  const triggerUpdate = useCallback(async (data: any) => {
    if (!user?.id) return

    try {
      setState(prev => ({ ...prev, connectionStatus: 'connecting' }))

      // Call ML prediction service
      const { data: result, error } = await supabase.functions.invoke('ml-predictions', {
        body: {
          action: 'predict',
          user_id: user.id,
          ...data
        }
      })

      if (error) throw error

      setState(prev => ({
        ...prev,
        connectionStatus: 'connected',
        lastUpdate: new Date()
      }))

    } catch (error) {
      console.error('Error triggering prediction update:', error)
      setState(prev => ({ ...prev, connectionStatus: 'error' }))
    }
  }, [user?.id])

  /**
   * Refresh all predictions
   */
  const refreshPredictions = useCallback(async () => {
    if (!user?.id) return

    try {
      setState(prev => ({ ...prev, connectionStatus: 'connecting' }))

      // Fetch personal predictions
      const { data: personalData, error: personalError } = await supabase
        .from('personal_predictions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      // Fetch relationship predictions
      const { data: relationshipData, error: relationshipError } = await supabase
        .from('relationship_predictions')
        .select(`
          *,
          couples!inner (
            couple_members!inner (
              user_id
            )
          )
        `)
        .eq('couples.couple_members.user_id', user.id)
        .order('created_at', { ascending: false })

      if (!personalError && !relationshipError) {
        setState(prev => ({
          ...prev,
          personalPredictions: personalData || [],
          relationshipPredictions: relationshipData || [],
          lastUpdate: new Date(),
          connectionStatus: 'connected',
          pendingUpdates: 0
        }))
      }

    } catch (error) {
      console.error('Error refreshing predictions:', error)
      setState(prev => ({ ...prev, connectionStatus: 'error' }))
    }
  }, [user?.id])

  // Initialize predictions on mount
  useEffect(() => {
    if (user?.id) {
      refreshPredictions()
    }
  }, [user?.id, refreshPredictions])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unsubscribe()
    }
  }, [unsubscribe])

  return {
    state,
    subscribe,
    unsubscribe,
    triggerUpdate,
    refreshPredictions
  }
}
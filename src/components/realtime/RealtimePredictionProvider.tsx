/**
 * Real-time Prediction Provider for synchronized couple experiences
 * Phase 3: Sprint 2 - Real-Time Intelligence
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useRealtimePredictions } from '../../hooks/useRealtimePredictions'
import type { 
  PersonalPrediction, 
  RelationshipPrediction, 
  PredictionMetrics,
  SynchronizedUpdate,
  RealtimePredictionConfig 
} from '../../types/predictions'

interface RealtimePredictionContextType {
  // Prediction data
  personalPredictions: PersonalPrediction[]
  relationshipPredictions: RelationshipPrediction[]
  
  // Connection state
  isConnected: boolean
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error'
  lastUpdate: Date | null
  
  // Metrics
  metrics: PredictionMetrics
  latency: number
  pendingUpdates: number
  
  // Synchronization
  partnerConnected: boolean
  synchronizedUpdates: SynchronizedUpdate[]
  
  // Actions
  enableRealtime: (config?: RealtimePredictionConfig) => void
  disableRealtime: () => void
  triggerUpdate: (data: any) => Promise<void>
  markUpdateSeen: (updateId: string) => void
  syncWithPartner: () => Promise<void>
}

const RealtimePredictionContext = createContext<RealtimePredictionContextType | null>(null)

interface RealtimePredictionProviderProps {
  children: React.ReactNode
  config?: RealtimePredictionConfig
}

export const RealtimePredictionProvider: React.FC<RealtimePredictionProviderProps> = ({
  children,
  config = {}
}) => {
  const { user } = useAuth()
  const realtimeHook = useRealtimePredictions()
  
  const [partnerConnected, setPartnerConnected] = useState(false)
  const [synchronizedUpdates, setSynchronizedUpdates] = useState<SynchronizedUpdate[]>([])
  const isEnabledRef = useRef(false)
  const [metrics, setMetrics] = useState<PredictionMetrics>({
    totalPredictions: 0,
    accuracyScore: 0,
    lastUpdateTime: new Date(),
    averageLatency: 0,
    successfulUpdates: 0,
    failedUpdates: 0
  })
  const [seenUpdates, setSeenUpdates] = useState<Set<string>>(new Set())

  // Default configuration
  const defaultConfig: RealtimePredictionConfig = {
    enablePersonalUpdates: true,
    enableRelationshipUpdates: true,
    heartbeatInterval: 30000,
    batchUpdates: true,
    maxBatchSize: 10,
    autoReconnect: true,
    updateThreshold: 0.1,
    ...config
  }

  /**
   * Enable real-time updates
   */
  const enableRealtime = useCallback((customConfig?: RealtimePredictionConfig) => {
    if (isEnabledRef.current) return // Prevent duplicate subscriptions
    
    const finalConfig = { ...defaultConfig, ...customConfig }
    realtimeHook.subscribe(finalConfig)
    isEnabledRef.current = true
  }, []) // Remove dependencies to prevent infinite loops

  /**
   * Disable real-time updates
   */
  const disableRealtime = useCallback(() => {
    if (!isEnabledRef.current) return // Prevent redundant unsubscribes
    
    realtimeHook.unsubscribe()
    setPartnerConnected(false)
    isEnabledRef.current = false
  }, []) // Remove dependencies to prevent infinite loops

  /**
   * Trigger manual prediction update
   */
  const triggerUpdate = useCallback(async (data: any) => {
    try {
      await realtimeHook.triggerUpdate(data)
      setMetrics(prev => ({
        ...prev,
        successfulUpdates: prev.successfulUpdates + 1,
        lastUpdateTime: new Date()
      }))
    } catch (error) {
      console.error('Failed to trigger update:', error)
      setMetrics(prev => ({
        ...prev,
        failedUpdates: prev.failedUpdates + 1
      }))
    }
  }, [realtimeHook])

  /**
   * Mark update as seen by user
   */
  const markUpdateSeen = useCallback((updateId: string) => {
    setSeenUpdates(prev => new Set([...prev, updateId]))
  }, [])

  /**
   * Synchronize predictions with partner
   */
  const syncWithPartner = useCallback(async () => {
    if (!user?.id) return

    try {
      // Create synchronized update record
      const syncUpdate: SynchronizedUpdate = {
        partner1_data: realtimeHook.state.personalPredictions,
        partner2_data: [], // Will be populated by partner's data
        synchronized_at: new Date(),
        update_trigger: 'manual',
        success: true
      }

      setSynchronizedUpdates(prev => [...prev, syncUpdate])
      
      // Trigger partner notification
      await triggerUpdate({
        action: 'sync_request',
        partner_notification: true
      })

    } catch (error) {
      console.error('Failed to sync with partner:', error)
    }
  }, [user?.id, realtimeHook.state.personalPredictions, triggerUpdate])

  /**
   * Update metrics based on real-time state
   */
  useEffect(() => {
    const { personalPredictions = [], relationshipPredictions = [], latency = 0, lastUpdate } = realtimeHook.state || {}
    
    setMetrics(prev => {
      const newTotalPredictions = personalPredictions.length + relationshipPredictions.length
      const newLastUpdate = lastUpdate || prev.lastUpdateTime
      
      // Only update if values actually changed
      if (prev.totalPredictions === newTotalPredictions && 
          prev.averageLatency === latency &&
          prev.lastUpdateTime === newLastUpdate) {
        return prev
      }
      
      return {
        ...prev,
        totalPredictions: newTotalPredictions,
        averageLatency: latency,
        lastUpdateTime: newLastUpdate
      }
    })
  }, [
    realtimeHook.state?.personalPredictions?.length || 0,
    realtimeHook.state?.relationshipPredictions?.length || 0,
    realtimeHook.state?.latency || 0,
    realtimeHook.state?.lastUpdate
  ])

  /**
   * Monitor partner connection status
   */
  useEffect(() => {
    // Simulate partner connection monitoring
    // In real implementation, this would check partner's online status
    const hasRelationshipPredictions = (realtimeHook.state?.relationshipPredictions?.length || 0) > 0
    setPartnerConnected(hasRelationshipPredictions)
  }, [realtimeHook.state?.relationshipPredictions?.length])

  /**
   * Auto-enable realtime on mount if configured
   */
  useEffect(() => {
    if (user?.id && defaultConfig.enablePersonalUpdates) {
      enableRealtime()
    }

    return () => {
      disableRealtime()
    }
  }, [user?.id]) // Only depend on user.id to prevent infinite loops

  const contextValue: RealtimePredictionContextType = {
    // Prediction data
    personalPredictions: realtimeHook.state.personalPredictions,
    relationshipPredictions: realtimeHook.state.relationshipPredictions,
    
    // Connection state
    isConnected: realtimeHook.state.isConnected,
    connectionStatus: realtimeHook.state.connectionStatus,
    lastUpdate: realtimeHook.state.lastUpdate,
    
    // Metrics
    metrics,
    latency: realtimeHook.state.latency,
    pendingUpdates: realtimeHook.state.pendingUpdates,
    
    // Synchronization
    partnerConnected,
    synchronizedUpdates,
    
    // Actions
    enableRealtime,
    disableRealtime,
    triggerUpdate,
    markUpdateSeen,
    syncWithPartner
  }

  return (
    <RealtimePredictionContext.Provider value={contextValue}>
      {children}
    </RealtimePredictionContext.Provider>
  )
}

export const useRealtimePredictionContext = (): RealtimePredictionContextType => {
  const context = useContext(RealtimePredictionContext)
  if (!context) {
    throw new Error('useRealtimePredictionContext must be used within a RealtimePredictionProvider')
  }
  return context
}
/**
 * Real-time Prediction WebSocket Handler
 * Phase 3: Sprint 2 - Real-Time Intelligence
 * Enhanced Supabase Edge Function for WebSocket-based prediction updates
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface PredictionRequest {
  user_id: string
  action: 'subscribe' | 'unsubscribe' | 'trigger_update' | 'sync_partners'
  prediction_types?: string[]
  partner_sync?: boolean
  update_data?: any
}

interface NotificationTiming {
  user_id: string
  optimal_time: string
  timezone: string
  last_engagement: string
  success_rate: number
}

serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PUT, DELETE',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { action, user_id, prediction_types, partner_sync, update_data }: PredictionRequest = await req.json()

    if (!user_id) {
      throw new Error('User ID is required')
    }

    console.log(`Processing real-time prediction request: ${action} for user ${user_id}`)

    switch (action) {
      case 'subscribe':
        return await handleSubscription(supabase, user_id, prediction_types || [])
      
      case 'trigger_update':
        return await handleTriggerUpdate(supabase, user_id, update_data)
      
      case 'sync_partners':
        return await handlePartnerSync(supabase, user_id)
      
      default:
        throw new Error(`Unknown action: ${action}`)
    }

  } catch (error) {
    console.error('Error in realtime-predictions function:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

/**
 * Handle WebSocket subscription setup
 */
async function handleSubscription(supabase: any, user_id: string, prediction_types: string[]) {
  // Get user's prediction preferences
  const { data: preferences, error: prefError } = await supabase
    .from('prediction_preferences')
    .select('*')
    .eq('user_id', user_id)
    .single()

  if (prefError && prefError.code !== 'PGRST116') {
    throw new Error(`Failed to fetch preferences: ${prefError.message}`)
  }

  // Create or update subscription record
  const { error: subError } = await supabase
    .from('realtime_subscriptions')
    .upsert({
      user_id,
      prediction_types,
      subscribed_at: new Date().toISOString(),
      is_active: true,
      connection_id: crypto.randomUUID()
    })

  if (subError) {
    throw new Error(`Failed to create subscription: ${subError.message}`)
  }

  // Get user's couple information for partner sync
  const { data: coupleData, error: coupleError } = await supabase
    .from('couple_members')
    .select(`
      couple_id,
      couples (
        id,
        couple_members!inner (
          user_id
        )
      )
    `)
    .eq('user_id', user_id)
    .single()

  const partnerConnected = coupleData?.couples?.couple_members?.length > 1

  // Calculate optimal notification times
  const notificationTiming = await calculateOptimalTiming(supabase, user_id)

  return new Response(
    JSON.stringify({
      success: true,
      subscription_id: crypto.randomUUID(),
      partner_connected: partnerConnected,
      prediction_types,
      notification_timing: notificationTiming,
      realtime_config: {
        heartbeat_interval: 30000,
        reconnect_attempts: 3,
        batch_updates: true
      }
    }),
    { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    }
  )
}

/**
 * Handle manual prediction updates
 */
async function handleTriggerUpdate(supabase: any, user_id: string, update_data: any) {
  console.log(`Triggering prediction update for user ${user_id}`)

  // Call the ML prediction service
  const mlResponse = await fetch(`${Deno.env.get('ML_API_URL')}/predict/personal`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${Deno.env.get('ML_API_KEY')}`
    },
    body: JSON.stringify({
      user_id,
      ...update_data
    })
  })

  if (!mlResponse.ok) {
    throw new Error('ML API request failed')
  }

  const mlResults = await mlResponse.json()

  // Store prediction results
  const { error: insertError } = await supabase
    .from('personal_predictions')
    .insert({
      user_id,
      prediction_type: update_data.prediction_type || 'general',
      category: update_data.category || 'life_insights',
      prediction_data: mlResults.predictions,
      confidence_score: mlResults.confidence,
      cultural_context: update_data.cultural_context || 'universal',
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
    })

  if (insertError) {
    throw new Error(`Failed to store prediction: ${insertError.message}`)
  }

  // Broadcast to real-time subscribers
  const { error: broadcastError } = await supabase
    .channel(`predictions_${user_id}`)
    .send({
      type: 'broadcast',
      event: 'prediction_update',
      payload: {
        user_id,
        prediction_data: mlResults.predictions,
        confidence: mlResults.confidence,
        timestamp: new Date().toISOString()
      }
    })

  if (broadcastError) {
    console.warn('Failed to broadcast update:', broadcastError.message)
  }

  // Queue smart notification if confidence is high
  if (mlResults.confidence > 0.8) {
    await queueSmartNotification(supabase, user_id, mlResults)
  }

  return new Response(
    JSON.stringify({
      success: true,
      predictions: mlResults.predictions,
      confidence: mlResults.confidence,
      broadcast_sent: !broadcastError
    }),
    { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    }
  )
}

/**
 * Handle partner synchronization
 */
async function handlePartnerSync(supabase: any, user_id: string) {
  // Get couple information
  const { data: coupleData, error: coupleError } = await supabase
    .from('couple_members')
    .select(`
      couple_id,
      partner_label,
      couples!inner (
        id,
        couple_members!inner (
          user_id,
          partner_label
        )
      )
    `)
    .eq('user_id', user_id)
    .single()

  if (coupleError) {
    throw new Error(`Failed to get couple data: ${coupleError.message}`)
  }

  const partner = coupleData.couples.couple_members.find((member: any) => member.user_id !== user_id)

  if (!partner) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Partner not found'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }

  // Get both partners' latest predictions for synchronization
  const { data: userPredictions } = await supabase
    .from('personal_predictions')
    .select('*')
    .eq('user_id', user_id)
    .order('created_at', { ascending: false })
    .limit(5)

  const { data: partnerPredictions } = await supabase
    .from('personal_predictions')
    .select('*')
    .eq('user_id', partner.user_id)
    .order('created_at', { ascending: false })
    .limit(5)

  // Create synchronized update record
  const { error: syncError } = await supabase
    .from('synchronized_updates')
    .insert({
      couple_id: coupleData.couple_id,
      user1_id: user_id,
      user2_id: partner.user_id,
      sync_data: {
        user_predictions: userPredictions,
        partner_predictions: partnerPredictions,
        sync_trigger: 'manual'
      },
      synchronized_at: new Date().toISOString()
    })

  if (syncError) {
    throw new Error(`Failed to create sync record: ${syncError.message}`)
  }

  // Broadcast sync event to both partners
  await supabase
    .channel(`predictions_${partner.user_id}`)
    .send({
      type: 'broadcast',
      event: 'partner_sync',
      payload: {
        partner_id: user_id,
        sync_data: userPredictions,
        timestamp: new Date().toISOString()
      }
    })

  return new Response(
    JSON.stringify({
      success: true,
      partner_connected: true,
      synchronized_predictions: userPredictions?.length || 0,
      sync_timestamp: new Date().toISOString()
    }),
    { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    }
  )
}

/**
 * Calculate optimal notification timing based on user behavior
 */
async function calculateOptimalTiming(supabase: any, user_id: string): Promise<NotificationTiming> {
  // Get user's historical engagement data
  const { data: engagementData, error } = await supabase
    .from('user_engagement_history')
    .select('*')
    .eq('user_id', user_id)
    .order('timestamp', { ascending: false })
    .limit(30)

  if (error || !engagementData?.length) {
    // Default timing if no history available
    return {
      user_id,
      optimal_time: '09:00',
      timezone: 'UTC',
      last_engagement: new Date().toISOString(),
      success_rate: 0.5
    }
  }

  // Analyze engagement patterns
  const hourCounts: Record<number, number> = {}
  let totalEngagements = 0

  engagementData.forEach((entry: any) => {
    const hour = new Date(entry.timestamp).getHours()
    hourCounts[hour] = (hourCounts[hour] || 0) + 1
    totalEngagements++
  })

  // Find peak engagement hour
  const peakHour = Object.entries(hourCounts)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || '9'

  const successRate = totalEngagements > 0 ? 
    (engagementData.filter((e: any) => e.action_taken).length / totalEngagements) : 0.5

  return {
    user_id,
    optimal_time: `${peakHour.padStart(2, '0')}:00`,
    timezone: 'UTC', // Would be determined from user profile
    last_engagement: engagementData[0]?.timestamp || new Date().toISOString(),
    success_rate: successRate
  }
}

/**
 * Queue smart notification based on prediction confidence
 */
async function queueSmartNotification(supabase: any, user_id: string, predictionResults: any) {
  const notificationTiming = await calculateOptimalTiming(supabase, user_id)
  
  // Calculate when to send notification (at optimal time)
  const now = new Date()
  const optimalHour = parseInt(notificationTiming.optimal_time.split(':')[0])
  const scheduledTime = new Date(now)
  scheduledTime.setHours(optimalHour, 0, 0, 0)
  
  // If optimal time has passed today, schedule for tomorrow
  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1)
  }

  const { error } = await supabase
    .from('smart_notifications')
    .insert({
      user_id,
      type: 'prediction_update',
      title: 'New High-Confidence Prediction Available',
      message: `We have new insights about your ${predictionResults.category || 'future'} with ${Math.round(predictionResults.confidence * 100)}% confidence.`,
      data: predictionResults,
      priority: predictionResults.confidence > 0.9 ? 'high' : 'medium',
      scheduled_for: scheduledTime.toISOString(),
      channels: ['push', 'in_app']
    })

  if (error) {
    console.warn('Failed to queue notification:', error.message)
  }
}
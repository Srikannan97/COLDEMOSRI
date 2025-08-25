/**
 * Live Prediction Updates Component with real-time visualization
 * Phase 3: Sprint 2 - Real-Time Intelligence
 */

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  WifiIcon, 
  ClockIcon, 
  ChartBarIcon, 
  UserGroupIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  HeartIcon
} from '@heroicons/react/24/outline'
import { useRealtimePredictionContext } from './RealtimePredictionProvider'
import type { PersonalPrediction, RelationshipPrediction } from '../../types/predictions'

interface LivePredictionUpdatesProps {
  showPersonal?: boolean
  showRelationship?: boolean
  maxUpdates?: number
  animationDuration?: number
}

interface PredictionUpdateItem {
  id: string
  type: 'personal' | 'relationship'
  title: string
  description: string
  confidence: number
  timestamp: Date
  isNew: boolean
  category: string
}

export const LivePredictionUpdates: React.FC<LivePredictionUpdatesProps> = ({
  showPersonal = true,
  showRelationship = true,
  maxUpdates = 10,
  animationDuration = 300
}) => {
  const {
    personalPredictions,
    relationshipPredictions,
    isConnected,
    connectionStatus,
    lastUpdate,
    metrics,
    latency,
    pendingUpdates,
    partnerConnected,
    markUpdateSeen
  } = useRealtimePredictionContext()

  const [displayUpdates, setDisplayUpdates] = useState<PredictionUpdateItem[]>([])
  const [newUpdateIds, setNewUpdateIds] = useState<Set<string>>(new Set())

  /**
   * Transform predictions to display format
   */
  const transformPredictions = (
    personal: PersonalPrediction[], 
    relationship: RelationshipPrediction[]
  ): PredictionUpdateItem[] => {
    const updates: PredictionUpdateItem[] = []

    if (showPersonal) {
      personal.forEach(pred => {
        updates.push({
          id: pred.id,
          type: 'personal',
          title: `${pred.prediction_type.replace('_', ' ').toUpperCase()} Update`,
          description: pred.category,
          confidence: pred.confidence_score,
          timestamp: new Date(pred.updated_at),
          isNew: newUpdateIds.has(pred.id),
          category: pred.prediction_type
        })
      })
    }

    if (showRelationship) {
      relationship.forEach(pred => {
        updates.push({
          id: pred.id,
          type: 'relationship',
          title: `${pred.prediction_type.replace('_', ' ').toUpperCase()} Insight`,
          description: pred.category,
          confidence: pred.confidence_score,
          timestamp: new Date(pred.updated_at),
          isNew: newUpdateIds.has(pred.id),
          category: pred.prediction_type
        })
      })
    }

    return updates
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, maxUpdates)
  }

  /**
   * Update display when predictions change
   */
  useEffect(() => {
    const newUpdates = transformPredictions(personalPredictions, relationshipPredictions)
    const currentIds = new Set(displayUpdates.map(u => u.id))
    const newIds = new Set<string>()

    newUpdates.forEach(update => {
      if (!currentIds.has(update.id)) {
        newIds.add(update.id)
      }
    })

    setNewUpdateIds(newIds)
    setDisplayUpdates(newUpdates)

    // Clear new update indicators after animation
    if (newIds.size > 0) {
      setTimeout(() => {
        setNewUpdateIds(new Set())
      }, animationDuration * 2)
    }
  }, [personalPredictions, relationshipPredictions, displayUpdates, animationDuration])

  /**
   * Get connection status color and icon
   */
  const getConnectionStatus = () => {
    switch (connectionStatus) {
      case 'connected':
        return { 
          color: 'text-green-500', 
          bg: 'bg-green-50', 
          icon: CheckCircleIcon,
          text: 'Connected'
        }
      case 'connecting':
        return { 
          color: 'text-yellow-500', 
          bg: 'bg-yellow-50', 
          icon: ClockIcon,
          text: 'Connecting...'
        }
      case 'error':
        return { 
          color: 'text-red-500', 
          bg: 'bg-red-50', 
          icon: ExclamationTriangleIcon,
          text: 'Connection Error'
        }
      default:
        return { 
          color: 'text-gray-500', 
          bg: 'bg-gray-50', 
          icon: WifiIcon,
          text: 'Disconnected'
        }
    }
  }

  const connectionInfo = getConnectionStatus()
  const ConnectionIcon = connectionInfo.icon

  /**
   * Format confidence score
   */
  const formatConfidence = (score: number) => {
    return `${Math.round(score * 100)}%`
  }

  /**
   * Get category color
   */
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'career': 'bg-blue-100 text-blue-800',
      'health': 'bg-green-100 text-green-800',
      'spiritual_growth': 'bg-purple-100 text-purple-800',
      'life_goals': 'bg-indigo-100 text-indigo-800',
      'compatibility': 'bg-pink-100 text-pink-800',
      'milestones': 'bg-yellow-100 text-yellow-800',
      'conflicts': 'bg-red-100 text-red-800',
      'growth': 'bg-emerald-100 text-emerald-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${connectionInfo.bg}`}>
            <ConnectionIcon className={`h-5 w-5 ${connectionInfo.color}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Live Predictions</h3>
            <p className="text-sm text-gray-500">{connectionInfo.text}</p>
          </div>
        </div>

        {/* Connection metrics */}
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {isConnected && (
            <>
              <div className="flex items-center space-x-1">
                <ClockIcon className="h-4 w-4" />
                <span>{latency}ms</span>
              </div>
              {pendingUpdates > 0 && (
                <div className="flex items-center space-x-1">
                  <ChartBarIcon className="h-4 w-4" />
                  <span>{pendingUpdates} pending</span>
                </div>
              )}
              {partnerConnected && (
                <div className="flex items-center space-x-1">
                  <UserGroupIcon className="h-4 w-4 text-pink-500" />
                  <span className="text-pink-600">Partner online</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">{metrics.totalPredictions}</div>
          <div className="text-xs text-gray-500">Total Predictions</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {Math.round(metrics.accuracyScore * 100)}%
          </div>
          <div className="text-xs text-gray-500">Accuracy</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{metrics.successfulUpdates}</div>
          <div className="text-xs text-gray-500">Successful</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{latency}ms</div>
          <div className="text-xs text-gray-500">Latency</div>
        </div>
      </div>

      {/* Live updates list */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence initial={false}>
          {displayUpdates.map((update) => (
            <motion.div
              key={update.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                y: 0, 
                scale: 1,
                backgroundColor: update.isNew ? '#f0f9ff' : '#ffffff'
              }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: animationDuration / 1000 }}
              className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
              onClick={() => markUpdateSeen(update.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {update.type === 'relationship' ? (
                      <HeartIcon className="h-4 w-4 text-pink-500" />
                    ) : (
                      <ChartBarIcon className="h-4 w-4 text-blue-500" />
                    )}
                    <h4 className="font-medium text-gray-900">{update.title}</h4>
                    {update.isNew && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        New
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-2">{update.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(update.category)}`}>
                      {update.category.replace('_', ' ')}
                    </span>
                    
                    <div className="text-xs text-gray-500">
                      {update.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                
                <div className="ml-4 text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {formatConfidence(update.confidence)}
                  </div>
                  <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden mt-1">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${update.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {displayUpdates.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <ChartBarIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>No predictions yet. Start your spiritual journey to see live updates!</p>
          </div>
        )}
      </div>

      {/* Last update timestamp */}
      {lastUpdate && (
        <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 text-center">
          Last updated: {lastUpdate.toLocaleString()}
        </div>
      )}
    </div>
  )
}
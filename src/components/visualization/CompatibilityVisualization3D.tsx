/**
 * 3D Compatibility Visualization Component
 * Phase 3: Sprint 3 - Interactive Visualizations
 * Advanced 3D charts for relationship compatibility analysis
 */

import React, { useRef, useEffect, useState, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Text, Sphere, Line, Html } from '@react-three/drei'
import { motion } from 'framer-motion'
import * as THREE from 'three'

interface CompatibilityData {
  communication: number
  emotional_intimacy: number
  shared_values: number
  physical_connection: number
  future_goals: number
  conflict_resolution: number
  trust_security: number
  spiritual_alignment: number
}

interface CompatibilityVisualization3DProps {
  userScores: CompatibilityData
  partnerScores: CompatibilityData
  interactionEnabled?: boolean
  showAnimation?: boolean
  theme?: 'light' | 'dark'
}

// 3D Sphere component for compatibility scores
const CompatibilitySphere: React.FC<{
  position: [number, number, number]
  score: number
  label: string
  color: string
  isUser: boolean
}> = ({ position, score, label, color, isUser }) => {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01
      meshRef.current.rotation.y += 0.01
      
      // Pulsing effect based on score
      const scale = 0.5 + (score / 100) * 0.5
      meshRef.current.scale.setScalar(
        scale + Math.sin(state.clock.elapsedTime * 2) * 0.05
      )
    }
  })

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[0.3, 32, 32]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.8}
          roughness={0.2}
          metalness={0.1}
        />
      </Sphere>
      
      {hovered && (
        <Html position={[0, 0.6, 0]} center>
          <div className="bg-black bg-opacity-75 text-white px-3 py-2 rounded-lg text-sm">
            <div className="font-semibold">{label}</div>
            <div className="text-xs opacity-75">
              {isUser ? 'You' : 'Partner'}: {score}%
            </div>
          </div>
        </Html>
      )}
      
      <Text
        position={[0, -0.5, 0]}
        fontSize={0.1}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

// Connection lines between compatibility aspects
const CompatibilityConnection: React.FC<{
  start: [number, number, number]
  end: [number, number, number]
  strength: number
  color: string
}> = ({ start, end, strength, color }) => {
  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)]
  
  return (
    <Line
      points={points}
      color={color}
      lineWidth={strength * 5}
      transparent
      opacity={strength}
    />
  )
}

// Central compatibility core
const CompatibilityCore: React.FC<{
  overallScore: number
  theme: 'light' | 'dark'
}> = ({ overallScore, theme }) => {
  const meshRef = useRef<THREE.Mesh>(null)
  const [particles, setParticles] = useState<THREE.Vector3[]>([])

  useEffect(() => {
    // Generate particle positions around the core
    const particlePositions = []
    for (let i = 0; i < 20; i++) {
      const phi = Math.random() * Math.PI * 2
      const theta = Math.random() * Math.PI
      const radius = 0.8 + Math.random() * 0.4
      
      particlePositions.push(new THREE.Vector3(
        radius * Math.sin(theta) * Math.cos(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(theta)
      ))
    }
    setParticles(particlePositions)
  }, [])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005
      
      // Breathing effect based on overall compatibility
      const breathe = 1 + Math.sin(state.clock.elapsedTime) * 0.1
      meshRef.current.scale.setScalar(breathe)
    }
  })

  const coreColor = overallScore > 80 ? '#10B981' : 
                   overallScore > 60 ? '#F59E0B' : '#EF4444'

  return (
    <group>
      <Sphere ref={meshRef} args={[0.4, 32, 32]}>
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={0.2}
          transparent
          opacity={0.9}
        />
      </Sphere>
      
      {/* Floating particles */}
      {particles.map((pos, index) => (
        <Sphere key={index} position={pos.toArray()} args={[0.02, 8, 8]}>
          <meshBasicMaterial
            color={theme === 'dark' ? '#ffffff' : '#000000'}
            transparent
            opacity={0.6}
          />
        </Sphere>
      ))}
      
      <Html position={[0, 0, 0]} center>
        <div className="text-center">
          <div className="text-2xl font-bold text-white bg-black bg-opacity-50 px-3 py-1 rounded-lg">
            {Math.round(overallScore)}%
          </div>
          <div className="text-xs text-white opacity-75 mt-1">
            Overall Compatibility
          </div>
        </div>
      </Html>
    </group>
  )
}

// Camera controller for smooth transitions
const CameraController: React.FC<{
  focusPosition?: [number, number, number]
}> = ({ focusPosition }) => {
  const { camera } = useThree()
  
  useFrame(() => {
    if (focusPosition) {
      camera.lookAt(new THREE.Vector3(...focusPosition))
    }
  })
  
  return null
}

export const CompatibilityVisualization3D: React.FC<CompatibilityVisualization3DProps> = ({
  userScores,
  partnerScores,
  interactionEnabled = true,
  showAnimation = true,
  theme = 'light'
}) => {
  const [selectedAspect, setSelectedAspect] = useState<string | null>(null)
  const [cameraPosition, setCameraPosition] = useState<[number, number, number]>([5, 5, 5])

  // Calculate positions for compatibility aspects in 3D space
  const aspectPositions = useMemo(() => {
    const aspects = Object.keys(userScores)
    const positions: { [key: string]: [number, number, number] } = {}
    
    aspects.forEach((aspect, index) => {
      const angle = (index / aspects.length) * Math.PI * 2
      const radius = 2
      const y = Math.sin(index * 0.5) * 0.5 // Vertical variation
      
      positions[aspect] = [
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      ]
    })
    
    return positions
  }, [userScores])

  // Calculate overall compatibility score
  const overallScore = useMemo(() => {
    const userAvg = Object.values(userScores).reduce((sum, score) => sum + score, 0) / Object.values(userScores).length
    const partnerAvg = Object.values(partnerScores).reduce((sum, score) => sum + score, 0) / Object.values(partnerScores).length
    const compatibility = 100 - Math.abs(userAvg - partnerAvg)
    return Math.max(0, compatibility)
  }, [userScores, partnerScores])

  // Generate connections between highly compatible aspects
  const connections = useMemo(() => {
    const conns = []
    const aspects = Object.keys(userScores)
    
    for (let i = 0; i < aspects.length; i++) {
      for (let j = i + 1; j < aspects.length; j++) {
        const aspect1 = aspects[i]
        const aspect2 = aspects[j]
        
        const userCorrelation = Math.abs(userScores[aspect1 as keyof CompatibilityData] - userScores[aspect2 as keyof CompatibilityData])
        const partnerCorrelation = Math.abs(partnerScores[aspect1 as keyof CompatibilityData] - partnerScores[aspect2 as keyof CompatibilityData])
        
        const strength = 1 - (userCorrelation + partnerCorrelation) / 200
        
        if (strength > 0.7) {
          conns.push({
            start: aspectPositions[aspect1],
            end: aspectPositions[aspect2],
            strength,
            color: strength > 0.8 ? '#10B981' : '#06B6D4'
          })
        }
      }
    }
    
    return conns
  }, [userScores, partnerScores, aspectPositions])

  const backgroundColor = theme === 'dark' ? '#111827' : '#F9FAFB'

  return (
    <div className="w-full h-96 bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden">
      <Canvas
        camera={{ position: cameraPosition, fov: 60 }}
        style={{ background: backgroundColor }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        {/* Camera controls */}
        {interactionEnabled && (
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxDistance={10}
            minDistance={2}
          />
        )}
        
        <CameraController focusPosition={selectedAspect ? aspectPositions[selectedAspect] : undefined} />
        
        {/* Central compatibility core */}
        <CompatibilityCore overallScore={overallScore} theme={theme} />
        
        {/* User compatibility spheres */}
        {Object.entries(userScores).map(([aspect, score]) => (
          <CompatibilitySphere
            key={`user-${aspect}`}
            position={aspectPositions[aspect]}
            score={score}
            label={aspect.replace('_', ' ')}
            color="#0D9488"
            isUser={true}
          />
        ))}
        
        {/* Partner compatibility spheres (offset slightly) */}
        {Object.entries(partnerScores).map(([aspect, score]) => {
          const [x, y, z] = aspectPositions[aspect]
          return (
            <CompatibilitySphere
              key={`partner-${aspect}`}
              position={[x + 0.3, y, z + 0.3]}
              score={score}
              label={aspect.replace('_', ' ')}
              color="#8B5CF6"
              isUser={false}
            />
          )
        })}
        
        {/* Connection lines */}
        {connections.map((conn, index) => (
          <CompatibilityConnection
            key={index}
            start={conn.start}
            end={conn.end}
            strength={conn.strength}
            color={conn.color}
          />
        ))}
      </Canvas>
      
      {/* Control Panel */}
      <div className="absolute bottom-4 left-4 right-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                3D Compatibility Analysis
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Overall Score: {Math.round(overallScore)}% • Green: You • Purple: Partner
              </p>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setCameraPosition([5, 0, 5])}
                className="px-3 py-1 bg-teal-600 text-white rounded-md text-xs hover:bg-teal-700 transition-colors"
              >
                Side View
              </button>
              <button
                onClick={() => setCameraPosition([0, 8, 0])}
                className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition-colors"
              >
                Top View
              </button>
              <button
                onClick={() => setCameraPosition([5, 5, 5])}
                className="px-3 py-1 bg-purple-600 text-white rounded-md text-xs hover:bg-purple-700 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
          
          {/* Quick stats */}
          <div className="grid grid-cols-4 gap-2 mt-3 text-xs">
            <div className="text-center">
              <div className="font-semibold text-teal-600">
                {Math.round(Object.values(userScores).reduce((sum, score) => sum + score, 0) / Object.values(userScores).length)}%
              </div>
              <div className="text-gray-500">Your Avg</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-purple-600">
                {Math.round(Object.values(partnerScores).reduce((sum, score) => sum + score, 0) / Object.values(partnerScores).length)}%
              </div>
              <div className="text-gray-500">Partner Avg</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-green-600">
                {connections.length}
              </div>
              <div className="text-gray-500">Strong Links</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-blue-600">
                {Math.round(overallScore)}%
              </div>
              <div className="text-gray-500">Compatibility</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useTheme } from '../../hooks/ui/useTheme';
import { useSound } from '../../hooks/ui/useSound';
import confetti from 'canvas-confetti';
import Lottie from 'lottie-react';

// Milestone types
export type MilestoneType = 
  | 'relationship-health' | 'communication' | 'intimacy' 
  | 'goals-achieved' | 'time-together' | 'growth'
  | 'anniversary' | 'custom';

// Animation styles
export type AnimationStyle = 
  | 'celebration' | 'sparkles' | 'hearts' | 'fireworks'
  | 'confetti' | 'ripple' | 'pulse' | 'bounce';

// Milestone data
interface MilestoneData {
  id: string;
  type: MilestoneType;
  title: string;
  description: string;
  value: number;
  target: number;
  icon: string;
  color: string;
  gradient?: string;
  achievedDate?: Date;
  metadata?: Record<string, any>;
}

// Animation configuration
interface AnimationConfig {
  duration: number;
  delay: number;
  style: AnimationStyle;
  intensity: 'subtle' | 'moderate' | 'intense';
  sound: boolean;
  confetti: boolean;
  customLottie?: string; // Lottie animation URL
}

interface MilestoneAnimationProps {
  milestone: MilestoneData;
  animationConfig?: Partial<AnimationConfig>;
  onAnimationComplete?: (milestone: MilestoneData) => void;
  onInteraction?: (milestone: MilestoneData, interaction: string) => void;
  size?: 'small' | 'medium' | 'large';
  interactive?: boolean;
  showDetails?: boolean;
  autoPlay?: boolean;
  className?: string;
}

// Default animation configurations
const defaultAnimationConfigs: Record<AnimationStyle, AnimationConfig> = {
  celebration: {
    duration: 2000,
    delay: 0,
    style: 'celebration',
    intensity: 'moderate',
    sound: true,
    confetti: true
  },
  sparkles: {
    duration: 1500,
    delay: 200,
    style: 'sparkles',
    intensity: 'subtle',
    sound: false,
    confetti: false
  },
  hearts: {
    duration: 2500,
    delay: 300,
    style: 'hearts',
    intensity: 'moderate',
    sound: true,
    confetti: false
  },
  fireworks: {
    duration: 3000,
    delay: 0,
    style: 'fireworks',
    intensity: 'intense',
    sound: true,
    confetti: true
  },
  confetti: {
    duration: 2000,
    delay: 100,
    style: 'confetti',
    intensity: 'moderate',
    sound: true,
    confetti: true
  },
  ripple: {
    duration: 1000,
    delay: 0,
    style: 'ripple',
    intensity: 'subtle',
    sound: false,
    confetti: false
  },
  pulse: {
    duration: 800,
    delay: 0,
    style: 'pulse',
    intensity: 'subtle',
    sound: false,
    confetti: false
  },
  bounce: {
    duration: 1200,
    delay: 0,
    style: 'bounce',
    intensity: 'moderate',
    sound: true,
    confetti: false
  }
};

// Milestone type configurations
const milestoneTypeConfigs: Record<MilestoneType, {
  defaultIcon: string;
  defaultColor: string;
  defaultGradient: string;
  defaultAnimation: AnimationStyle;
}> = {
  'relationship-health': {
    defaultIcon: '❤️',
    defaultColor: '#ff6b6b',
    defaultGradient: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
    defaultAnimation: 'hearts'
  },
  'communication': {
    defaultIcon: '💬',
    defaultColor: '#4ecdc4',
    defaultGradient: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
    defaultAnimation: 'sparkles'
  },
  'intimacy': {
    defaultIcon: '💕',
    defaultColor: '#ff8a80',
    defaultGradient: 'linear-gradient(135deg, #ff8a80, #ff5722)',
    defaultAnimation: 'hearts'
  },
  'goals-achieved': {
    defaultIcon: '🎯',
    defaultColor: '#45b7d1',
    defaultGradient: 'linear-gradient(135deg, #45b7d1, #2196f3)',
    defaultAnimation: 'celebration'
  },
  'time-together': {
    defaultIcon: '⏰',
    defaultColor: '#96ceb4',
    defaultGradient: 'linear-gradient(135deg, #96ceb4, #4caf50)',
    defaultAnimation: 'pulse'
  },
  'growth': {
    defaultIcon: '📈',
    defaultColor: '#ffd93d',
    defaultGradient: 'linear-gradient(135deg, #ffd93d, #f39c12)',
    defaultAnimation: 'bounce'
  },
  'anniversary': {
    defaultIcon: '🎉',
    defaultColor: '#a8e6cf',
    defaultGradient: 'linear-gradient(135deg, #a8e6cf, #88d8c0)',
    defaultAnimation: 'fireworks'
  },
  'custom': {
    defaultIcon: '⭐',
    defaultColor: '#b8b8ff',
    defaultGradient: 'linear-gradient(135deg, #b8b8ff, #8c7ae6)',
    defaultAnimation: 'celebration'
  }
};

// Particle system component
const ParticleSystem: React.FC<{
  style: AnimationStyle;
  intensity: string;
  color: string;
  isActive: boolean;
}> = ({ style, intensity, color, isActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (!isActive || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      opacity: number;
    }> = [];
    
    const particleCount = intensity === 'subtle' ? 20 : intensity === 'moderate' ? 50 : 100;
    
    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 0,
        maxLife: Math.random() * 60 + 30,
        size: Math.random() * 3 + 1,
        opacity: 1
      });
    }
    
    let animationId: number;
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle, index) => {
        particle.life++;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.opacity = 1 - (particle.life / particle.maxLife);
        
        if (particle.life >= particle.maxLife) {
          particles.splice(index, 1);
          return;
        }
        
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = color;
        
        if (style === 'hearts') {
          // Draw heart shape
          ctx.font = `${particle.size * 5}px serif`;
          ctx.fillText('♥', particle.x, particle.y);
        } else if (style === 'sparkles') {
          // Draw sparkle
          ctx.font = `${particle.size * 3}px serif`;
          ctx.fillText('✨', particle.x, particle.y);
        } else {
          // Draw circle
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      
      if (particles.length > 0) {
        animationId = requestAnimationFrame(animate);
      }
    };
    
    animate();
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isActive, style, intensity, color]);
  
  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      width={200}
      height={200}
      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
    />
  );
};

// Achievement badge component
const AchievementBadge: React.FC<{
  milestone: MilestoneData;
  config: AnimationConfig;
  size: string;
  isAnimating: boolean;
}> = ({ milestone, config, size, isAnimating }) => {
  const { theme } = useTheme();
  const controls = useAnimation();
  const typeConfig = milestoneTypeConfigs[milestone.type];
  
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32'
  };
  
  useEffect(() => {
    if (isAnimating) {
      const animationSequence = async () => {
        switch (config.style) {
          case 'bounce':
            await controls.start({
              scale: [1, 1.3, 0.9, 1.1, 1],
              rotate: [0, -5, 5, -2, 0],
              transition: { duration: config.duration / 1000, ease: "easeOut" }
            });
            break;
          case 'pulse':
            await controls.start({
              scale: [1, 1.2, 1],
              opacity: [1, 0.8, 1],
              transition: { duration: config.duration / 1000, repeat: 2 }
            });
            break;
          case 'ripple':
            await controls.start({
              scale: [1, 1.1, 1],
              transition: { duration: config.duration / 1000, ease: "easeInOut" }
            });
            break;
          default:
            await controls.start({
              scale: [0, 1.2, 1],
              rotate: [0, 360],
              transition: { duration: config.duration / 1000, ease: "backOut" }
            });
        }
      };
      
      animationSequence();
    }
  }, [isAnimating, config, controls]);
  
  return (
    <motion.div
      className={`achievement-badge ${theme} ${sizeClasses[size]}`}
      animate={controls}
      style={{
        background: milestone.gradient || typeConfig.defaultGradient,
        position: 'relative',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        border: '3px solid rgba(255,255,255,0.3)'
      }}
    >
      <div className="badge-icon" style={{ fontSize: size === 'small' ? '24px' : size === 'medium' ? '36px' : '48px' }}>
        {milestone.icon || typeConfig.defaultIcon}
      </div>
      
      {isAnimating && (
        <ParticleSystem
          style={config.style}
          intensity={config.intensity}
          color={milestone.color || typeConfig.defaultColor}
          isActive={true}
        />
      )}
    </motion.div>
  );
};

// Progress ring component
const ProgressRing: React.FC<{
  milestone: MilestoneData;
  size: string;
  animated: boolean;
}> = ({ milestone, size, animated }) => {
  const radius = size === 'small' ? 35 : size === 'medium' ? 50 : 65;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(milestone.value / milestone.target, 1);
  const strokeDashoffset = circumference - (progress * circumference);
  
  return (
    <svg
      className="progress-ring"
      width={(radius + 10) * 2}
      height={(radius + 10) * 2}
      style={{ position: 'absolute', top: -5, left: -5 }}
    >
      <circle
        cx={radius + 10}
        cy={radius + 10}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="4"
      />
      <motion.circle
        cx={radius + 10}
        cy={radius + 10}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: animated ? strokeDashoffset : circumference }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        transform={`rotate(-90 ${radius + 10} ${radius + 10})`}
      />
    </svg>
  );
};

// Main milestone animation component
export const MilestoneAnimation: React.FC<MilestoneAnimationProps> = ({
  milestone,
  animationConfig = {},
  onAnimationComplete,
  onInteraction,
  size = 'medium',
  interactive = true,
  showDetails = true,
  autoPlay = true,
  className = ''
}) => {
  const { theme } = useTheme();
  const { playSound } = useSound();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showDetails, setShowDetailsState] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  
  const typeConfig = milestoneTypeConfigs[milestone.type];
  const config: AnimationConfig = {
    ...defaultAnimationConfigs[typeConfig.defaultAnimation],
    ...animationConfig
  };
  
  // Trigger animation
  const triggerAnimation = useCallback(() => {
    if (hasPlayed && !interactive) return;
    
    setIsAnimating(true);
    setHasPlayed(true);
    
    // Play sound effect
    if (config.sound) {
      playSound(`/sounds/${milestone.type}-achievement.mp3`);
    }
    
    // Trigger confetti
    if (config.confetti) {
      const colors = [
        milestone.color || typeConfig.defaultColor,
        '#ffffff',
        '#ffd93d',
        '#ff6b6b'
      ];
      
      confetti({
        particleCount: config.intensity === 'subtle' ? 50 : config.intensity === 'moderate' ? 100 : 200,
        spread: 70,
        origin: { y: 0.6 },
        colors,
        scalar: config.intensity === 'intense' ? 1.2 : 1
      });
    }
    
    // Complete animation after duration
    setTimeout(() => {
      setIsAnimating(false);
      onAnimationComplete?.(milestone);
    }, config.duration);
  }, [milestone, config, typeConfig, playSound, onAnimationComplete, hasPlayed, interactive]);
  
  // Auto-play animation
  useEffect(() => {
    if (autoPlay && !hasPlayed) {
      const timer = setTimeout(triggerAnimation, config.delay);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, triggerAnimation, config.delay, hasPlayed]);
  
  // Handle interactions
  const handleClick = useCallback(() => {
    if (interactive) {
      if (!hasPlayed) {
        triggerAnimation();
      }
      setShowDetailsState(!showDetails);
      onInteraction?.(milestone, 'click');
    }
  }, [interactive, hasPlayed, triggerAnimation, showDetails, onInteraction, milestone]);
  
  const isCompleted = milestone.value >= milestone.target;
  const progressPercentage = Math.round((milestone.value / milestone.target) * 100);
  
  return (
    <div className={`milestone-animation ${theme} ${className}`}>
      <div
        className={`milestone-container ${interactive ? 'interactive' : ''} ${isCompleted ? 'completed' : ''}`}
        onClick={handleClick}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={`${milestone.title} milestone`}
      >
        <div className="milestone-badge-container">
          <AchievementBadge
            milestone={milestone}
            config={config}
            size={size}
            isAnimating={isAnimating}
          />
          
          {!isCompleted && (
            <ProgressRing
              milestone={milestone}
              size={size}
              animated={isAnimating}
            />
          )}
        </div>
        
        {showDetails && (
          <motion.div
            className="milestone-details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <h3 className="milestone-title">{milestone.title}</h3>
            <p className="milestone-description">{milestone.description}</p>
            
            <div className="milestone-progress">
              <div className="progress-text">
                <span className="current">{milestone.value.toLocaleString()}</span>
                <span className="separator"> / </span>
                <span className="target">{milestone.target.toLocaleString()}</span>
              </div>
              <div className="progress-percentage">{progressPercentage}%</div>
            </div>
            
            {milestone.achievedDate && (
              <div className="achievement-date">
                Achieved on {milestone.achievedDate.toLocaleDateString()}
              </div>
            )}
            
            {!hasPlayed && interactive && (
              <button
                className="play-animation-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerAnimation();
                }}
              >
                🎊 Celebrate!
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MilestoneAnimation;
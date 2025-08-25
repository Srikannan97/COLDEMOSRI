import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../hooks/ui/useTheme';
import { useSound } from '../../hooks/ui/useSound';
import confetti from 'canvas-confetti';

// Progress types
export type ProgressType = 'linear' | 'circular' | 'stepped' | 'milestone';

// Celebration theme
export type CelebrationType = 'subtle' | 'moderate' | 'enthusiastic' | 'milestone';

// Achievement data
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  points?: number;
  rarity?: 'common' | 'uncommon' | 'rare' | 'legendary';
}

// Progress data
interface ProgressData {
  current: number;
  total: number;
  label?: string;
  sublabel?: string;
  milestones?: Array<{
    value: number;
    label: string;
    achieved: boolean;
    achievement?: Achievement;
  }>;
}

interface ProgressCelebrationProps {
  progress: ProgressData;
  type?: ProgressType;
  celebrationType?: CelebrationType;
  showPercentage?: boolean;
  showMilestones?: boolean;
  animated?: boolean;
  color?: string;
  backgroundColor?: string;
  size?: 'small' | 'medium' | 'large';
  onMilestoneReached?: (milestone: any, achievement?: Achievement) => void;
  onProgressComplete?: (achievement?: Achievement) => void;
  className?: string;
}

// Confetti configurations
const confettiConfigs = {
  subtle: {
    particleCount: 50,
    spread: 50,
    origin: { y: 0.6 }
  },
  moderate: {
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffd93d']
  },
  enthusiastic: {
    particleCount: 200,
    spread: 90,
    origin: { y: 0.6 },
    scalar: 1.2,
    colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffd93d', '#ff8a80']
  },
  milestone: {
    particleCount: 150,
    spread: 80,
    origin: { y: 0.5 },
    scalar: 1.5,
    shapes: ['star'],
    colors: ['#ffd700', '#ffed4a', '#f39c12']
  }
};

// Sound effects
const soundEffects = {
  progress: '/sounds/progress.mp3',
  milestone: '/sounds/milestone.mp3',
  complete: '/sounds/complete.mp3',
  achievement: '/sounds/achievement.mp3'
};

// Linear progress component
const LinearProgress: React.FC<{
  progress: ProgressData;
  color: string;
  backgroundColor: string;
  animated: boolean;
  showPercentage: boolean;
  size: string;
}> = ({ progress, color, backgroundColor, animated, showPercentage, size }) => {
  const percentage = (progress.current / progress.total) * 100;
  const { theme } = useTheme();

  return (
    <div className={`linear-progress ${theme} ${size}`}>
      {(progress.label || showPercentage) && (
        <div className="progress-header">
          {progress.label && <span className="progress-label">{progress.label}</span>}
          {showPercentage && <span className="progress-percentage">{Math.round(percentage)}%</span>}
        </div>
      )}
      
      <div className="progress-track" style={{ backgroundColor }}>
        <motion.div
          className="progress-fill"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration: animated ? 0.8 : 0,
            ease: "easeOut"
          }}
        />
        
        {progress.milestones && (
          <div className="progress-milestones">
            {progress.milestones.map((milestone, index) => {
              const milestonePercentage = (milestone.value / progress.total) * 100;
              return (
                <motion.div
                  key={index}
                  className={`milestone-marker ${milestone.achieved ? 'achieved' : ''}`}
                  style={{ left: `${milestonePercentage}%` }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="milestone-dot" />
                  {milestone.label && (
                    <div className="milestone-label">{milestone.label}</div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      
      {progress.sublabel && (
        <div className="progress-sublabel">{progress.sublabel}</div>
      )}
    </div>
  );
};

// Circular progress component
const CircularProgress: React.FC<{
  progress: ProgressData;
  color: string;
  backgroundColor: string;
  animated: boolean;
  showPercentage: boolean;
  size: string;
}> = ({ progress, color, backgroundColor, animated, showPercentage, size }) => {
  const percentage = (progress.current / progress.total) * 100;
  const radius = size === 'small' ? 40 : size === 'medium' ? 60 : 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`circular-progress ${size}`}>
      <div className="progress-circle">
        <svg
          width={radius * 2 + 20}
          height={radius * 2 + 20}
          className="progress-svg"
        >
          {/* Background circle */}
          <circle
            cx={radius + 10}
            cy={radius + 10}
            r={radius}
            fill="none"
            stroke={backgroundColor}
            strokeWidth="8"
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={radius + 10}
            cy={radius + 10}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{
              duration: animated ? 1 : 0,
              ease: "easeOut"
            }}
            transform={`rotate(-90 ${radius + 10} ${radius + 10})`}
          />
          
          {/* Center content */}
          <text
            x={radius + 10}
            y={radius + 10}
            textAnchor="middle"
            dominantBaseline="central"
            className="progress-text"
            fontSize={size === 'small' ? '14' : size === 'medium' ? '18' : '22'}
          >
            {showPercentage ? `${Math.round(percentage)}%` : progress.current}
          </text>
        </svg>
      </div>
      
      {progress.label && (
        <div className="progress-label">{progress.label}</div>
      )}
    </div>
  );
};

// Achievement notification
const AchievementNotification: React.FC<{
  achievement: Achievement;
  onClose: () => void;
}> = ({ achievement, onClose }) => {
  const { theme } = useTheme();
  
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const rarityColors = {
    common: '#4a5568',
    uncommon: '#2d7d32',
    rare: '#1565c0',
    legendary: '#7b1fa2'
  };

  return (
    <motion.div
      className={`achievement-notification ${theme} ${achievement.rarity || 'common'}`}
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      style={{ borderColor: rarityColors[achievement.rarity || 'common'] }}
    >
      <div className="achievement-content">
        <div className="achievement-icon" style={{ backgroundColor: achievement.color }}>
          {achievement.icon}
        </div>
        <div className="achievement-text">
          <h4>{achievement.title}</h4>
          <p>{achievement.description}</p>
          {achievement.points && (
            <span className="achievement-points">+{achievement.points} pts</span>
          )}
        </div>
      </div>
      <button className="achievement-close" onClick={onClose}>✕</button>
    </motion.div>
  );
};

// Main progress celebration component
export const ProgressCelebration: React.FC<ProgressCelebrationProps> = ({
  progress,
  type = 'linear',
  celebrationType = 'moderate',
  showPercentage = true,
  showMilestones = true,
  animated = true,
  color = '#4ecdc4',
  backgroundColor = '#e2e8f0',
  size = 'medium',
  onMilestoneReached,
  onProgressComplete,
  className = ''
}) => {
  const { theme } = useTheme();
  const { playSound } = useSound();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [previousProgress, setPreviousProgress] = useState(progress.current);

  // Detect progress changes
  useEffect(() => {
    if (progress.current > previousProgress) {
      // Progress increased
      playSound(soundEffects.progress);
      
      // Check for milestone achievements
      if (progress.milestones && showMilestones) {
        const newMilestones = progress.milestones.filter(
          milestone => milestone.value <= progress.current && 
                      milestone.value > previousProgress &&
                      milestone.achievement
        );
        
        newMilestones.forEach(milestone => {
          if (milestone.achievement) {
            triggerCelebration('milestone');
            playSound(soundEffects.milestone);
            setAchievements(prev => [...prev, milestone.achievement!]);
            onMilestoneReached?.(milestone, milestone.achievement);
          }
        });
      }
      
      // Check for completion
      if (progress.current >= progress.total && previousProgress < progress.total) {
        triggerCelebration('enthusiastic');
        playSound(soundEffects.complete);
        onProgressComplete?.();
      }
    }
    
    setPreviousProgress(progress.current);
  }, [progress.current, previousProgress, progress.milestones, progress.total, showMilestones, onMilestoneReached, onProgressComplete, playSound]);

  // Trigger celebration effect
  const triggerCelebration = useCallback((type: CelebrationType) => {
    const config = confettiConfigs[type];
    confetti(config);
  }, []);

  // Remove achievement notification
  const removeAchievement = useCallback((achievementId: string) => {
    setAchievements(prev => prev.filter(a => a.id !== achievementId));
  }, []);

  // Render progress component based on type
  const renderProgress = useMemo(() => {
    const commonProps = {
      progress,
      color,
      backgroundColor,
      animated,
      showPercentage,
      size
    };

    switch (type) {
      case 'circular':
        return <CircularProgress {...commonProps} />;
      case 'linear':
      default:
        return <LinearProgress {...commonProps} />;
    }
  }, [type, progress, color, backgroundColor, animated, showPercentage, size]);

  return (
    <div className={`progress-celebration ${theme} ${className}`}>
      {renderProgress}
      
      {/* Achievement notifications */}
      <div className="achievement-notifications">
        <AnimatePresence>
          {achievements.map(achievement => (
            <AchievementNotification
              key={achievement.id}
              achievement={achievement}
              onClose={() => removeAchievement(achievement.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProgressCelebration;
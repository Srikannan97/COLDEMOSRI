import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useTheme } from '../../hooks/ui/useTheme';
import { useLocalStorage } from '../../hooks/ui/useLocalStorage';
import { useKeyboard } from '../../hooks/ui/useKeyboard';

// Tutorial step interface
export interface TutorialStep {
  id: string;
  title: string;
  content: string;
  target?: string; // CSS selector for the target element
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: {
    type: 'click' | 'hover' | 'input' | 'scroll';
    element?: string;
    value?: string;
    waitFor?: number;
  };
  validation?: () => boolean | Promise<boolean>;
  skippable?: boolean;
  image?: string;
  video?: string;
  customComponent?: React.ComponentType<{ step: TutorialStep; onNext: () => void; onSkip: () => void }>;
}

// Tutorial configuration
interface TutorialConfig {
  id: string;
  title: string;
  description?: string;
  steps: TutorialStep[];
  showProgress?: boolean;
  showSkipOption?: boolean;
  autoStart?: boolean;
  persistent?: boolean; // Resume where left off
  completionReward?: {
    title: string;
    description: string;
    badge?: string;
    points?: number;
  };
}

interface OnboardingTutorialProps {
  config: TutorialConfig;
  isVisible: boolean;
  onComplete: (completed: boolean) => void;
  onStepChange?: (currentStep: number, totalSteps: number) => void;
  className?: string;
}

// Calculate position for tutorial overlay
const calculatePosition = (
  targetElement: Element | null,
  placement: string = 'bottom',
  overlayRect: DOMRect | null
) => {
  if (!targetElement || !overlayRect) {
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  }
  
  const targetRect = targetElement.getBoundingClientRect();
  const margin = 16;
  
  let position = { top: 0, left: 0, transform: '' };
  
  switch (placement) {
    case 'top':
      position.top = targetRect.top - overlayRect.height - margin;
      position.left = targetRect.left + (targetRect.width - overlayRect.width) / 2;
      break;
    case 'bottom':
      position.top = targetRect.bottom + margin;
      position.left = targetRect.left + (targetRect.width - overlayRect.width) / 2;
      break;
    case 'left':
      position.top = targetRect.top + (targetRect.height - overlayRect.height) / 2;
      position.left = targetRect.left - overlayRect.width - margin;
      break;
    case 'right':
      position.top = targetRect.top + (targetRect.height - overlayRect.height) / 2;
      position.left = targetRect.right + margin;
      break;
    case 'center':
    default:
      position.top = window.innerHeight / 2 - overlayRect.height / 2;
      position.left = window.innerWidth / 2 - overlayRect.width / 2;
      break;
  }
  
  // Ensure overlay stays within viewport
  position.top = Math.max(margin, Math.min(position.top, window.innerHeight - overlayRect.height - margin));
  position.left = Math.max(margin, Math.min(position.left, window.innerWidth - overlayRect.width - margin));
  
  return {
    top: `${position.top}px`,
    left: `${position.left}px`,
    transform: ''
  };
};

// Tutorial step component
const TutorialStepOverlay: React.FC<{
  step: TutorialStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onComplete: () => void;
}> = ({ step, stepIndex, totalSteps, onNext, onPrev, onSkip, onComplete }) => {
  const { theme } = useTheme();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<React.CSSProperties>({});
  const [targetElement, setTargetElement] = useState<Element | null>(null);
  
  // Find target element
  useEffect(() => {
    if (step.target) {
      const element = document.querySelector(step.target);
      setTargetElement(element);
    } else {
      setTargetElement(null);
    }
  }, [step.target]);
  
  // Update position
  useEffect(() => {
    if (overlayRef.current) {
      const overlayRect = overlayRef.current.getBoundingClientRect();
      const newPosition = calculatePosition(targetElement, step.placement, overlayRect);
      setPosition(newPosition);
    }
  }, [targetElement, step.placement]);
  
  // Highlight target element
  useEffect(() => {
    if (targetElement) {
      targetElement.classList.add('tutorial-highlight');
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      return () => {
        targetElement.classList.remove('tutorial-highlight');
      };
    }
  }, [targetElement]);
  
  // Handle step action
  useEffect(() => {
    if (step.action) {
      const { type, element, value, waitFor = 0 } = step.action;
      
      setTimeout(() => {
        const actionTarget = element ? document.querySelector(element) : targetElement;
        
        if (actionTarget) {
          switch (type) {
            case 'click':
              (actionTarget as HTMLElement).click();
              break;
            case 'hover':
              actionTarget.dispatchEvent(new MouseEvent('mouseenter'));
              break;
            case 'input':
              if (value && actionTarget instanceof HTMLInputElement) {
                actionTarget.value = value;
                actionTarget.dispatchEvent(new Event('input', { bubbles: true }));
              }
              break;
            case 'scroll':
              actionTarget.scrollIntoView({ behavior: 'smooth' });
              break;
          }
        }
      }, waitFor);
    }
  }, [step.action, targetElement]);
  
  // Validate step completion
  const validateStep = useCallback(async () => {
    if (step.validation) {
      try {
        const isValid = await step.validation();
        return isValid;
      } catch (error) {
        console.warn('Step validation failed:', error);
        return false;
      }
    }
    return true;
  }, [step.validation]);
  
  // Handle next step
  const handleNext = useCallback(async () => {
    const isValid = await validateStep();
    if (isValid) {
      if (stepIndex === totalSteps - 1) {
        onComplete();
      } else {
        onNext();
      }
    } else {
      // Show validation error or guidance
      console.warn('Step validation failed, cannot proceed');
    }
  }, [validateStep, stepIndex, totalSteps, onNext, onComplete]);
  
  // Custom component override
  if (step.customComponent) {
    const CustomComponent = step.customComponent;
    return <CustomComponent step={step} onNext={handleNext} onSkip={onSkip} />;
  }
  
  return (
    <motion.div
      ref={overlayRef}
      className={`tutorial-step-overlay ${theme}`}
      style={{
        position: 'fixed',
        zIndex: 10000,
        ...position
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
    >
      <div className="tutorial-step-content">
        {/* Header */}
        <div className="tutorial-step-header">
          <h3 className="tutorial-step-title">{step.title}</h3>
          {step.skippable && (
            <button className="tutorial-skip-btn" onClick={onSkip}>
              ✕
            </button>
          )}
        </div>
        
        {/* Media */}
        {step.image && (
          <div className="tutorial-step-media">
            <img src={step.image} alt={step.title} />
          </div>
        )}
        
        {step.video && (
          <div className="tutorial-step-media">
            <video src={step.video} autoPlay muted loop />
          </div>
        )}
        
        {/* Content */}
        <div className="tutorial-step-text">
          <p dangerouslySetInnerHTML={{ __html: step.content }} />
        </div>
        
        {/* Progress */}
        <div className="tutorial-step-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
            />
          </div>
          <span className="progress-text">
            {stepIndex + 1} of {totalSteps}
          </span>
        </div>
        
        {/* Actions */}
        <div className="tutorial-step-actions">
          <button
            className="tutorial-btn secondary"
            onClick={onPrev}
            disabled={stepIndex === 0}
          >
            Previous
          </button>
          
          <button
            className="tutorial-btn primary"
            onClick={handleNext}
          >
            {stepIndex === totalSteps - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
      
      {/* Arrow pointing to target */}
      {targetElement && step.placement !== 'center' && (
        <div className={`tutorial-arrow ${step.placement}`} />
      )}
    </motion.div>
  );
};

// Tutorial backdrop component
const TutorialBackdrop: React.FC<{
  targetElement: Element | null;
  onClick: () => void;
}> = ({ targetElement, onClick }) => {
  const spotlightStyle = useMemo(() => {
    if (!targetElement) return {};
    
    const rect = targetElement.getBoundingClientRect();
    const padding = 8;
    
    return {
      clipPath: `polygon(
        0% 0%, 
        0% 100%, 
        ${rect.left - padding}px 100%, 
        ${rect.left - padding}px ${rect.top - padding}px, 
        ${rect.right + padding}px ${rect.top - padding}px, 
        ${rect.right + padding}px ${rect.bottom + padding}px, 
        ${rect.left - padding}px ${rect.bottom + padding}px, 
        ${rect.left - padding}px 100%, 
        100% 100%, 
        100% 0%
      )`
    };
  }, [targetElement]);
  
  return (
    <motion.div
      className="tutorial-backdrop"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 9999,
        ...spotlightStyle
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
    />
  );
};

// Tutorial welcome screen
const TutorialWelcome: React.FC<{
  config: TutorialConfig;
  onStart: () => void;
  onSkip: () => void;
}> = ({ config, onStart, onSkip }) => {
  const { theme } = useTheme();
  
  return (
    <motion.div
      className={`tutorial-welcome ${theme}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <div className="welcome-content">
        <div className="welcome-icon">🎯</div>
        <h2 className="welcome-title">{config.title}</h2>
        {config.description && (
          <p className="welcome-description">{config.description}</p>
        )}
        
        <div className="welcome-stats">
          <div className="stat">
            <span className="stat-number">{config.steps.length}</span>
            <span className="stat-label">steps</span>
          </div>
          <div className="stat">
            <span className="stat-number">~{Math.ceil(config.steps.length * 0.5)}</span>
            <span className="stat-label">minutes</span>
          </div>
        </div>
        
        {config.completionReward && (
          <div className="completion-reward">
            <h4>Complete the tutorial to earn:</h4>
            <div className="reward-item">
              <span className="reward-badge">{config.completionReward.badge || '🏆'}</span>
              <div className="reward-text">
                <strong>{config.completionReward.title}</strong>
                <p>{config.completionReward.description}</p>
                {config.completionReward.points && (
                  <span className="reward-points">+{config.completionReward.points} points</span>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="welcome-actions">
          <button className="tutorial-btn primary" onClick={onStart}>
            Start Tutorial
          </button>
          {config.showSkipOption && (
            <button className="tutorial-btn ghost" onClick={onSkip}>
              Skip for now
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Tutorial completion screen
const TutorialCompletion: React.FC<{
  config: TutorialConfig;
  onClose: () => void;
}> = ({ config, onClose }) => {
  const { theme } = useTheme();
  
  return (
    <motion.div
      className={`tutorial-completion ${theme}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <div className="completion-content">
        <div className="completion-celebration">
          <div className="celebration-icon">🎉</div>
          <h2 className="completion-title">Tutorial Complete!</h2>
          <p className="completion-message">
            Great job! You've successfully completed the {config.title} tutorial.
          </p>
        </div>
        
        {config.completionReward && (
          <div className="reward-earned">
            <h3>Rewards Earned</h3>
            <div className="reward-item">
              <span className="reward-badge">{config.completionReward.badge || '🏆'}</span>
              <div className="reward-text">
                <strong>{config.completionReward.title}</strong>
                <p>{config.completionReward.description}</p>
                {config.completionReward.points && (
                  <span className="reward-points">+{config.completionReward.points} points</span>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div className="completion-actions">
          <button className="tutorial-btn primary" onClick={onClose}>
            Continue to Dashboard
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Main onboarding tutorial component
export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  config,
  isVisible,
  onComplete,
  onStepChange,
  className = ''
}) => {
  const { theme } = useTheme();
  const [currentStep, setCurrentStep] = useState(-1); // -1: welcome, -2: completion
  const [completedSteps, setCompletedSteps] = useLocalStorage<string[]>(`tutorial-${config.id}`, []);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showCompletion, setShowCompletion] = useState(false);
  
  // Handle keyboard navigation
  useKeyboard({
    onEscape: () => {
      if (config.showSkipOption) {
        handleSkip();
      }
    },
    onArrowLeft: () => {
      if (currentStep > 0) {
        handlePrevStep();
      }
    },
    onArrowRight: () => {
      if (currentStep >= 0 && currentStep < config.steps.length - 1) {
        handleNextStep();
      }
    },
    onEnter: () => {
      if (currentStep >= 0 && currentStep < config.steps.length - 1) {
        handleNextStep();
      } else if (currentStep === config.steps.length - 1) {
        handleComplete();
      }
    }
  });
  
  // Auto-start if configured
  useEffect(() => {
    if (config.autoStart && isVisible && !completedSteps.includes(config.id)) {
      setShowWelcome(false);
      setCurrentStep(0);
    }
  }, [config.autoStart, config.id, isVisible, completedSteps]);
  
  // Handle step changes
  useEffect(() => {
    if (currentStep >= 0) {
      onStepChange?.(currentStep, config.steps.length);
    }
  }, [currentStep, config.steps.length, onStepChange]);
  
  // Handle tutorial start
  const handleStart = useCallback(() => {
    setShowWelcome(false);
    setCurrentStep(config.persistent && completedSteps.length > 0 ? completedSteps.length : 0);
  }, [config.persistent, completedSteps.length]);
  
  // Handle next step
  const handleNextStep = useCallback(() => {
    const nextStep = currentStep + 1;
    
    // Mark current step as completed
    if (currentStep >= 0) {
      const stepId = config.steps[currentStep].id;
      setCompletedSteps(prev => [...new Set([...prev, stepId])]);
    }
    
    if (nextStep >= config.steps.length) {
      handleComplete();
    } else {
      setCurrentStep(nextStep);
    }
  }, [currentStep, config.steps, setCompletedSteps]);
  
  // Handle previous step
  const handlePrevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);
  
  // Handle skip
  const handleSkip = useCallback(() => {
    onComplete(false);
  }, [onComplete]);
  
  // Handle completion
  const handleComplete = useCallback(() => {
    // Mark tutorial as completed
    setCompletedSteps(prev => [...new Set([...prev, config.id])]);
    setShowCompletion(true);
    setCurrentStep(-2);
  }, [config.id, setCompletedSteps]);
  
  // Handle final close
  const handleClose = useCallback(() => {
    onComplete(true);
  }, [onComplete]);
  
  if (!isVisible) return null;
  
  const currentTutorialStep = currentStep >= 0 ? config.steps[currentStep] : null;
  const targetElement = currentTutorialStep?.target ? 
    document.querySelector(currentTutorialStep.target) : null;
  
  return createPortal(
    <div className={`onboarding-tutorial ${theme} ${className}`}>
      <AnimatePresence mode="wait">
        {/* Welcome screen */}
        {showWelcome && currentStep === -1 && (
          <motion.div key="welcome" className="tutorial-overlay">
            <TutorialBackdrop targetElement={null} onClick={handleSkip} />
            <TutorialWelcome
              config={config}
              onStart={handleStart}
              onSkip={handleSkip}
            />
          </motion.div>
        )}
        
        {/* Tutorial steps */}
        {currentStep >= 0 && currentStep < config.steps.length && (
          <motion.div key={`step-${currentStep}`} className="tutorial-overlay">
            <TutorialBackdrop targetElement={targetElement} onClick={handleSkip} />
            <TutorialStepOverlay
              step={config.steps[currentStep]}
              stepIndex={currentStep}
              totalSteps={config.steps.length}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
              onSkip={handleSkip}
              onComplete={handleComplete}
            />
          </motion.div>
        )}
        
        {/* Completion screen */}
        {showCompletion && currentStep === -2 && (
          <motion.div key="completion" className="tutorial-overlay">
            <TutorialBackdrop targetElement={null} onClick={handleClose} />
            <TutorialCompletion
              config={config}
              onClose={handleClose}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
};

export default OnboardingTutorial;
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useTheme } from '../../hooks/ui/useTheme';
import { useKeyboard } from '../../hooks/ui/useKeyboard';

// Tooltip placement options
export type TooltipPlacement = 
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end'
  | 'auto';

// Tooltip trigger options
export type TooltipTrigger = 'hover' | 'click' | 'focus' | 'manual';

// Tooltip content types
export type TooltipContent = React.ReactNode | (() => React.ReactNode);

// Rich content interface
interface RichTooltipContent {
  title?: string;
  description?: string;
  image?: string;
  actions?: Array<{
    label: string;
    action: () => void;
    primary?: boolean;
    destructive?: boolean;
  }>;
  links?: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
  customContent?: React.ReactNode;
}

interface InteractiveTooltipProps {
  children: React.ReactElement;
  content?: TooltipContent;
  richContent?: RichTooltipContent;
  placement?: TooltipPlacement;
  trigger?: TooltipTrigger | TooltipTrigger[];
  delay?: number;
  hideDelay?: number;
  disabled?: boolean;
  interactive?: boolean;
  showArrow?: boolean;
  maxWidth?: number;
  zIndex?: number;
  className?: string;
  onShow?: () => void;
  onHide?: () => void;
  portal?: boolean;
}

// Position calculation utility
const calculatePosition = (
  triggerRect: DOMRect,
  tooltipRect: DOMRect,
  placement: TooltipPlacement,
  offset = 8
) => {
  const positions: Record<string, { top: number; left: number; placement: string }> = {};
  
  // Calculate all possible positions
  positions.top = {
    top: triggerRect.top - tooltipRect.height - offset,
    left: triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2,
    placement: 'top'
  };
  
  positions['top-start'] = {
    top: triggerRect.top - tooltipRect.height - offset,
    left: triggerRect.left,
    placement: 'top-start'
  };
  
  positions['top-end'] = {
    top: triggerRect.top - tooltipRect.height - offset,
    left: triggerRect.right - tooltipRect.width,
    placement: 'top-end'
  };
  
  positions.bottom = {
    top: triggerRect.bottom + offset,
    left: triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2,
    placement: 'bottom'
  };
  
  positions['bottom-start'] = {
    top: triggerRect.bottom + offset,
    left: triggerRect.left,
    placement: 'bottom-start'
  };
  
  positions['bottom-end'] = {
    top: triggerRect.bottom + offset,
    left: triggerRect.right - tooltipRect.width,
    placement: 'bottom-end'
  };
  
  positions.left = {
    top: triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2,
    left: triggerRect.left - tooltipRect.width - offset,
    placement: 'left'
  };
  
  positions['left-start'] = {
    top: triggerRect.top,
    left: triggerRect.left - tooltipRect.width - offset,
    placement: 'left-start'
  };
  
  positions['left-end'] = {
    top: triggerRect.bottom - tooltipRect.height,
    left: triggerRect.left - tooltipRect.width - offset,
    placement: 'left-end'
  };
  
  positions.right = {
    top: triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2,
    left: triggerRect.right + offset,
    placement: 'right'
  };
  
  positions['right-start'] = {
    top: triggerRect.top,
    left: triggerRect.right + offset,
    placement: 'right-start'
  };
  
  positions['right-end'] = {
    top: triggerRect.bottom - tooltipRect.height,
    left: triggerRect.right + offset,
    placement: 'right-end'
  };

  // Auto placement - find best fit
  if (placement === 'auto') {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    
    const priorities = ['bottom', 'top', 'right', 'left'];
    
    for (const priority of priorities) {
      const pos = positions[priority];
      const inViewport = 
        pos.top >= 0 && 
        pos.left >= 0 && 
        pos.top + tooltipRect.height <= viewport.height &&
        pos.left + tooltipRect.width <= viewport.width;
        
      if (inViewport) {
        return pos;
      }
    }
    
    // Fallback to top if nothing fits
    return positions.top;
  }
  
  return positions[placement] || positions.top;
};

// Tooltip content component
const TooltipContent: React.FC<{
  content?: TooltipContent;
  richContent?: RichTooltipContent;
  onAction?: (action: () => void) => void;
}> = ({ content, richContent, onAction }) => {
  if (richContent) {
    return (
      <div className="tooltip-rich-content">
        {richContent.image && (
          <div className="tooltip-image">
            <img src={richContent.image} alt="" />
          </div>
        )}
        
        <div className="tooltip-text">
          {richContent.title && (
            <h4 className="tooltip-title">{richContent.title}</h4>
          )}
          {richContent.description && (
            <p className="tooltip-description">{richContent.description}</p>
          )}
        </div>
        
        {richContent.customContent && (
          <div className="tooltip-custom-content">
            {richContent.customContent}
          </div>
        )}
        
        {richContent.actions && richContent.actions.length > 0 && (
          <div className="tooltip-actions">
            {richContent.actions.map((action, index) => (
              <button
                key={index}
                className={`tooltip-action ${action.primary ? 'primary' : ''} ${action.destructive ? 'destructive' : ''}`}
                onClick={() => {
                  action.action();
                  onAction?.(action.action);
                }}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
        
        {richContent.links && richContent.links.length > 0 && (
          <div className="tooltip-links">
            {richContent.links.map((link, index) => (
              <a
                key={index}
                href={link.href}
                className="tooltip-link"
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
              >
                {link.label}
                {link.external && ' ↗'}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }
  
  if (typeof content === 'function') {
    return <>{content()}</>;
  }
  
  return <>{content}</>;
};

// Main interactive tooltip component
export const InteractiveTooltip: React.FC<InteractiveTooltipProps> = ({
  children,
  content,
  richContent,
  placement = 'top',
  trigger = 'hover',
  delay = 0,
  hideDelay = 0,
  disabled = false,
  interactive = false,
  showArrow = true,
  maxWidth = 300,
  zIndex = 1000,
  className = '',
  onShow,
  onHide,
  portal = true
}) => {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [actualPlacement, setActualPlacement] = useState(placement);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  const triggerRef = useRef<HTMLElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const showTimeoutRef = useRef<NodeJS.Timeout>();
  const hideTimeoutRef = useRef<NodeJS.Timeout>();
  
  const triggers = Array.isArray(trigger) ? trigger : [trigger];
  
  // Handle keyboard navigation
  useKeyboard({
    onEscape: () => {
      if (isVisible) {
        hideTooltip();
      }
    }
  });

  // Calculate and update position
  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current || !isVisible) return;
    
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    
    const result = calculatePosition(triggerRect, tooltipRect, placement);
    
    setPosition({
      top: result.top + window.scrollY,
      left: result.left + window.scrollX
    });
    setActualPlacement(result.placement);
  }, [isVisible, placement]);

  // Show tooltip
  const showTooltip = useCallback(() => {
    if (disabled) return;
    
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
    }
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    
    showTimeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      onShow?.();
    }, delay);
  }, [disabled, delay, onShow]);

  // Hide tooltip
  const hideTooltip = useCallback(() => {
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
    }
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    
    hideTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      onHide?.();
    }, hideDelay);
  }, [hideDelay, onHide]);

  // Handle trigger events
  const handleMouseEnter = useCallback(() => {
    if (triggers.includes('hover')) {
      showTooltip();
    }
  }, [triggers, showTooltip]);

  const handleMouseLeave = useCallback(() => {
    if (triggers.includes('hover')) {
      hideTooltip();
    }
  }, [triggers, hideTooltip]);

  const handleClick = useCallback(() => {
    if (triggers.includes('click')) {
      if (isVisible) {
        hideTooltip();
      } else {
        showTooltip();
      }
    }
  }, [triggers, isVisible, showTooltip, hideTooltip]);

  const handleFocus = useCallback(() => {
    if (triggers.includes('focus')) {
      showTooltip();
    }
  }, [triggers, showTooltip]);

  const handleBlur = useCallback(() => {
    if (triggers.includes('focus')) {
      hideTooltip();
    }
  }, [triggers, hideTooltip]);

  // Update position when visible
  useEffect(() => {
    if (isVisible) {
      updatePosition();
      
      const handleResize = () => updatePosition();
      const handleScroll = () => updatePosition();
      
      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll, true);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll, true);
      };
    }
  }, [isVisible, updatePosition]);

  // Clone child with event handlers
  const triggerElement = useMemo(() => {
    return React.cloneElement(children, {
      ref: triggerRef,
      onMouseEnter: (e: React.MouseEvent) => {
        children.props.onMouseEnter?.(e);
        handleMouseEnter();
      },
      onMouseLeave: (e: React.MouseEvent) => {
        children.props.onMouseLeave?.(e);
        handleMouseLeave();
      },
      onClick: (e: React.MouseEvent) => {
        children.props.onClick?.(e);
        handleClick();
      },
      onFocus: (e: React.FocusEvent) => {
        children.props.onFocus?.(e);
        handleFocus();
      },
      onBlur: (e: React.FocusEvent) => {
        children.props.onBlur?.(e);
        handleBlur();
      },
      'aria-describedby': isVisible ? 'tooltip' : undefined
    });
  }, [children, isVisible, handleMouseEnter, handleMouseLeave, handleClick, handleFocus, handleBlur]);

  // Tooltip element
  const tooltipElement = (
    <AnimatePresence>
      {isVisible && (content || richContent) && (
        <motion.div
          ref={tooltipRef}
          className={`interactive-tooltip ${theme} ${actualPlacement} ${className}`}
          style={{
            position: 'absolute',
            top: position.top,
            left: position.left,
            maxWidth,
            zIndex
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.15 }}
          onMouseEnter={() => interactive && triggers.includes('hover') && showTooltip()}
          onMouseLeave={() => interactive && triggers.includes('hover') && hideTooltip()}
          role="tooltip"
          id="tooltip"
        >
          {showArrow && <div className="tooltip-arrow" />}
          
          <TooltipContent
            content={content}
            richContent={richContent}
            onAction={hideTooltip}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      {triggerElement}
      {portal ? createPortal(tooltipElement, document.body) : tooltipElement}
    </>
  );
};

export default InteractiveTooltip;
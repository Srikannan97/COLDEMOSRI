import { useEffect, useCallback, useRef } from 'react';

// Key combination interface
interface KeyCombination {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
}

// Keyboard event handlers
interface KeyboardHandlers {
  onEscape?: () => void;
  onEnter?: () => void;
  onSpace?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onTab?: (shiftKey: boolean) => void;
  onBackspace?: () => void;
  onDelete?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onPageUp?: () => void;
  onPageDown?: () => void;
}

// Keyboard shortcut handler
interface ShortcutHandler {
  combination: KeyCombination;
  handler: (event: KeyboardEvent) => void;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  description?: string;
}

// Options for keyboard hook
interface UseKeyboardOptions {
  enabled?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  target?: HTMLElement | Document | null;
}

// Main keyboard hook
export function useKeyboard(
  handlers: KeyboardHandlers,
  options: UseKeyboardOptions = {}
) {
  const {
    enabled = true,
    preventDefault = false,
    stopPropagation = false,
    target
  } = options;
  
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  
  useEffect(() => {
    if (!enabled) return;
    
    const targetElement = target || document;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key, ctrlKey, altKey, shiftKey, metaKey } = event;
      const currentHandlers = handlersRef.current;
      
      let handled = false;
      
      // Handle special keys
      switch (key) {
        case 'Escape':
          if (currentHandlers.onEscape) {
            currentHandlers.onEscape();
            handled = true;
          }
          break;
        case 'Enter':
          if (currentHandlers.onEnter) {
            currentHandlers.onEnter();
            handled = true;
          }
          break;
        case ' ':
        case 'Space':
          if (currentHandlers.onSpace) {
            currentHandlers.onSpace();
            handled = true;
          }
          break;
        case 'ArrowUp':
          if (currentHandlers.onArrowUp) {
            currentHandlers.onArrowUp();
            handled = true;
          }
          break;
        case 'ArrowDown':
          if (currentHandlers.onArrowDown) {
            currentHandlers.onArrowDown();
            handled = true;
          }
          break;
        case 'ArrowLeft':
          if (currentHandlers.onArrowLeft) {
            currentHandlers.onArrowLeft();
            handled = true;
          }
          break;
        case 'ArrowRight':
          if (currentHandlers.onArrowRight) {
            currentHandlers.onArrowRight();
            handled = true;
          }
          break;
        case 'Tab':
          if (currentHandlers.onTab) {
            currentHandlers.onTab(shiftKey);
            handled = true;
          }
          break;
        case 'Backspace':
          if (currentHandlers.onBackspace) {
            currentHandlers.onBackspace();
            handled = true;
          }
          break;
        case 'Delete':
          if (currentHandlers.onDelete) {
            currentHandlers.onDelete();
            handled = true;
          }
          break;
        case 'Home':
          if (currentHandlers.onHome) {
            currentHandlers.onHome();
            handled = true;
          }
          break;
        case 'End':
          if (currentHandlers.onEnd) {
            currentHandlers.onEnd();
            handled = true;
          }
          break;
        case 'PageUp':
          if (currentHandlers.onPageUp) {
            currentHandlers.onPageUp();
            handled = true;
          }
          break;
        case 'PageDown':
          if (currentHandlers.onPageDown) {
            currentHandlers.onPageDown();
            handled = true;
          }
          break;
      }
      
      if (handled) {
        if (preventDefault) event.preventDefault();
        if (stopPropagation) event.stopPropagation();
      }
    };
    
    targetElement.addEventListener('keydown', handleKeyDown);
    
    return () => {
      targetElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, preventDefault, stopPropagation, target]);
}

// Keyboard shortcuts hook
export function useKeyboardShortcuts(
  shortcuts: ShortcutHandler[],
  options: UseKeyboardOptions = {}
) {
  const {
    enabled = true,
    target
  } = options;
  
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;
  
  const matchesCombination = useCallback((event: KeyboardEvent, combination: KeyCombination): boolean => {
    const {
      key,
      ctrlKey = false,
      altKey = false,
      shiftKey = false,
      metaKey = false
    } = combination;
    
    return (
      event.key.toLowerCase() === key.toLowerCase() &&
      event.ctrlKey === ctrlKey &&
      event.altKey === altKey &&
      event.shiftKey === shiftKey &&
      event.metaKey === metaKey
    );
  }, []);
  
  useEffect(() => {
    if (!enabled) return;
    
    const targetElement = target || document;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      const currentShortcuts = shortcutsRef.current;
      
      for (const shortcut of currentShortcuts) {
        if (matchesCombination(event, shortcut.combination)) {
          if (shortcut.preventDefault !== false) {
            event.preventDefault();
          }
          if (shortcut.stopPropagation) {
            event.stopPropagation();
          }
          
          shortcut.handler(event);
          break; // Only handle the first matching shortcut
        }
      }
    };
    
    targetElement.addEventListener('keydown', handleKeyDown);
    
    return () => {
      targetElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, target, matchesCombination]);
}

// Hook for detecting key press state
export function useKeyPress(targetKey: string): boolean {
  const [keyPressed, setKeyPressed] = React.useState(false);
  
  useEffect(() => {
    const downHandler = (event: KeyboardEvent) => {
      if (event.key === targetKey) {
        setKeyPressed(true);
      }
    };
    
    const upHandler = (event: KeyboardEvent) => {
      if (event.key === targetKey) {
        setKeyPressed(false);
      }
    };
    
    // Reset state when component unmounts or key changes
    const resetHandler = () => setKeyPressed(false);
    
    window.addEventListener('keydown', downHandler);
    window.addEventListener('keyup', upHandler);
    window.addEventListener('blur', resetHandler);
    
    return () => {
      window.removeEventListener('keydown', downHandler);
      window.removeEventListener('keyup', upHandler);
      window.removeEventListener('blur', resetHandler);
    };
  }, [targetKey]);
  
  return keyPressed;
}

// Hook for detecting multiple key presses
export function useKeyPresses(targetKeys: string[]): Record<string, boolean> {
  const [keysPressed, setKeysPressed] = React.useState<Record<string, boolean>>(
    targetKeys.reduce((acc, key) => ({ ...acc, [key]: false }), {})
  );
  
  useEffect(() => {
    const downHandler = (event: KeyboardEvent) => {
      if (targetKeys.includes(event.key)) {
        setKeysPressed(prev => ({ ...prev, [event.key]: true }));
      }
    };
    
    const upHandler = (event: KeyboardEvent) => {
      if (targetKeys.includes(event.key)) {
        setKeysPressed(prev => ({ ...prev, [event.key]: false }));
      }
    };
    
    const resetHandler = () => {
      setKeysPressed(targetKeys.reduce((acc, key) => ({ ...acc, [key]: false }), {}));
    };
    
    window.addEventListener('keydown', downHandler);
    window.addEventListener('keyup', upHandler);
    window.addEventListener('blur', resetHandler);
    
    return () => {
      window.removeEventListener('keydown', downHandler);
      window.removeEventListener('keyup', upHandler);
      window.removeEventListener('blur', resetHandler);
    };
  }, [targetKeys]);
  
  return keysPressed;
}

// Focus trap hook for accessibility
export function useFocusTrap(containerRef: React.RefObject<HTMLElement>, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled || !containerRef.current) return;
    
    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      
      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable?.focus();
        }
      }
    };
    
    // Focus first element when trap activates
    firstFocusable?.focus();
    
    container.addEventListener('keydown', handleTabKey);
    
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }, [containerRef, enabled]);
}

// Common keyboard shortcuts for HeartConnect
export const commonShortcuts = {
  // Navigation
  search: { key: 'k', ctrlKey: true },
  searchAlt: { key: 'k', metaKey: true },
  home: { key: 'h', altKey: true },
  dashboard: { key: 'd', altKey: true },
  profile: { key: 'p', altKey: true },
  settings: { key: 's', altKey: true },
  
  // Actions
  save: { key: 's', ctrlKey: true },
  saveAlt: { key: 's', metaKey: true },
  refresh: { key: 'r', ctrlKey: true },
  refreshAlt: { key: 'r', metaKey: true },
  help: { key: '?', shiftKey: true },
  
  // UI
  toggleSidebar: { key: 'b', ctrlKey: true, shiftKey: true },
  toggleTheme: { key: 't', altKey: true },
  focusSearch: { key: '/', shiftKey: false },
  
  // Relationship features
  newMessage: { key: 'm', altKey: true },
  scheduleCoaching: { key: 'c', altKey: true },
  viewGoals: { key: 'g', altKey: true },
  viewProgress: { key: 'r', altKey: true }
};

export default useKeyboard;
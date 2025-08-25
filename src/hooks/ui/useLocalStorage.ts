import { useState, useEffect, useCallback, useRef } from 'react';

// Storage event type
type StorageEventCallback<T> = (newValue: T | null, oldValue: T | null) => void;

// Serialization options
interface SerializationOptions {
  serialize?: (value: any) => string;
  deserialize?: (value: string) => any;
}

// Default serialization functions
const defaultSerialize = (value: any): string => JSON.stringify(value);
const defaultDeserialize = (value: string): any => {
  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn('Failed to deserialize localStorage value:', error);
    return value;
  }
};

// Local storage hook
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  options: SerializationOptions = {}
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { serialize = defaultSerialize, deserialize = defaultDeserialize } = options;
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return defaultValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? deserialize(item) : defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });
  
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, serialize(valueToStore));
        
        // Dispatch custom event for cross-tab synchronization
        window.dispatchEvent(new CustomEvent('local-storage', {
          detail: { key, newValue: valueToStore, oldValue: storedValue }
        }));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, serialize, storedValue]);
  
  const removeValue = useCallback(() => {
    try {
      setStoredValue(defaultValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
        
        // Dispatch custom event for cross-tab synchronization
        window.dispatchEvent(new CustomEvent('local-storage', {
          detail: { key, newValue: null, oldValue: storedValue }
        }));
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, defaultValue, storedValue]);
  
  // Listen for storage changes in other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          const newValue = deserialize(e.newValue);
          setStoredValue(newValue);
        } catch (error) {
          console.warn(`Error parsing localStorage change for key "${key}":`, error);
        }
      }
    };
    
    // Listen for custom storage events (same tab)
    const handleCustomStorageChange = (e: CustomEvent) => {
      if (e.detail.key === key) {
        setStoredValue(e.detail.newValue ?? defaultValue);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('local-storage', handleCustomStorageChange as EventListener);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('local-storage', handleCustomStorageChange as EventListener);
    };
  }, [key, defaultValue, deserialize]);
  
  return [storedValue, setValue, removeValue];
}

// Session storage hook
export function useSessionStorage<T>(
  key: string,
  defaultValue: T,
  options: SerializationOptions = {}
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { serialize = defaultSerialize, deserialize = defaultDeserialize } = options;
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return defaultValue;
    }
    
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? deserialize(item) : defaultValue;
    } catch (error) {
      console.warn(`Error reading sessionStorage key "${key}":`, error);
      return defaultValue;
    }
  });
  
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(key, serialize(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting sessionStorage key "${key}":`, error);
    }
  }, [key, serialize, storedValue]);
  
  const removeValue = useCallback(() => {
    try {
      setStoredValue(defaultValue);
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(key);
      }
    } catch (error) {
      console.warn(`Error removing sessionStorage key "${key}":`, error);
    }
  }, [key, defaultValue]);
  
  return [storedValue, setValue, removeValue];
}

// Storage change listener hook
export function useStorageListener<T>(
  key: string,
  callback: StorageEventCallback<T>,
  storage: 'localStorage' | 'sessionStorage' = 'localStorage'
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.storageArea === window[storage]) {
        try {
          const oldValue = e.oldValue ? JSON.parse(e.oldValue) : null;
          const newValue = e.newValue ? JSON.parse(e.newValue) : null;
          callbackRef.current(newValue, oldValue);
        } catch (error) {
          console.warn(`Error parsing storage change for key "${key}":`, error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, storage]);
}

// Multi-key local storage hook
export function useLocalStorageMap<T extends Record<string, any>>(
  keyMap: { [K in keyof T]: string },
  defaultValues: T
): [T, (key: keyof T, value: T[keyof T]) => void, (key: keyof T) => void, () => void] {
  const [values, setValues] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return defaultValues;
    }
    
    const stored = {} as T;
    Object.entries(keyMap).forEach(([stateKey, storageKey]) => {
      try {
        const item = window.localStorage.getItem(storageKey as string);
        stored[stateKey as keyof T] = item ? JSON.parse(item) : defaultValues[stateKey as keyof T];
      } catch (error) {
        console.warn(`Error reading localStorage key "${storageKey}":`, error);
        stored[stateKey as keyof T] = defaultValues[stateKey as keyof T];
      }
    });
    return stored;
  });
  
  const setValue = useCallback((key: keyof T, value: T[keyof T]) => {
    const storageKey = keyMap[key];
    try {
      setValues(prev => ({ ...prev, [key]: value }));
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(storageKey, JSON.stringify(value));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${storageKey}":`, error);
    }
  }, [keyMap]);
  
  const removeValue = useCallback((key: keyof T) => {
    const storageKey = keyMap[key];
    try {
      setValues(prev => ({ ...prev, [key]: defaultValues[key] }));
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(storageKey);
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${storageKey}":`, error);
    }
  }, [keyMap, defaultValues]);
  
  const clearAll = useCallback(() => {
    try {
      setValues(defaultValues);
      if (typeof window !== 'undefined') {
        Object.values(keyMap).forEach(storageKey => {
          window.localStorage.removeItem(storageKey);
        });
      }
    } catch (error) {
      console.warn('Error clearing localStorage keys:', error);
    }
  }, [keyMap, defaultValues]);
  
  return [values, setValue, removeValue, clearAll];
}

// Storage quota checker
export function useStorageQuota(): {
  used: number;
  available: number;
  percentage: number;
  isNearLimit: boolean;
} {
  const [quota, setQuota] = useState({
    used: 0,
    available: 0,
    percentage: 0,
    isNearLimit: false
  });
  
  useEffect(() => {
    const checkQuota = async () => {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        try {
          const estimate = await navigator.storage.estimate();
          const used = estimate.usage || 0;
          const available = estimate.quota || 0;
          const percentage = available > 0 ? (used / available) * 100 : 0;
          const isNearLimit = percentage > 80;
          
          setQuota({ used, available, percentage, isNearLimit });
        } catch (error) {
          console.warn('Error checking storage quota:', error);
        }
      }
    };
    
    checkQuota();
    
    // Check quota periodically
    const interval = setInterval(checkQuota, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return quota;
}

export default useLocalStorage;
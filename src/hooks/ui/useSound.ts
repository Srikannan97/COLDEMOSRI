import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorage } from './useLocalStorage';

// Sound configuration
interface SoundConfig {
  volume: number;
  muted: boolean;
  playbackRate: number;
  loop: boolean;
  preload: 'auto' | 'metadata' | 'none';
}

// Sound status
interface SoundStatus {
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  duration: number;
  currentTime: number;
}

// Default sound config
const defaultConfig: SoundConfig = {
  volume: 0.7,
  muted: false,
  playbackRate: 1.0,
  loop: false,
  preload: 'metadata'
};

// Audio cache for performance
const audioCache = new Map<string, HTMLAudioElement>();

// Preload audio file
const preloadAudio = (src: string, config: Partial<SoundConfig> = {}): Promise<HTMLAudioElement> => {
  return new Promise((resolve, reject) => {
    if (audioCache.has(src)) {
      resolve(audioCache.get(src)!);
      return;
    }
    
    const audio = new Audio();
    audio.preload = config.preload || 'metadata';
    audio.volume = config.volume || defaultConfig.volume;
    audio.playbackRate = config.playbackRate || defaultConfig.playbackRate;
    audio.muted = config.muted || defaultConfig.muted;
    audio.loop = config.loop || defaultConfig.loop;
    
    const handleLoad = () => {
      audioCache.set(src, audio);
      audio.removeEventListener('canplaythrough', handleLoad);
      audio.removeEventListener('error', handleError);
      resolve(audio);
    };
    
    const handleError = () => {
      audio.removeEventListener('canplaythrough', handleLoad);
      audio.removeEventListener('error', handleError);
      reject(new Error(`Failed to load audio: ${src}`));
    };
    
    audio.addEventListener('canplaythrough', handleLoad);
    audio.addEventListener('error', handleError);
    audio.src = src;
  });
};

// Individual sound hook
export function useSound(
  src: string | null,
  options: Partial<SoundConfig> = {}
) {
  const [config, setConfig] = useState<SoundConfig>({ ...defaultConfig, ...options });
  const [status, setStatus] = useState<SoundStatus>({
    isPlaying: false,
    isLoading: false,
    error: null,
    duration: 0,
    currentTime: 0
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [globalMuted] = useLocalStorage('sound-muted', false);
  const [globalVolume] = useLocalStorage('sound-volume', 0.7);
  
  // Load audio when src changes
  useEffect(() => {
    if (!src) return;
    
    setStatus(prev => ({ ...prev, isLoading: true, error: null }));
    
    preloadAudio(src, config)
      .then(audio => {
        audioRef.current = audio;
        setStatus(prev => ({
          ...prev,
          isLoading: false,
          duration: audio.duration || 0
        }));
      })
      .catch(error => {
        setStatus(prev => ({
          ...prev,
          isLoading: false,
          error: error.message
        }));
      });
  }, [src, config]);
  
  // Update audio properties when config changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.volume = globalMuted ? 0 : (config.volume * globalVolume);
    audio.muted = config.muted || globalMuted;
    audio.playbackRate = config.playbackRate;
    audio.loop = config.loop;
  }, [config, globalMuted, globalVolume]);
  
  // Event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const updateStatus = () => {
      setStatus(prev => ({
        ...prev,
        isPlaying: !audio.paused,
        currentTime: audio.currentTime
      }));
    };
    
    const handleEnd = () => {
      setStatus(prev => ({ ...prev, isPlaying: false, currentTime: 0 }));
    };
    
    const handleError = () => {
      setStatus(prev => ({
        ...prev,
        isPlaying: false,
        error: 'Playback error occurred'
      }));
    };
    
    audio.addEventListener('play', updateStatus);
    audio.addEventListener('pause', updateStatus);
    audio.addEventListener('ended', handleEnd);
    audio.addEventListener('timeupdate', updateStatus);
    audio.addEventListener('error', handleError);
    
    return () => {
      audio.removeEventListener('play', updateStatus);
      audio.removeEventListener('pause', updateStatus);
      audio.removeEventListener('ended', handleEnd);
      audio.removeEventListener('timeupdate', updateStatus);
      audio.removeEventListener('error', handleError);
    };
  }, [audioRef.current]);
  
  // Play sound
  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || status.isPlaying) return;
    
    try {
      await audio.play();
    } catch (error) {
      setStatus(prev => ({
        ...prev,
        error: 'Failed to play audio'
      }));
    }
  }, [status.isPlaying]);
  
  // Pause sound
  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !status.isPlaying) return;
    
    audio.pause();
  }, [status.isPlaying]);
  
  // Stop sound
  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.pause();
    audio.currentTime = 0;
  }, []);
  
  // Seek to time
  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.currentTime = Math.max(0, Math.min(time, audio.duration));
  }, []);
  
  return {
    play,
    pause,
    stop,
    seek,
    status,
    config,
    setConfig: (newConfig: Partial<SoundConfig>) => {
      setConfig(prev => ({ ...prev, ...newConfig }));
    }
  };
}

// Sound manager hook for multiple sounds
export function useSoundManager() {
  const [sounds, setSounds] = useState<Map<string, HTMLAudioElement>>(new Map());
  const [globalConfig, setGlobalConfig] = useLocalStorage('sound-config', defaultConfig);
  const [isEnabled, setIsEnabled] = useLocalStorage('sound-enabled', true);
  
  // Register a sound
  const register = useCallback(async (id: string, src: string, config?: Partial<SoundConfig>) => {
    try {
      const audio = await preloadAudio(src, { ...globalConfig, ...config });
      setSounds(prev => new Map(prev).set(id, audio));
      return audio;
    } catch (error) {
      console.warn(`Failed to register sound "${id}":`, error);
      return null;
    }
  }, [globalConfig]);
  
  // Unregister a sound
  const unregister = useCallback((id: string) => {
    setSounds(prev => {
      const newSounds = new Map(prev);
      const audio = newSounds.get(id);
      if (audio) {
        audio.pause();
        audio.src = '';
      }
      newSounds.delete(id);
      return newSounds;
    });
  }, []);
  
  // Play sound by ID
  const play = useCallback(async (id: string, config?: Partial<SoundConfig>) => {
    if (!isEnabled) return false;
    
    const audio = sounds.get(id);
    if (!audio) {
      console.warn(`Sound "${id}" not found`);
      return false;
    }
    
    // Apply temporary config
    if (config) {
      const originalVolume = audio.volume;
      const originalPlaybackRate = audio.playbackRate;
      const originalLoop = audio.loop;
      
      if (config.volume !== undefined) audio.volume = config.volume;
      if (config.playbackRate !== undefined) audio.playbackRate = config.playbackRate;
      if (config.loop !== undefined) audio.loop = config.loop;
      
      // Reset to original values after playing (if not looping)
      if (!config.loop) {
        audio.addEventListener('ended', () => {
          audio.volume = originalVolume;
          audio.playbackRate = originalPlaybackRate;
          audio.loop = originalLoop;
        }, { once: true });
      }
    }
    
    try {
      // Reset audio to beginning
      audio.currentTime = 0;
      await audio.play();
      return true;
    } catch (error) {
      console.warn(`Failed to play sound "${id}":`, error);
      return false;
    }
  }, [sounds, isEnabled]);
  
  // Stop sound by ID
  const stop = useCallback((id: string) => {
    const audio = sounds.get(id);
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [sounds]);
  
  // Stop all sounds
  const stopAll = useCallback(() => {
    sounds.forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
  }, [sounds]);
  
  // Update global config
  const updateConfig = useCallback((config: Partial<SoundConfig>) => {
    setGlobalConfig(prev => ({ ...prev, ...config }));
    
    // Apply to all registered sounds
    sounds.forEach(audio => {
      if (config.volume !== undefined) {
        audio.volume = globalConfig.muted ? 0 : config.volume;
      }
      if (config.muted !== undefined) {
        audio.muted = config.muted;
      }
      if (config.playbackRate !== undefined) {
        audio.playbackRate = config.playbackRate;
      }
    });
  }, [globalConfig, setGlobalConfig, sounds]);
  
  return {
    register,
    unregister,
    play,
    stop,
    stopAll,
    sounds: Array.from(sounds.keys()),
    config: globalConfig,
    updateConfig,
    isEnabled,
    setEnabled: setIsEnabled
  };
}

// Simple play sound function for one-off sounds
export function playSound(src: string, config?: Partial<SoundConfig>): Promise<boolean> {
  return new Promise(async (resolve) => {
    try {
      const audio = await preloadAudio(src, config);
      audio.currentTime = 0;
      await audio.play();
      
      audio.addEventListener('ended', () => resolve(true), { once: true });
      audio.addEventListener('error', () => resolve(false), { once: true });
    } catch (error) {
      resolve(false);
    }
  });
}

// Predefined sound effects for HeartConnect
export const soundEffects = {
  // UI sounds
  click: '/sounds/ui/click.mp3',
  hover: '/sounds/ui/hover.mp3',
  success: '/sounds/ui/success.mp3',
  error: '/sounds/ui/error.mp3',
  notification: '/sounds/ui/notification.mp3',
  
  // Achievement sounds
  milestone: '/sounds/achievements/milestone.mp3',
  levelUp: '/sounds/achievements/level-up.mp3',
  celebration: '/sounds/achievements/celebration.mp3',
  heartbeat: '/sounds/achievements/heartbeat.mp3',
  
  // Relationship sounds
  connectionMade: '/sounds/relationship/connection.mp3',
  messageReceived: '/sounds/relationship/message.mp3',
  coachingSession: '/sounds/relationship/coaching.mp3',
  goalCompleted: '/sounds/relationship/goal-completed.mp3'
};

export default useSound;
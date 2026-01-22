import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type SoundType = 'correct' | 'incorrect' | 'start' | 'complete' | 'badge' | 'click';

interface SoundContextType {
  isMuted: boolean;
  toggleMute: () => void;
  playSound: (sound: SoundType) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(() => {
    try {
      const savedMuteState = localStorage.getItem('eduSparkMuted');
      return savedMuteState ? JSON.parse(savedMuteState) : false;
    } catch {
      return false;
    }
  });
  
  useEffect(() => {
    try {
        localStorage.setItem('eduSparkMuted', JSON.stringify(isMuted));
    } catch (error) {
        console.error("Could not save mute state:", error);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const playSound = useCallback((sound: SoundType) => {
    // This function is a no-op to prevent errors from missing sound files.
  }, []);

  return (
    <SoundContext.Provider value={{ isMuted, toggleMute, playSound }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSounds = (): SoundContextType => {
  const context = useContext(SoundContext);
  if (context === undefined) {
    throw new Error('useSounds must be used within a SoundProvider');
  }
  return context;
};
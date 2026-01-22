import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserProfile, ProgressData, GameType, Badge } from '../types';
import { ALL_BADGES } from '../badges';

const PROFILES_STORAGE_KEY = 'eduSparkUserProfiles';
const ACTIVE_PROFILE_ID_KEY = 'eduSparkActiveProfileId';

const defaultProgress: ProgressData = {
  totalPoints: 0,
  games: {},
};

interface ProfileContextType {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  login: (name: string, password: string) => boolean;
  logout: () => void;
  createProfile: (data: { name: string; avatarId: string; password: string }) => string;
  updateProfile: (id: string, data: { name: string; avatarId: string }) => void;
  deleteProfile: (id: string, password: string) => boolean;
  updateGameProgress: (gameId: GameType, score: number, totalQuestions: number, options?: { ghostsEaten?: number }) => Badge[];
  resetActiveProfileProgress: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    try {
      const saved = window.localStorage.getItem(PROFILES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch (error) {
      console.error("Could not save profiles:", error);
    }
  }, [profiles]);

  useEffect(() => {
    try {
        if(activeProfileId) {
            window.localStorage.setItem(ACTIVE_PROFILE_ID_KEY, activeProfileId);
        } else {
            window.localStorage.removeItem(ACTIVE_PROFILE_ID_KEY);
        }
    } catch (error) {
      console.error("Could not save active profile ID:", error);
    }
  }, [activeProfileId]);
  
  const activeProfile = profiles.find(p => p.id === activeProfileId) || null;

  const login = useCallback((name: string, password: string): boolean => {
    const profile = profiles.find(p => p.name.toLowerCase() === name.toLowerCase() && p.password === password);
    if (profile) {
        setActiveProfileId(profile.id);
        return true;
    }
    return false;
  }, [profiles]);

  const logout = useCallback(() => {
    setActiveProfileId(null);
  }, []);
  
  const createProfile = useCallback((data: { name: string; avatarId: string; password: string }): string => {
    const newProfile: UserProfile = {
        id: crypto.randomUUID(),
        name: data.name,
        avatarId: data.avatarId,
        password: data.password,
        progress: JSON.parse(JSON.stringify(defaultProgress)),
    };
    setProfiles(prev => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
    return newProfile.id;
  }, []);
  
  const updateProfile = useCallback((id: string, data: { name: string; avatarId: string }) => {
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  }, []);

  const deleteProfile = useCallback((id: string, password: string): boolean => {
    const profileToDelete = profiles.find(p => p.id === id);
    if (profileToDelete && profileToDelete.password === password) {
        setProfiles(prev => prev.filter(p => p.id !== id));
        if (activeProfileId === id) {
            setActiveProfileId(null);
        }
        return true;
    }
    return false;
  }, [profiles, activeProfileId]);
  
  const updateGameProgress = useCallback((gameId: GameType, score: number, totalQuestions: number, options: { ghostsEaten?: number } = {}): Badge[] => {
    if (!activeProfileId) return [];

    let newlyEarnedBadges: Badge[] = [];

    setProfiles(prevProfiles => {
        return prevProfiles.map(profile => {
            if (profile.id !== activeProfileId) return profile;

            const newProfile = JSON.parse(JSON.stringify(profile));
            const pointsEarned = score * 10;
            
            const gameProgress = newProfile.progress.games[gameId] || {
                points: 0,
                correctAnswers: 0,
                totalAttempts: 0,
                badges: [],
                sessionsPlayed: 0,
                ghostsEaten: 0,
            };
            
            gameProgress.sessionsPlayed += 1;
            const oldBadges = new Set(gameProgress.badges);
            
            if (gameId === 'MazeMuncher') {
                gameProgress.points += score; // score is pre-calculated points
                newProfile.progress.totalPoints += score;
                gameProgress.correctAnswers += totalQuestions; // dots eaten
                gameProgress.totalAttempts += totalQuestions;
                gameProgress.ghostsEaten = (gameProgress.ghostsEaten || 0) + (options.ghostsEaten || 0);
            } else {
                 gameProgress.points += pointsEarned;
                 newProfile.progress.totalPoints += pointsEarned;
                 gameProgress.correctAnswers += score;
                 gameProgress.totalAttempts += totalQuestions;
            }
            
            ALL_BADGES
                .filter(badge => badge.game === gameId && !oldBadges.has(badge.id))
                .forEach(badge => {
                    if(badge.condition(gameProgress)) {
                        gameProgress.badges.push(badge.id);
                        newlyEarnedBadges.push(badge);
                    }
                });

            newProfile.progress.games[gameId] = gameProgress;
            
            return newProfile;
        });
    });

    return newlyEarnedBadges;
  }, [activeProfileId]);

  const resetActiveProfileProgress = useCallback(() => {
    if (!activeProfileId) return;
    setProfiles(prev => prev.map(p => {
        if (p.id === activeProfileId) {
            return { ...p, progress: JSON.parse(JSON.stringify(defaultProgress)) };
        }
        return p;
    }));
  }, [activeProfileId]);

  return (
    <ProfileContext.Provider value={{ 
        profiles, 
        activeProfile, 
        login, 
        logout,
        createProfile,
        updateProfile,
        deleteProfile,
        updateGameProgress,
        resetActiveProfileProgress
    }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfiles = (): ProfileContextType => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfiles must be used within a ProfileProvider');
  }
  return context;
};
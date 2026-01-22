import type React from 'react';

export type GameType = 'MathWiz' | 'StorySpeller' | 'WordWeaver' | 'GeoQuest' | 'OnlineSafetyQuest' | 'CyberSleuth' | 'PrivacyProtector' | 'MazeMuncher' | 'CosmicDefender' | 'PixelPython' | 'MazeRunner';
export type Language = 'en' | 'he' | 'ar';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameInfo {
  id: GameType;
  titleKey: string;
  descriptionKey: string;
  icon: React.ReactElement<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  component: React.ComponentType<{ onGameEnd: () => void; color: string; }>;
  tags: string[];
}

export interface MathQuestion {
  problem: string;
  answer: number;
}

export interface StoryChallenge {
  story: string;
  wordToSpell: string;
}

export interface VocabQuestion {
  word: string;
  options: string[];
  correctAnswer: string;
}

export interface GeoQuestion {
  question: string;
  options: string[];
  answer: string;
}

export interface OnlineSafetyQuestion {
  question: string;
  options: string[];
  answer: string;
}

export type MazeData = string[][];

export interface Ghost {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  color: string;
  mode: 'CHASE' | 'FRIGHTENED' | 'EATEN';
  dir: { x: number; y: number };
}

export interface Badge {
  id: string;
  nameKey: string;
  descriptionKey: string;
  icon: React.ReactElement<{ className?: string; style?: React.CSSProperties }>;
  game: GameType;
  condition: (progress: GameProgress) => boolean;
}

export interface GameProgress {
  points: number;
  correctAnswers: number;
  totalAttempts: number;
  badges: string[]; // array of badge ids
  sessionsPlayed: number;
  ghostsEaten?: number;
}

export interface ProgressData {
  totalPoints: number;
  games: {
    [key in GameType]?: GameProgress;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  password: string;
  avatarId: string;
  progress: ProgressData;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}
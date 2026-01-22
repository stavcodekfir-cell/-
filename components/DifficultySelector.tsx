import React from 'react';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import type { Difficulty } from '../types';
import { translations } from '../language/translations';

interface DifficultySelectorProps {
  onSelectDifficulty: (difficulty: Difficulty) => void;
  color: string;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ onSelectDifficulty, color }) => {
  const { t } = useLanguage();
  const { playSound } = useSounds();
  const difficulties: {level: Difficulty, labelKey: keyof typeof translations.en}[] = [
    { level: 'easy', labelKey: 'easy' },
    { level: 'medium', labelKey: 'medium' },
    { level: 'hard', labelKey: 'hard' },
  ];

  const handleSelect = (difficulty: Difficulty) => {
    playSound('click');
    onSelectDifficulty(difficulty);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fade-in-up">
      <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-2 text-center">{t('selectDifficultyTitle')}</h2>
      <p className="text-gray-500 mb-8 text-center">{t('selectDifficultySubtitle')}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-lg">
        {difficulties.map(({ level, labelKey }) => (
          <button
            key={level}
            onClick={() => handleSelect(level)}
            className="group flex flex-col items-center justify-center py-8 px-4 rounded-2xl border-4 border-transparent bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-2 focus:outline-none focus:ring-4"
            style={{'--game-color': color, 'boxShadow': `0 0 0 0 ${color}40`, '--focus-ring-color': color} as React.CSSProperties}
          >
             <span className="text-3xl font-extrabold text-gray-700 group-hover:text-[var(--game-color)] transition-colors duration-300">{t(labelKey)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
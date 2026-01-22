import React from 'react';
import type { GameInfo, GameProgress } from '../types';
import { StarIcon } from './icons/StarIcon';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface GameCardProps {
  game: GameInfo;
  onSelect: (id: GameInfo['id']) => void;
  progress?: GameProgress;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onSelect, progress }) => {
  const { t } = useLanguage();
  const { playSound } = useSounds();
  const progressPercent = progress && progress.totalAttempts > 0 
    ? Math.round((progress.correctAnswers / progress.totalAttempts) * 100) 
    : 0;

  const handleSelect = () => {
    playSound('click');
    onSelect(game.id);
  }

  return (
    <div
      onClick={handleSelect}
      className="group relative cursor-pointer rounded-2xl bg-white p-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 flex flex-col"
      style={{'--game-color': game.color} as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 w-full h-2 rounded-t-2xl bg-[var(--game-color)]"></div>
      <div className="flex flex-col items-center text-center flex-grow">
        <div className="mb-4 rounded-full p-4 bg-[var(--game-color)]/10 text-[var(--game-color)] transition-transform duration-300 group-hover:scale-110">
          {React.cloneElement(game.icon, { className: 'w-12 h-12' })}
        </div>
        <h3 className="text-xl font-bold text-gray-800">{t(game.titleKey as any)}</h3>
        <p className="mt-2 text-sm text-gray-500 flex-grow">{t(game.descriptionKey as any)}</p>
      </div>
       {progress && (
        <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex justify-between items-center mb-2 text-xs font-semibold text-gray-500">
                <span className="font-bold">{t('progress')}</span>
                <span className="font-extrabold text-sm" style={{color: game.color}}>{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                    className="h-3 rounded-full transition-all duration-500" 
                    style={{ width: `${progressPercent}%`, backgroundColor: game.color }}
                ></div>
            </div>
            <div className="flex justify-end items-center mt-2 text-xs font-semibold text-gray-500">
                <StarIcon className="w-4 h-4 text-yellow-400 me-1"/>
                <span>{progress.points} {t('pts')}</span>
            </div>
        </div>
      )}
    </div>
  );
};
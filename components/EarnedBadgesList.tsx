import React from 'react';
import type { Badge } from '../types';
import { useLanguage } from '../language/LanguageContext';
import { GAMES } from '../constants';

interface EarnedBadgesListProps {
  badges: Badge[];
}

export const EarnedBadgesList: React.FC<EarnedBadgesListProps> = ({ badges }) => {
  const { t } = useLanguage();

  if (badges.length === 0) {
    return null;
  }

  return (
    <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
      <h2 className="text-2xl font-bold text-gray-700 mb-4">{t('myBadgesTitle')}</h2>
      <div className="flex gap-4 overflow-x-auto pb-4 horizontal-scrollbar">
        {badges.map(badge => {
          const gameInfo = GAMES.find(g => g.id === badge.game);
          const color = gameInfo?.color || '#9ca3af';

          return (
            <div key={badge.id} className="group relative shrink-0">
              <div className="w-16 h-16 rounded-full p-1" style={{ backgroundColor: color }}>
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                  {React.cloneElement(badge.icon, { className: 'w-8 h-8', style: { color } })}
                </div>
              </div>
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 w-max max-w-xs px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 -translate-x-1/2 left-1/2">
                <p className="font-bold">{t(badge.nameKey as any)}</p>
                <p className="text-gray-300">{t(badge.descriptionKey as any)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

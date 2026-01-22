import React from 'react';
import type { Badge } from '../types';
import { useLanguage } from '../language/LanguageContext';
import { GAMES } from '../constants';

interface BadgeItemProps {
  badge: Badge;
  isEarned: boolean;
}

export const BadgeItem: React.FC<BadgeItemProps> = ({ badge, isEarned }) => {
    const { t } = useLanguage();
    const gameInfo = GAMES.find(g => g.id === badge.game);
    const color = gameInfo?.color || '#9ca3af';

    return (
        <div className="group relative flex flex-col items-center text-center gap-2">
            <div className={`w-24 h-24 rounded-full p-2 transition-all duration-300 ${isEarned ? 'bg-yellow-400' : 'bg-gray-300'}`}>
                <div 
                    className={`w-full h-full bg-white rounded-full flex items-center justify-center transition-all duration-300 ${!isEarned && 'grayscale opacity-60'}`}
                    style={{'--game-color': color} as React.CSSProperties}
                >
                    {React.cloneElement(badge.icon, { className: 'w-12 h-12', style: { color: isEarned ? color : '#a0a0a0' } })}
                </div>
            </div>
            <p className={`font-semibold text-sm w-full break-words ${isEarned ? 'text-gray-800' : 'text-gray-500'}`}>{t(badge.nameKey as any)}</p>

            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 w-56 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 -translate-x-1/2 left-1/2">
                <p className="font-bold text-base">{t(badge.nameKey as any)}</p>
                <p className="text-gray-300 mt-1">{t(badge.descriptionKey as any)}</p>
                <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900"></div>
            </div>
        </div>
    )
}
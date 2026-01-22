import React from 'react';
import { useProfiles } from '../hooks/useProfiles';
import { ALL_BADGES } from '../badges';
import { GAMES } from '../constants';
import { useLanguage } from '../language/LanguageContext';
import { BadgeItem } from './BadgeItem';
import { CloseIcon } from './icons/CloseIcon';
import { useSounds } from '../hooks/useSounds';

export const BadgeCollectionScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { activeProfile } = useProfiles();
    const { t } = useLanguage();
    const { playSound } = useSounds();

    if (!activeProfile) {
        return null;
    }

    const earnedBadgeIds = new Set(
        Object.values(activeProfile.progress.games).flatMap(game => game?.badges || [])
    );

    const handleClose = () => {
        playSound('click');
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={handleClose}>
            <div 
                className="bg-gray-50 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-fade-in-up"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="p-4 border-b flex justify-between items-center shrink-0">
                    <h2 className="text-2xl font-bold text-gray-800">{t('myBadgesTitle')}</h2>
                    <button 
                        onClick={handleClose} 
                        className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors"
                        aria-label="Close"
                    >
                        <CloseIcon />
                    </button>
                </header>
                <main className="p-6 overflow-y-auto">
                    {GAMES.map(game => (
                        <div key={game.id} className="mb-8 last:mb-0">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full" style={{ backgroundColor: `${game.color}20` }}>
                                    {React.cloneElement(game.icon, { className: 'w-6 h-6', style: { color: game.color }})}
                                </div>
                                <h3 className="text-xl font-bold text-gray-700">{t(game.titleKey as any)}</h3>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mt-4">
                                {ALL_BADGES.filter(b => b.game === game.id).map(badge => (
                                    <BadgeItem key={badge.id} badge={badge} isEarned={earnedBadgeIds.has(badge.id)} />
                                ))}
                            </div>
                        </div>
                    ))}
                </main>
            </div>
        </div>
    )
}
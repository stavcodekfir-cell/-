import React, { useEffect } from 'react';
import type { Badge } from '../types';
import { NewBadgeAlert } from './NewBadgeAlert';
import { TrophyIcon } from './icons/TrophyIcon';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface GameCompletionScreenProps {
  score: number;
  totalQuestions: number;
  pointsEarned: number;
  newBadges: Badge[];
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  color: string;
}

export const GameCompletionScreen: React.FC<GameCompletionScreenProps> = ({
  score,
  totalQuestions,
  pointsEarned,
  newBadges,
  onPlayAgain,
  onBackToMenu,
  color,
}) => {
  const { t } = useLanguage();
  const { playSound } = useSounds();

  useEffect(() => {
    playSound('complete');

    // Trigger celebratory confetti
    if (typeof confetti === 'function') {
      const duration = 2 * 1000;
      const end = Date.now() + duration;

      (function frame() {
        // launch a few confetti from the left edge
        confetti({
          particleCount: 7,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: [color, '#FFC700', '#FFFFFF']
        });
        // and launch a few from the right edge
        confetti({
          particleCount: 7,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: [color, '#FFC700', '#FFFFFF']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
    
    // Add a slight delay for the badge sound to make it stand out
    const timer = setTimeout(() => {
        if (newBadges.length > 0) {
            playSound('badge');
        }
    }, 500);

    return () => clearTimeout(timer);
  }, [newBadges.length, playSound, color]);

  const handlePlayAgain = () => {
    playSound('click');
    onPlayAgain();
  }

  const handleBackToMenu = () => {
    playSound('click');
    onBackToMenu();
  }

  return (
    <div className="text-center flex flex-col items-center justify-center h-full max-w-lg mx-auto p-4 animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full">
        <TrophyIcon className="w-20 h-20 mx-auto mb-4" style={{ color }} />
        <h2 className="text-4xl font-extrabold text-gray-800 mb-2">
          {score === totalQuestions ? t('completionPerfect') : t('completionGreatEffort')}
        </h2>
        <p className="text-xl text-gray-600 mb-6">
          {t('completionScore', { score, total: totalQuestions })}
        </p>

        <div className="bg-gray-100 rounded-lg p-4 mb-6">
          <p className="text-2xl font-bold" style={{ color }}>
            +{pointsEarned} {t('points')}
          </p>
        </div>
        
        {newBadges.length > 0 && (
          <div className="space-y-3 mb-8">
            {newBadges.map((badge, index) => (
              <NewBadgeAlert key={index} badge={badge} />
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 justify-center">
          <button onClick={handlePlayAgain} className="w-full px-6 py-3 bg-white text-gray-700 rounded-lg shadow-md font-semibold hover:bg-gray-100 transition-all border border-gray-200">
            {t('playAgain')}
          </button>
          <button onClick={handleBackToMenu} className="w-full px-6 py-3 rounded-lg shadow-md text-white font-semibold transition-transform hover:scale-105" style={{ backgroundColor: color }}>
            {t('backToMenu')}
          </button>
        </div>
      </div>
    </div>
  );
};
import React from 'react';
import { useProfiles } from '../hooks/useProfiles';
import { StarIcon } from './icons/StarIcon';
import { BadgeIcon } from './icons/BadgeIcon';
import { useLanguage } from '../language/LanguageContext';
import { Avatar } from './Avatar';
import { SettingsIcon } from './icons/SettingsIcon';
import { useSounds } from '../hooks/useSounds';
import { LogOutIcon } from './icons/LogOutIcon';

interface ProfileHeaderProps {
    onBadgesClick: () => void;
    onSettingsClick: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ onBadgesClick, onSettingsClick }) => {
  const { activeProfile, logout } = useProfiles();
  const { t } = useLanguage();
  const { playSound } = useSounds();

  if (!activeProfile) return null;

  const totalBadges = Object.values(activeProfile.progress.games).reduce(
    (acc, game) => acc + (game?.badges?.length || 0),
    0
  );
  
  const handleLogout = () => {
    playSound('click');
    logout();
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center bg-white/70 backdrop-blur-sm rounded-full shadow-md pr-4">
        <div className="w-12 h-12 p-1">
          <Avatar avatarId={activeProfile.avatarId} />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-sm font-bold text-gray-800 leading-tight">{activeProfile.name}</span>
          <div className="flex items-center gap-3">
              <div className="flex items-center text-xs text-gray-600">
                <StarIcon className="w-3 h-3 text-yellow-500 mr-1" />
                <span className="font-semibold">{activeProfile.progress.totalPoints}</span>
              </div>
              <button onClick={onBadgesClick} className="flex items-center text-xs text-gray-600 hover:text-blue-600">
                <BadgeIcon className="w-3 h-3 text-blue-500 mr-1" />
                <span className="font-semibold">{totalBadges}</span>
              </button>
          </div>
        </div>
      </div>
      <button 
        onClick={handleLogout}
        className="p-3 rounded-full bg-white/70 backdrop-blur-sm shadow-md text-gray-600 hover:bg-gray-200 transition-colors"
        aria-label={t('logout')}
        title={t('logout')}
      >
        <LogOutIcon className="w-6 h-6" />
      </button>
      <button 
        onClick={onSettingsClick}
        className="p-3 rounded-full bg-white/70 backdrop-blur-sm shadow-md text-gray-600 hover:bg-gray-200 transition-colors"
        aria-label={t('settings')}
        title={t('settings')}
      >
        <SettingsIcon className="w-6 h-6" />
      </button>
    </div>
  );
};
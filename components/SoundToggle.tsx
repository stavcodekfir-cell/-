import React from 'react';
import { useSounds } from '../hooks/useSounds';
import { SoundOnIcon } from './icons/SoundOnIcon';
import { SoundOffIcon } from './icons/SoundOffIcon';

export const SoundToggle: React.FC = () => {
  const { isMuted, toggleMute } = useSounds();

  const handleToggle = () => {
    toggleMute();
  }

  return (
    <button
      onClick={handleToggle}
      className="p-2 rounded-full bg-white/70 backdrop-blur-sm shadow-md text-gray-600 hover:bg-gray-200 transition-colors"
      aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
    >
      {isMuted ? <SoundOffIcon className="w-6 h-6" /> : <SoundOnIcon className="w-6 h-6" />}
    </button>
  );
};
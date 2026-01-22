import React from 'react';
import { ALL_AVATARS } from '../constants/avatars';

interface AvatarProps {
  avatarId: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ avatarId, className }) => {
  // Handle AI-generated avatars (base64 strings)
  if (avatarId.startsWith('data:image/')) {
    return (
      <img 
        src={avatarId} 
        alt="User-generated avatar" 
        className={`w-full h-full object-cover rounded-full ${className || ''}`} 
      />
    );
  }

  // Handle pre-defined avatars
  const avatar = ALL_AVATARS.find(a => a.id === avatarId);
  
  if (!avatar) {
    return <div className={`w-full h-full rounded-full bg-gray-200 ${className || ''}`} />;
  }

  const AvatarComponent = avatar.component;
  return <AvatarComponent className={className} />;
};
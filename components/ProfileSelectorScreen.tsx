import React from 'react';
import { useProfiles } from '../hooks/useProfiles';
import type { UserProfile } from '../types';
import { useLanguage } from '../language/LanguageContext';
import { SparklesIcon } from './icons/SparklesIcon';
import { Avatar } from './Avatar';
import { useSounds } from '../hooks/useSounds';
import { EditIcon } from './icons/EditIcon';

interface ProfileCardProps {
    profile: UserProfile;
    onSelect: (id: string) => void;
    onEdit: (profile: UserProfile) => void;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ profile, onSelect, onEdit }) => {
    const { playSound } = useSounds();
    
    const handleSelect = () => {
        playSound('click');
        onSelect(profile.id);
    }
    
    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        playSound('click');
        onEdit(profile);
    }

    return (
        <div 
            onClick={handleSelect}
            className="group relative flex flex-col items-center p-6 bg-white rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2"
        >
            <div className="w-24 h-24 mb-4 transition-transform duration-300 group-hover:scale-110">
                <Avatar avatarId={profile.avatarId} />
            </div>
            <h3 className="text-xl font-bold text-gray-800">{profile.name}</h3>
            <button 
                onClick={handleEdit}
                className="absolute top-3 right-3 p-2 rounded-full bg-gray-100 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200"
                aria-label="Edit Profile"
            >
                <EditIcon className="w-5 h-5" />
            </button>
        </div>
    );
};


interface ProfileSelectorScreenProps {
  onProfileSelected: (id: string) => void;
  onCreateNew: () => void;
  onEditProfile: (profile: UserProfile) => void;
}

export const ProfileSelectorScreen: React.FC<ProfileSelectorScreenProps> = ({ onProfileSelected, onCreateNew, onEditProfile }) => {
  const { profiles } = useProfiles();
  const { t } = useLanguage();
  const { playSound } = useSounds();
  
  const handleCreate = () => {
    playSound('click');
    onCreateNew();
  }

  return (
    <div className="min-h-screen bg-gray-50 from-cyan-50 to-blue-100 bg-gradient-to-br flex flex-col items-center justify-center p-4">
      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 inline-flex items-center">
          <SparklesIcon className="w-10 h-10 text-yellow-400 mx-3" />
          {t('selectProfileTitle')}
          <SparklesIcon className="w-10 h-10 text-yellow-400 mx-3" />
        </h1>
        <p className="mt-2 text-lg text-gray-600">{t('selectProfileSubtitle')}</p>
      </header>
      
      <main className="w-full max-w-4xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mb-8">
          {profiles.map(profile => (
            <ProfileCard key={profile.id} profile={profile} onSelect={onProfileSelected} onEdit={onEditProfile} />
          ))}
        </div>
        
        <div className="text-center">
          <button 
            onClick={handleCreate}
            className="px-8 py-4 bg-blue-500 text-white font-bold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 hover:bg-blue-600"
          >
            {t('createNewProfile')}
          </button>
        </div>
      </main>
    </div>
  );
};
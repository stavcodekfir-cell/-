import React from 'react';
import { useLanguage } from '../language/LanguageContext';
import { LanguageIcon } from './icons/LanguageIcon';
import type { Language } from '../types';
import { useSounds } from '../hooks/useSounds';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const { playSound } = useSounds();

  const handleLanguageChange = (lang: Language) => {
    playSound('click');
    setLanguage(lang);
  };

  return (
    <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm rounded-full shadow-md p-1">
      <button 
        onClick={() => handleLanguageChange('en')}
        className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-300 ${language === 'en' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
      >
        EN
      </button>
      <button 
        onClick={() => handleLanguageChange('he')}
        className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-300 ${language === 'he' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
      >
        עב
      </button>
       <button 
        onClick={() => handleLanguageChange('ar')}
        className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-300 ${language === 'ar' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
      >
        AR
      </button>
    </div>
  );
};
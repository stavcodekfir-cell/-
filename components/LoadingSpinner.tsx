import React from 'react';
import { useLanguage } from '../language/LanguageContext';

export const LoadingSpinner: React.FC<{color: string}> = ({ color }) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div 
            className="w-16 h-16 border-8 rounded-full border-t-transparent animate-spin"
            style={{borderColor: `${color}40`, borderTopColor: color}}
        >
        </div>
        <p className="text-lg font-semibold text-gray-600">{t('generatingChallenge')}</p>
    </div>
  );
};
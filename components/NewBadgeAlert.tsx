import React from 'react';
import type { Badge } from '../types';
import { useLanguage } from '../language/LanguageContext';

interface NewBadgeAlertProps {
  badge: Badge;
}

export const NewBadgeAlert: React.FC<NewBadgeAlertProps> = ({ badge }) => {
  const { t } = useLanguage();
  return (
    <div className="animate-fade-in-up flex items-center p-3 bg-yellow-100 border-2 border-yellow-300 rounded-lg shadow-lg">
      <div className="text-yellow-500">{React.cloneElement(badge.icon, { className: 'w-10 h-10' })}</div>
      <div className="mx-4 text-left">
        <h4 className="font-bold text-yellow-800">{t('badgeUnlocked')}</h4>
        <p className="text-sm text-yellow-700">{t(badge.nameKey as any)}</p>
      </div>
    </div>
  );
};

// Add keyframes to index.html or a global CSS file if needed:
/*
@keyframes fade-in-up {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  animation: fade-in-up 0.5s ease-out forwards;
}
*/
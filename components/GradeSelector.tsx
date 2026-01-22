import React from 'react';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface GradeSelectorProps {
  onSelectGrade: (grade: number) => void;
  color: string;
}

export const GradeSelector: React.FC<GradeSelectorProps> = ({ onSelectGrade, color }) => {
  const { t } = useLanguage();
  const { playSound } = useSounds();
  const grades = [2, 3, 4, 5, 6];

  const handleSelect = (grade: number) => {
    playSound('click');
    onSelectGrade(grade);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-2 text-center">{t('selectGradeTitle')}</h2>
      <p className="text-gray-500 mb-8 text-center">{t('selectGradeSubtitle')}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {grades.map((grade) => (
          <button
            key={grade}
            onClick={() => handleSelect(grade)}
            className="group flex flex-col items-center justify-center p-6 rounded-2xl border-4 border-transparent bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            style={{'--game-color': color} as React.CSSProperties}
          >
             <span className="text-5xl font-extrabold text-gray-700 group-hover:text-[var(--game-color)] transition-colors duration-300">{grade}</span>
             <span className="text-sm font-semibold text-gray-500 mt-1">{t('grade')}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
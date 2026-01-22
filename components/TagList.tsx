import React from 'react';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface TagListProps {
  tags: string[];
  selectedTag: string;
  onSelectTag: (tag: string) => void;
}

export const TagList: React.FC<TagListProps> = ({ tags, selectedTag, onSelectTag }) => {
  const { t } = useLanguage();
  const { playSound } = useSounds();

  const handleTagClick = (tag: string) => {
    playSound('click');
    onSelectTag(tag);
  };

  const allTags = ['All', ...tags];

  return (
    <div className="flex flex-wrap justify-center gap-2 mb-8 animate-fade-in-up">
      {allTags.map((tag) => {
        const tagKey = `tag${tag}` as any;
        const isActive = tag === selectedTag;
        return (
          <button
            key={tag}
            onClick={() => handleTagClick(tag)}
            className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 transform hover:scale-105 ${
              isActive
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-200 hover:text-gray-800 shadow-sm'
            }`}
          >
            {t(tagKey)}
          </button>
        );
      })}
    </div>
  );
};
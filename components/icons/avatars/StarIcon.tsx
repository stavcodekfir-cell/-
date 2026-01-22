import React from 'react';

export const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,10 61,35 90,35 68,55 78,85 50,65 22,85 32,55 10,35 39,35" fill="#ffe277" />
    </svg>
);
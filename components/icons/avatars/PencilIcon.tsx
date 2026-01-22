import React from 'react';

export const PencilIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(45 50 50)">
            <rect x="40" y="10" width="20" height="70" rx="5" fill="#f7d06f" />
            <polygon points="40,80 60,80 50,95" fill="#5c3e3e" />
            <rect x="40" y="10" width="20" height="10" fill="#e8a8a8" />
        </g>
    </svg>
);
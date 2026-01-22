import React from 'react';

export const RocketIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-45 50 50)">
            <path d="M 50 10 L 65 30 L 65 70 L 35 70 L 35 30 Z" fill="#d0d0d0" />
            <polygon points="50,5 30,30 70,30" fill="#e57373" />
            <rect x="42" y="70" width="16" height="15" fill="#f0a5a2" />
            <path d="M 35 70 L 25 85 L 35 80 Z" fill="#f0a5a2" />
            <path d="M 65 70 L 75 85 L 65 80 Z" fill="#f0a5a2" />
            <circle cx="50" cy="45" r="8" fill="#a4c2f4" stroke="white" strokeWidth="2" />
        </g>
    </svg>
);
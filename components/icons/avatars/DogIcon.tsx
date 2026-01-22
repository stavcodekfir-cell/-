import React from 'react';

export const DogIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <g>
            <circle cx="50" cy="50" r="35" fill="#d2a679" />
            <circle cx="35" cy="45" r="5" fill="#4a2e2e" />
            <circle cx="65" cy="45" r="5" fill="#4a2e2e" />
            <path d="M 50 60 Q 50 70 55 70" fill="none" stroke="#4a2e2e" strokeWidth="3" strokeLinecap="round" />
            <path d="M 50 60 Q 50 70 45 70" fill="none" stroke="#4a2e2e" strokeWidth="3" strokeLinecap="round" />
            <path d="M 50 55 L 50 65" fill="none" stroke="#4a2e2e" strokeWidth="3" strokeLinecap="round" />
            <path d="M 20 50 C 30 80, 20 85, 25 60" fill="#d2a679" stroke="#4a2e2e" strokeWidth="2"/>
            <path d="M 80 50 C 70 80, 80 85, 75 60" fill="#d2a679" stroke="#4a2e2e" strokeWidth="2"/>
        </g>
    </svg>
);
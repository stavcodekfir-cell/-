import React from 'react';

export const CatIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <g>
            <circle cx="50" cy="50" r="40" fill="#f0a5a2" />
            <path d="M 40 30 A 20 20 0 0 1 60 30" fill="none" stroke="#5c3e3e" strokeWidth="4" />
            <path d="M 30 50 A 20 20 0 0 0 70 50" fill="none" stroke="#5c3e3e" strokeWidth="4" />
            <circle cx="38" cy="45" r="5" fill="#5c3e3e" />
            <circle cx="62" cy="45" r="5" fill="#5c3e3e" />
            <path d="M 50 55 Q 50 65 55 65" fill="none" stroke="#5c3e3e" strokeWidth="3" strokeLinecap="round" />
            <path d="M 50 55 Q 50 65 45 65" fill="none" stroke="#5c3e3e" strokeWidth="3" strokeLinecap="round" />
            <polygon points="30,20 40,35 20,35" fill="#f0a5a2" stroke="#5c3e3e" strokeWidth="2" />
            <polygon points="70,20 60,35 80,35" fill="#f0a5a2" stroke="#5c3e3e" strokeWidth="2" />
        </g>
    </svg>
);
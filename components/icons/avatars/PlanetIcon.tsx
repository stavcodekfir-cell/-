import React from 'react';

export const PlanetIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
        <g>
            <circle cx="50" cy="50" r="30" fill="#7da2d9" />
            <ellipse cx="50" cy="50" rx="45" ry="15" fill="none" stroke="#a4c2f4" strokeWidth="5" />
            <circle cx="40" cy="40" r="5" fill="#a4c2f4" />
        </g>
    </svg>
);
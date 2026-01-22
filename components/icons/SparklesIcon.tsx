
import React from 'react';

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5L12 2z"/>
        <path d="M4.5 4.5l3 3"/>
        <path d="M16.5 4.5l-3 3"/>
        <path d="M4.5 16.5l3-3"/>
        <path d="M16.5 16.5l-3-3"/>
    </svg>
);

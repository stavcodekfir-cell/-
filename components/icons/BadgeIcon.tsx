import React from 'react';

export const BadgeIcon: React.FC<{ className?: string }> = ({ className }) => (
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
    <path d="M3.85 8.62a4 4 0 0 1 4.78-4.78l1.41 1.41a2 2 0 0 0 2.82 0l1.41-1.41a4 4 0 1 1 4.78 4.78l-1.41 1.41a2 2 0 0 0 0 2.82l1.41 1.41a4 4 0 1 1-4.78 4.78l-1.41-1.41a2 2 0 0 0-2.82 0l-1.41 1.41a4 4 0 1 1-4.78-4.78l1.41-1.41a2 2 0 0 0 0-2.82l-1.41-1.41z"></path>
  </svg>
);

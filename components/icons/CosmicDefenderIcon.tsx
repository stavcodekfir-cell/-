import React from 'react';

export const CosmicDefenderIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <path d="M12 2L8 10h8L12 2z" />
    <path d="M18 14H6l-4 8h20l-4-8z" />
    <path d="M14 10h-4" />
  </svg>
);
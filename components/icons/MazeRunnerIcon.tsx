import React from 'react';

export const MazeRunnerIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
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
    <path d="M3 3h18v18H3z" />
    <path d="M15 3v6" />
    <path d="M15 15v6" />
    <path d="M9 3v6" />
    <path d="M9 15v6" />
    <path d="M3 9h6" />
    <path d="M15 9h6" />
    <path d="M3 15h6" />
    <path d="M15 15h6" />
    <circle cx="12" cy="12" r="1" />
  </svg>
);
import React from 'react';

export const PixelPythonIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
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
    <path d="M10 13a3 3 0 0 0-3-3H4a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h3a3 3 0 0 0 3-3v-1" />
    <path d="M14 11a3 3 0 0 1 3-3h3a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3" />
    <path d="M10.99 11.5 7 15" />
    <path d="M14 14.5V17a3 3 0 0 1-3 3h-1" />
  </svg>
);

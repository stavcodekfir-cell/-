import React from 'react';

export const GhostIcon: React.FC<{ color?: string, frightened?: boolean }> = ({ color = '#FF0000', frightened = false }) => {
    const bodyColor = frightened ? '#2563EB' : color;
    const eyeColor = frightened ? '#FFFFFF' : '#FFFFFF';
    const pupilColor = frightened ? '#000000' : '#000000';

    return (
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
            <path d="M14 2.5C9.58172 2.5 6 6.08172 6 10.5V17C6 17 6 25.5 14 25.5C22 25.5 22 17 22 17V10.5C22 6.08172 18.4183 2.5 14 2.5Z" fill={bodyColor} />
            
            <circle cx="11" cy="12" r="2.5" fill={eyeColor} />
            <circle cx="17" cy="12" r="2.5" fill={eyeColor} />
            
            {!frightened && <>
              <circle cx="11.5" cy="12.5" r="1" fill={pupilColor} />
              <circle cx="17.5" cy="12.5" r="1" fill={pupilColor} />
            </>}
            
            {frightened && <>
               <path d="M10 13 L12 11" stroke={pupilColor} strokeWidth="1" strokeLinecap="round" />
               <path d="M16 13 L18 11" stroke={pupilColor} strokeWidth="1" strokeLinecap="round" />
            </>}
        </svg>
    );
};
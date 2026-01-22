import React from 'react';

export const MazeSkeleton: React.FC<{ color: string }> = ({ color }) => {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center p-4 animate-pulse">
      {/* Header Skeleton */}
      <div className="w-full flex justify-between items-center bg-gray-200 p-3 rounded-xl mb-4 h-14"></div>

      {/* Maze Grid Skeleton */}
      <div className="w-full bg-gray-200 p-2 rounded-lg" style={{aspectRatio: '1/1'}}>
        <div className="grid grid-cols-8 grid-rows-8 gap-1 w-full h-full">
          {Array.from({ length: 64 }).map((_, i) => (
            <div key={i} className="bg-gray-300 rounded-sm"></div>
          ))}
        </div>
      </div>
       
       {/* D-Pad Skeleton */}
        <div className="mt-6 grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48">
            <div className="col-start-2 row-start-1 flex justify-center items-center">
                <div className="w-14 h-14 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="col-start-1 row-start-2 flex justify-center items-center">
                <div className="w-14 h-14 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="col-start-3 row-start-2 flex justify-center items-center">
                <div className="w-14 h-14 bg-gray-200 rounded-lg"></div>
            </div>
            <div className="col-start-2 row-start-3 flex justify-center items-center">
                <div className="w-14 h-14 bg-gray-200 rounded-lg"></div>
            </div>
        </div>
    </div>
  );
};
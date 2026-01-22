import React from 'react';

export const MultipleChoiceSkeleton: React.FC<{ color: string }> = ({ color }) => {
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center p-4 animate-pulse">
      {/* Progress Bar Skeleton */}
      <div className="w-full mb-4">
        <div className="flex justify-between mb-2">
          <div className="h-6 w-28 bg-gray-200 rounded"></div>
          <div className="h-6 w-20 bg-gray-200 rounded"></div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4"></div>
      </div>

      {/* Main Content Skeleton */}
      <div className="w-full bg-white p-8 rounded-2xl shadow-lg text-center">
        <div className="space-y-4 mb-8 inline-block">
            <div className="h-6 w-96 max-w-full bg-gray-200 rounded"></div>
            <div className="h-6 w-80 max-w-full bg-gray-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-16 bg-gray-200 rounded-lg"></div>
          <div className="h-16 bg-gray-200 rounded-lg"></div>
          <div className="h-16 bg-gray-200 rounded-lg"></div>
          <div className="h-16 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
};

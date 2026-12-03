import React from 'react';

interface LoadingSkeletonProps {
  rows?: number;
  variant?: 'cards' | 'table' | 'dashboard';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  rows = 4,
  variant = 'cards',
}) => {
  if (variant === 'dashboard') {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-[#E5EDE9]/70 dark:bg-[#0A3D31]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-80 rounded-2xl bg-[#E5EDE9]/70 dark:bg-[#0A3D31]" />
          <div className="lg:col-span-4 h-80 rounded-2xl bg-[#E5EDE9]/70 dark:bg-[#0A3D31]" />
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="bento-card p-4 space-y-3 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-[#EDF4F0] dark:bg-[#062C23]" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-40 rounded-2xl bg-[#E5EDE9]/70 dark:bg-[#0A3D31]" />
      ))}
    </div>
  );
};

import React from 'react';

export default function Skeleton({ className = '', variant = 'rect' }) {
  const base = 'animate-pulse bg-[#E2E8F0]/70 dark:bg-[#1E293B]';
  const variants = {
    rect: 'rounded-lg',
    circle: 'rounded-full',
    text: 'rounded h-4 w-full',
  };

  return <div className={`${base} ${variants[variant] || variants.rect} ${className}`} />;
}

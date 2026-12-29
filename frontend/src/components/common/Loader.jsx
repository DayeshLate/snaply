import React from 'react';

export default function Loader({ text = 'Loading...', size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-7 h-7 border-2',
    lg: 'w-10 h-10 border-[2.5px]',
  };

  return (
    <div className={`flex flex-col items-center justify-center p-8 gap-3 text-[#64748B] dark:text-[#64748B] ${className}`}>
      <div
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full border-[#E2E8F0] dark:border-[#1E293B] border-t-[#0F172A] dark:border-t-[#F8FAFC] animate-spin`}
      />
      {text && <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">{text}</p>}
    </div>
  );
}

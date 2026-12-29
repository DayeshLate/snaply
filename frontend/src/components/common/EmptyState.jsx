import React from 'react';
import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-12 text-center rounded-lg border border-dashed border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9]/40 dark:bg-[#111827]/50 ${className}`}
    >
      {Icon && (
        <Icon className="w-7 h-7 text-[#64748B] dark:text-[#64748B] mb-3" strokeWidth={1.5} />
      )}
      <h3 className="font-display text-lg font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] max-w-sm mb-5 leading-relaxed">
          {description}
        </p>
      )}
      {actionText && onAction && (
        <Button onClick={onAction} variant="primary" size="md">
          {actionText}
        </Button>
      )}
    </div>
  );
}

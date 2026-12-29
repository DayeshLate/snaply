import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  icon: Icon,
  onClick,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D72C8] disabled:opacity-45 disabled:cursor-not-allowed select-none cursor-pointer whitespace-nowrap shrink-0';

  const variants = {
    primary:
      'bg-[#1D72C8] text-white hover:bg-[#155BA3] dark:bg-[#0284C7] dark:hover:bg-[#0EA5E9] shadow-[0_1px_2px_rgba(15,23,42,0.12)] border border-transparent',
    dark:
      'bg-[#0F172A] text-white hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0] border border-transparent',
    secondary:
      'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155] border border-[#E2E8F0] dark:border-[#334155]',
    outline:
      'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
    accent:
      'bg-[#0284C7] text-white hover:bg-[#0369A1] border border-transparent',
    danger:
      'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent',
    ghost:
      'bg-transparent text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] border border-transparent',
    gradient:
      'bg-[#1D72C8] text-white hover:bg-[#155BA3] shadow-[0_1px_2px_rgba(15,23,42,0.12)] border border-transparent',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-8',
    md: 'text-sm px-4 py-2 gap-2 h-10',
    lg: 'text-sm px-6 py-2.5 gap-2 h-11',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          {children}
        </>
      )}
    </button>
  );
}

import React, { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    icon: Icon,
    type = 'text',
    className = '',
    required = false,
    id,
    ...props
  },
  ref
) {
  const reactId = useId();
  const inputId = id || props.name || reactId;

  return (
    <div className="w-full flex flex-col gap-1.5 text-left">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0] flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-[#DC2626] ml-0.5">*</span>}
          </span>
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 text-[#64748B] dark:text-[#94A3B8] pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`w-full h-10 rounded-lg bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] dark:placeholder-[#64748B] text-sm transition-colors duration-150 border focus:outline-none focus:border-[#1D72C8] focus:ring-2 focus:ring-[#1D72C8]/15 dark:focus:border-[#38BDF8] dark:focus:ring-[#38BDF8]/15 disabled:bg-[#F1F5F9] dark:disabled:bg-[#1E293B] disabled:cursor-not-allowed ${
            Icon ? 'pl-10 pr-3.5' : 'px-3.5'
          } ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
              : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#94A3B8] dark:hover:border-[#475569]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-[#DC2626] dark:text-[#FCA5A5]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{helperText}</p>
      )}
    </div>
  );
});

export default Input;

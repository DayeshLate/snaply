import React from 'react';

/**
 * Official Snaply Brand Logo Component
 * Uses the authentic geometric low-poly cloud + camera emblem and clean typography.
 */
export default function SnaplyLogo({
  size = 'md',
  showWordmark = true,
  showBadge = false,
  badgeText = 'Shared Albums',
  forceLight = false,
  className = '',
  iconClassName = '',
}) {
  const sizeMap = {
    xs: {
      box: 'w-7 h-7',
      text: 'text-[15px]',
      badge: 'text-[9px]',
      gap: 'gap-2',
    },
    sm: {
      box: 'w-9 h-9',
      text: 'text-[18px]',
      badge: 'text-[10px]',
      gap: 'gap-2.5',
    },
    md: {
      box: 'w-11 h-11',
      text: 'text-[21px]',
      badge: 'text-[10px]',
      gap: 'gap-2.5',
    },
    lg: {
      box: 'w-14 h-14',
      text: 'text-[26px]',
      badge: 'text-xs',
      gap: 'gap-3',
    },
    xl: {
      box: 'w-20 h-20',
      text: 'text-3xl',
      badge: 'text-xs',
      gap: 'gap-3.5',
    },
  };

  const current = sizeMap[size] || sizeMap.md;
  const wordmarkColor = forceLight
    ? 'text-[#0F172A]'
    : 'text-[#0F172A] dark:text-[#F8FAFC]';
  const badgeColor = forceLight
    ? 'text-[#0284C7]'
    : 'text-[#0284C7] dark:text-[#38BDF8]';

  return (
    <div className={`inline-flex items-center select-none ${current.gap} ${className}`}>
      <div
        className={`relative shrink-0 flex items-center justify-center transition-transform duration-200 ${current.box} ${iconClassName}`}
      >
        <img
          src="/snaply-cloud-mark.png"
          alt="Snaply logo"
          className="w-full h-full object-contain"
          loading="eager"
          decoding="async"
        />
      </div>

      {showWordmark && (
        <div className="flex flex-col">
          <span
            className={`font-bold tracking-[-0.03em] leading-none ${wordmarkColor} ${current.text}`}
          >
            Snaply
          </span>
          {showBadge && (
            <span
              className={`tracking-[0.06em] uppercase font-semibold mt-0.5 leading-none ${badgeColor} ${current.badge}`}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

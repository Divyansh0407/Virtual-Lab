import React from 'react';

type StatusTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

const toneClasses: Record<StatusTone, string> = {
  neutral: 'border-gray-200 bg-gray-50 text-gray-700',
  brand: 'border-accentOrange bg-white text-accentOrange',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'neutral',
  className = '',
  ...props
}) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${toneClasses[tone]} ${className}`}
    {...props}
  />
);
import React from 'react';

interface EmptyStateProps {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--line)] bg-white px-5 py-10 text-center ${className}`}>
    {icon && <div className="mb-3 text-accentOrange">{icon}</div>}
    <h2 className="text-base font-semibold text-[var(--ink)]">{title}</h2>
    {description && <div className="mt-1 max-w-lg text-sm leading-relaxed text-[var(--muted)]">{description}</div>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
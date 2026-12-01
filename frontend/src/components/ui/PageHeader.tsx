import React from 'react';

interface PageHeaderProps {
  title: string;
  level?: 'h1' | 'h2' | 'h3';
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  level = 'h1',
  description,
  eyebrow,
  icon,
  actions,
  className = '',
}) => {
  const Heading = level;

  return (
    <header className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#191817] text-accentOrange">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{eyebrow}</div>}
          <Heading className="text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl">{title}</Heading>
          {description && <div className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
    </header>
  );
};
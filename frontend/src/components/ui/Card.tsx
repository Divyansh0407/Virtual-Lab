import React from 'react';

type CardTag = 'div' | 'article' | 'section' | 'aside';

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: CardTag;
  padding?: 'none' | 'compact' | 'default';
}

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  compact: 'p-4 sm:p-5',
  default: 'p-5 sm:p-6',
};

export const Card: React.FC<CardProps> = ({
  as: Component = 'div',
  padding = 'default',
  className = '',
  ...props
}) => (
  <Component
    className={`rounded-2xl border border-[var(--line)] bg-white shadow-sm ${paddingClasses[padding]} ${className}`}
    {...props}
  />
);
import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark' | 'dark-active' | 'accent-outline' | 'accent-ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accentOrange text-white hover:shadow-md',
  secondary: 'border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[#f4f5f7]',
  ghost: 'bg-transparent text-[var(--ink)] hover:bg-[#f4f5f7]',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  dark: 'border border-gray-700 bg-[#161b22] hover:bg-gray-800',
  'dark-active': 'border border-accentOrange bg-accentOrange/20 text-white',
  'accent-outline': 'border border-accentOrange bg-white text-accentOrange hover:bg-[#f4f5f7]',
  'accent-ghost': 'bg-transparent text-accentOrange hover:bg-[#f4f5f7]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 ${sizeClasses[size]} ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    {...props}
  />
);
import { type ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'rose' | 'teal' | 'gold' | 'gray';
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'gray', size = 'sm' }: BadgeProps) {
  const variants = {
    rose: 'bg-primary-100 text-primary-700',
    teal: 'bg-teal-100 text-teal-700',
    gold: 'bg-gold-100 text-gold-600',
    gray: 'bg-gray-100 text-gray-600',
  };
  const sizes = {
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3 py-1.5',
  };
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

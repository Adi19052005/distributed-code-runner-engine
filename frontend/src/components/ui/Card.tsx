import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'dark';
}

export function Card({
  children,
  className = '',
  variant = 'default',
}: CardProps) {
  const variantStyles = {
    default: 'bg-slate-800/30 border border-slate-700/40',
    glass: 'glass',
    dark: 'glass-dark',
  };

  return (
    <div
      className={`
        rounded-xl p-6 backdrop-blur-sm
        transition-all duration-300
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default Card;

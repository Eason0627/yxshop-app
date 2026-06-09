
import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles = 'rounded-full font-medium transition-all active:scale-95 min-h-[44px] min-w-[44px] flex items-center justify-center';
  
  const variants = {
    primary: 'bg-gradient-to-r from-teal-400 to-cyan-500 text-white shadow-lg active:shadow-md',
    secondary: 'bg-white text-gray-800 shadow-md active:shadow-sm',
    outline: 'border-2 border-teal-400 text-teal-400 bg-transparent'
  };
  
  const sizes = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg'
  };
  
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

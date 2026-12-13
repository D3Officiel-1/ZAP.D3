import React from 'react';
import { Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'orange-on-light' | 'white-on-orange';
  size?: 'sm' | 'md' | 'lg' | number;
}

export function Logo({ className, variant = 'orange-on-light', size = 'md' }: LogoProps) {
  const sizeMap = {
    sm: { box: 16, icon: 10, radius: 'rounded-md' },
    md: { box: 20, icon: 12, radius: 'rounded-lg' },
    lg: { box: 56, icon: 28, radius: 'rounded-[22px]' }
  };

  const currentSize = typeof size === 'number' 
    ? { box: size, icon: Math.floor(size * 0.6), radius: 'rounded-lg' } 
    : sizeMap[size];

  return (
    <div 
      className={cn(
        "flex items-center justify-center transition-all",
        currentSize.radius,
        variant === 'orange-on-light' ? "bg-orange-50 text-orange-500" : "bg-orange-500 text-white shadow-sm",
        className
      )}
      style={{ width: currentSize.box, height: currentSize.box }}
    >
      <Target size={currentSize.icon} strokeWidth={3} />
    </div>
  );
}

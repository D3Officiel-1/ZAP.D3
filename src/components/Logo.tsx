import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'orange-on-light' | 'white-on-orange';
  size?: 'sm' | 'md' | 'lg' | number;
}

export function Logo({ className, variant = 'orange-on-light', size = 'md' }: LogoProps) {
  const sizeMap = {
    sm: { box: 24, radius: 'rounded-lg' },
    md: { box: 40, radius: 'rounded-xl' },
    lg: { box: 80, radius: 'rounded-[28px]' }
  };

  const currentSize = typeof size === 'number' 
    ? { box: size, radius: 'rounded-xl' } 
    : sizeMap[size];

  return (
    <div 
      className={cn(
        "flex items-center justify-center transition-all select-none pointer-events-none",
        className
      )}
      style={{ width: currentSize.box, height: currentSize.box }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-2xl"
      >
        <defs>
          {/* Dégradé pour le portefeuille basé sur la couleur primaire */}
          <linearGradient id="walletGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--primary) / 0.8)" />
          </linearGradient>

          {/* Dégradé pour le billet (Vert Argent) */}
          <linearGradient id="billGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34C759" />
            <stop offset="100%" stopColor="#1E7B34" />
          </linearGradient>

          {/* Filtre de relief */}
          <filter id="emboss" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
            <feOffset dx="-1" dy="-1" result="offset" />
            <feComposite in="SourceAlpha" in2="offset" operator="out" result="light" />
            <feColorMatrix in="light" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
          </filter>

          {/* Reflet de surface */}
          <linearGradient id="shine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.4" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Le Billet de banque (dépasse du portefeuille) */}
        <rect 
          x="35" y="25" width="40" height="25" rx="2" 
          fill="url(#billGradient)" 
          transform="rotate(-10 55 35)"
          filter="url(#emboss)"
        />
        {/* Motifs sur le billet */}
        <path d="M42 35C45 33 48 37 51 35" stroke="white" strokeOpacity="0.3" strokeWidth="2" transform="rotate(-10 55 35)" />
        <circle cx="65" cy="35" r="4" fill="white" fillOpacity="0.2" transform="rotate(-10 55 35)" />

        {/* Corps principal du portefeuille */}
        <rect x="20" y="40" width="60" height="45" rx="8" fill="url(#walletGradient)" />
        
        {/* Rabat du portefeuille */}
        <path 
          d="M20 48C20 44 24 40 28 40H72C76 40 80 44 80 48V55C80 59 76 63 72 63H28C24 63 20 59 20 55V48Z" 
          fill="hsl(var(--primary) / 0.7)" 
        />
        
        {/* Bouton de fermeture (Stud) */}
        <circle cx="70" cy="51.5" r="4" fill="#FFD700" filter="url(#emboss)" />
        <circle cx="70" cy="51.5" r="1.5" fill="white" fillOpacity="0.5" />

        {/* Couture décorative */}
        <path 
          d="M25 78H75" 
          stroke="white" 
          strokeOpacity="0.2" 
          strokeWidth="1" 
          strokeDasharray="2 2" 
        />

        {/* Couche de brillance globale */}
        <rect x="20" y="40" width="60" height="45" rx="8" fill="url(#shine)" />
      </svg>
    </div>
  );
}

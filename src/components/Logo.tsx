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

  // Le logo est un SVG 3D généré avec des gradients pour un aspect "Elite"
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
          {/* Dégradé pour le corps extérieur (Effet Métal/Verre) */}
          <radialGradient id="ringGradient" cx="35%" cy="35%" r="65%" fx="35%" fy="35%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="60%" stopColor={variant === 'white-on-orange' ? '#FF9500' : '#f0f0f0'} />
            <stop offset="100%" stopColor={variant === 'white-on-orange' ? '#CC7600' : '#d1d1d1'} />
          </radialGradient>

          {/* Dégradé pour le centre (Effet Profondeur Orange) */}
          <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFB347" />
            <stop offset="100%" stopColor="#FF9500" />
          </radialGradient>

          {/* Reflet Spéculaire (Aspect Brillant) */}
          <linearGradient id="shineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
          </linearGradient>

          {/* Filtre Ombre Interne pour la profondeur */}
          <filter id="innerShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
            <feOffset dx="2" dy="2" />
            <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="shadow" />
            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
          </filter>
        </defs>

        {/* Cercle Extérieur (Base 3D) */}
        <circle cx="50" cy="50" r="45" fill="url(#ringGradient)" />
        
        {/* Anneau de Réflexion */}
        <circle cx="50" cy="50" r="45" stroke="white" strokeOpacity="0.5" strokeWidth="0.5" />

        {/* Le Centre (Cible Orange) */}
        <circle 
          cx="50" 
          cy="50" 
          r="25" 
          fill="url(#centerGradient)" 
          filter="url(#innerShadow)"
        />

        {/* L'Icône Cible Rendu en 3D (Tracé blanc brillant) */}
        <g stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
          <circle cx="50" cy="50" r="12" strokeWidth="2.5" />
          <path d="M50 32V25" />
          <path d="M50 75V68" />
          <path d="M32 50H25" />
          <path d="M75 50H68" />
        </g>

        {/* Couche de Brillance de Surface */}
        <circle cx="50" cy="50" r="45" fill="url(#shineGradient)" />

        {/* Petit point de lumière directionnelle */}
        <circle cx="35" cy="35" r="2" fill="white" opacity="0.6" />
      </svg>
    </div>
  );
}

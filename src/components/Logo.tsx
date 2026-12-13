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
          {/* Dégradé Métallique Or/Orange pour le corps du médaillon */}
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="50%" stopColor="#FF9500" />
            <stop offset="100%" stopColor="#CC7600" />
          </linearGradient>

          {/* Dégradé pour l'ombre interne (profondeur) */}
          <radialGradient id="depthGradient" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
          </radialGradient>

          {/* Reflet de surface */}
          <linearGradient id="glassShine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0.5" />
            <stop offset="50%" stopColor="white" stopOpacity="0" />
          </linearGradient>

          {/* Filtre pour l'effet de relief du symbole */}
          <filter id="emboss" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
            <feOffset dx="-1" dy="-1" result="offset" />
            <feComposite in="SourceAlpha" in2="offset" operator="out" result="light" />
            <feColorMatrix in="light" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.4 0" />
          </filter>
        </defs>

        {/* Corps principal (Médaillon) */}
        <circle cx="50" cy="50" r="46" fill="url(#goldGradient)" />
        <circle cx="50" cy="50" r="46" fill="url(#depthGradient)" />
        
        {/* Bordure brillante */}
        <circle cx="50" cy="50" r="44" stroke="white" strokeOpacity="0.2" strokeWidth="1" />

        {/* Symbole Central : Fusion d'un Bouclier (Sécurité) et d'une Flèche Croissante (Épargne) */}
        <g filter="url(#emboss)">
          {/* Forme de bouclier stylisé */}
          <path 
            d="M50 25C40 25 32 30 32 45C32 60 50 75 50 75C50 75 68 60 68 45C68 30 60 25 50 25Z" 
            fill="white" 
            fillOpacity="0.9"
          />
          {/* Encoche de la flèche de croissance dans le bouclier */}
          <path 
            d="M42 55L50 47L58 55M50 47V65" 
            stroke="#FF9500" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          {/* Symbole monétaire discret au sommet */}
          <circle cx="50" cy="38" r="3" fill="#FF9500" />
        </g>

        {/* Couche de finition brillante */}
        <circle cx="50" cy="50" r="46" fill="url(#glassShine)" />
        
        {/* Point de lumière spéculaire */}
        <circle cx="30" cy="30" r="4" fill="white" opacity="0.4" filter="blur(2px)" />
      </svg>
    </div>
  );
}

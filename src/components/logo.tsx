'use client';

import React from 'react';

export function Logo({ className = "w-full h-full" }: { className?: string }) {
  return (
    <div className={className}>
      <img 
        src="https://i.postimg.cc/cH4JHPpQ/icon-512.png" 
        alt="ZAP! Logo" 
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
}

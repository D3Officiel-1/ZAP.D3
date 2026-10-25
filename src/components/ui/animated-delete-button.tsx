'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedDeleteButtonProps {
  onDelete: () => void;
  label?: string;
  className?: string;
}

export function AnimatedDeleteButton({ onDelete, label = "Effacer tout", className }: AnimatedDeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleClick = () => {
    if (isDeleting) return;

    setIsDeleting(true);
    setIsDone(false);

    // Démarrer l'animation
    setTimeout(() => {
      setIsDeleting(false);
      setIsDone(true);
      
      // Exécuter l'action réelle après l'animation de "manger"
      onDelete();

      // Réinitialiser le style après un délai pour le feedback visuel
      setTimeout(() => {
        setIsDone(false);
      }, 2000);
    }, 700);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "delete-button-component",
        isDeleting && "is-deleting",
        isDone && "is-done",
        className
      )}
      aria-label={isDeleting ? "Suppression en cours" : isDone ? "Suppression terminée" : label}
    >
      <span className="bin-wrapper" aria-hidden="true">
        <svg className="bin-icon" viewBox="0 0 32 36" fill="none">
          <path d="M4 9H28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 9V5H20V9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 11L9 32H23L25 11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 15V27M19 15V27" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="bin-lid"></span>
      </span>
      <span className="delete-label-text">{label}</span>
    </button>
  );
}

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Video } from '@/app/zap/page';
import { useRouter } from 'next/navigation';

interface VideoInfoProps {
  video: Video;
  isFollowed: boolean;
  isCurrentUser: boolean;
  onFollow: () => void;
}

export function VideoInfo({ video, isFollowed, isCurrentUser, onFollow }: VideoInfoProps) {
  const router = useRouter();

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/zap/profile?user=${video.creator}`);
  };

  return (
    <div className={cn(
      "absolute z-20 transition-all duration-500",
      "bottom-24 left-4 right-20", // Mobile: En bas à gauche
      "md:bottom-12 md:left-auto md:right-[calc(100%+32px)] md:w-[380px] md:p-0" // Desktop: À gauche de la vidéo
    )}>
      <motion.div 
        initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
        className="flex flex-col gap-4 md:items-end md:text-right"
      >
        {/* Avatar et Nom Section */}
        <div className="flex items-center gap-2 md:flex-row-reverse">
          <div 
            className="relative shrink-0 cursor-pointer group"
            onClick={handleProfileClick}
          >
            {/* Anneau de pulsation créative */}
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -inset-1 rounded-2xl bg-primary/30 blur-sm"
            />
            <div className="relative">
              <img
                src={`https://picsum.photos/seed/${video.creator}/100/100`}
                alt={video.fullName}
                className="h-12 w-12 md:h-16 md:w-16 rounded-[1.25rem] border-2 border-white/20 object-cover shadow-2xl transition-all duration-500 group-hover:rotate-3 group-hover:scale-110 group-hover:border-primary/50"
              />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 md:flex-row-reverse">
              <h3 
                className="truncate text-lg md:text-2xl font-[1000] text-white drop-shadow-2xl tracking-tighter leading-tight cursor-pointer hover:text-primary transition-colors"
                onClick={handleProfileClick}
              >
                {video.fullName}
              </h3>
              
              {!isCurrentUser && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFollow();
                  }}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-widest transition-all active:scale-90 shadow-xl border',
                    isFollowed
                      ? 'bg-white/10 text-white/90 border-white/20 backdrop-blur-xl'
                      : 'bg-primary text-white border-primary/50 hover:bg-primary/90'
                  )}
                >
                  {isFollowed ? 'Abonné' : 'Suivre'}
                </button>
              )}
            </div>
            <p 
              className="text-[11px] md:text-sm font-bold text-white/50 tracking-wide uppercase md:text-primary cursor-pointer hover:text-white transition-colors"
              onClick={handleProfileClick}
            >
              @{video.creator}
            </p>
          </div>
        </div>

        {/* Bloc Description */}
        {video.description && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={cn(
              "relative group max-w-full",
              "before:absolute before:-left-3 before:top-0 before:bottom-0 before:w-1 before:bg-primary before:rounded-full before:opacity-0 md:before:hidden"
            )}
            onClick={(e) => e.stopPropagation()} // Évite de mettre en pause en cliquant sur la description
          >
            <div className={cn(
              "rounded-2xl transition-all duration-500",
              "bg-black/20 backdrop-blur-md border border-white/5 p-3 shadow-2xl", // Mobile: Bulle de verre
              "md:bg-transparent md:backdrop-blur-none md:border-none md:p-0 md:shadow-none" // Desktop: Texte pur
            )}>
              <p className="text-[13px] md:text-[15px] font-medium leading-[1.6] text-white/90 drop-shadow-md break-words line-clamp-3 md:line-clamp-none">
                {video.description}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Video } from '@/app/zap/page';

interface VideoInfoProps {
  video: Video;
  isFollowed: boolean;
  isCurrentUser: boolean;
  onFollow: () => void;
}

export function VideoInfo({ video, isFollowed, isCurrentUser, onFollow }: VideoInfoProps) {
  return (
    <div className="absolute bottom-24 left-4 right-20 z-20 md:bottom-0 md:left-auto md:right-[calc(100%+24px)] md:w-[320px] md:pb-8">
      <motion.div 
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="max-w-full space-y-4 md:text-right"
      >
        <div className="flex items-center gap-2 md:flex-row-reverse">
          <div className="relative shrink-0">
            <img
              src={`https://picsum.photos/seed/${video.creator}/80/80`}
              alt=""
              loading="lazy"
              className="h-11 w-11 rounded-2xl border-2 border-white/30 object-cover shadow-2xl transition-transform active:scale-90"
            />
            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-primary rounded-full border-2 border-black flex items-center justify-center">
              <Check className="h-2 w-2 text-white stroke-[4]" />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2 md:justify-end">
              <span className="truncate text-base font-[1000] text-white drop-shadow-xl tracking-tight">
                {video.fullName}
              </span>

              {!isCurrentUser && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFollow();
                  }}
                  className={cn(
                    'shrink-0 rounded-xl px-3.5 py-1 text-[9px] font-black uppercase tracking-wider transition-all active:scale-95 shadow-md',
                    isFollowed
                      ? 'bg-white/10 text-white/80 backdrop-blur-md border border-white/10'
                      : 'bg-primary text-white hover:bg-primary/90',
                  )}
                >
                  {isFollowed ? 'Suivi' : 'Suivre'}
                </button>
              )}
            </div>
          </div>
        </div>

        {video.description && (
          <div className="space-y-2.5 overflow-hidden">
            <div className="relative">
              <p className="line-clamp-3 text-[13px] font-medium leading-[1.45] text-white/80 drop-shadow-sm break-words md:line-clamp-none">
                {video.description}
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

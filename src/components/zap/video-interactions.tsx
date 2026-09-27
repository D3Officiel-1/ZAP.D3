'use client';

import React, { memo } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, MessageCircle, Bookmark, MoreVertical, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import type { Video } from '@/app/zap/page';

interface VideoInteractionsProps {
  video: Video;
  isLiked: boolean;
  isBookmarked: boolean;
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onComments: (video: Video) => void;
  onMenu: (video: Video) => void;
}

function formatCount(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace('.0', '')} K`;
  }
  return value.toString();
}

const InteractionButton = memo(function InteractionButton({
  onClick,
  icon,
  label,
  active,
  activeColor,
  ariaLabel,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  activeColor?: string;
  ariaLabel: string;
}) {
  return (
    <div className="flex flex-col items-center">
      <motion.button
        whileTap={{ scale: 0.8 }}
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white shadow-xl backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80',
          active && (activeColor || 'text-primary border-primary/40 bg-primary/20'),
        )}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active ? 'active' : 'inactive'}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          >
            {icon}
          </motion.div>
        </AnimatePresence>
      </motion.button>
      {label !== "" && (
        <span className="mt-0.5 select-none text-[11px] font-black uppercase tracking-tighter text-white drop-shadow-lg">
          {label}
        </span>
      )}
    </div>
  );
});

export function VideoInteractions({
  video,
  isLiked,
  isBookmarked,
  onLike,
  onBookmark,
  onComments,
  onMenu,
}: VideoInteractionsProps) {
  const router = useRouter();

  return (
    <div className="absolute bottom-24 right-3 z-30 flex flex-col items-center gap-2 md:bottom-0 md:left-[calc(100%+16px)] md:right-auto md:pb-6">
      <InteractionButton
        ariaLabel={isLiked ? 'Retirer le j’aime' : 'Aimer la vidéo'}
        onClick={() => onLike(video.id)}
        active={isLiked}
        activeColor="text-primary border-primary/40 bg-primary/20 shadow-[0_0_15px_rgba(255,39,0,0.3)]"
        icon={
          <Heart
            className={cn('h-6 w-6 transition-all', isLiked && 'fill-primary stroke-primary scale-110')}
          />
        }
        label={formatCount(video.likes)}
      />

      <InteractionButton
        ariaLabel="Ouvrir les commentaires"
        onClick={() => onComments(video)}
        icon={<MessageCircle className="h-6 w-6" />}
        label={formatCount(video.comments)}
      />

      <InteractionButton
        ariaLabel={isBookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        onClick={() => onBookmark(video.id)}
        active={isBookmarked}
        activeColor="text-yellow-400 border-yellow-400/40 bg-yellow-400/20 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
        icon={
          <Bookmark
            className={cn(
              'h-6 w-6 transition-all',
              isBookmarked && 'fill-yellow-400 stroke-yellow-400 scale-110',
            )}
          />
        }
        label={formatCount(video.bookmarks)}
      />

      <InteractionButton
        ariaLabel="Plus d’options"
        onClick={() => onMenu(video)}
        icon={<MoreVertical className="h-5 w-5" />}
        label=""
      />

      <motion.button
        whileTap={{ scale: 0.9 }}
        type="button"
        aria-label={`Voir le son ${video.audioName}`}
        onClick={() => router.push(`/zap/disque/${video.id}`)}
        className="mt-0.5 relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-neutral-900 shadow-xl"
      >
        <img
          src={video.poster || `https://picsum.photos/seed/${video.id}/100/100`}
          className="h-full w-full object-cover animate-spin-slow"
          alt="Thumbnail"
          loading="lazy"
        />
        <span className="absolute flex h-4 w-4 items-center justify-center rounded-full border border-white/20 bg-primary shadow-sm">
          <Music className="h-2 w-2 text-white" />
        </span>
      </motion.button>
    </div>
  );
}

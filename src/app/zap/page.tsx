'use client';

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  Music,
  Play,
  Share2,
  MoreVertical,
  Search,
  Bell,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { CommentSheet } from '@/components/zap/comment-sheet';

export type Video = {
  id: string;
  creatorId: string;
  title: string;
  creator: string;
  fullName: string;
  institution: string;
  likes: number;
  comments: number;
  bookmarks: number;
  shares: number;
  videoUrl: string;
  poster: string;
  audioName: string;
  description: string;
};

type Comment = {
  id: string;
  user: string;
  text: string;
  time: string;
  likes: number;
  isLiked: boolean;
};

type FeedMode = 'for-you' | 'following';

const BACKUP_VIDEOS: Video[] = [
  {
    id: 'vid-1',
    creatorId: 'user-yannick-uid',
    title: 'Court-métrage : "L’Énigme du Code 2027"',
    creator: 'yannick_vfx',
    fullName: 'Yannick Koffi',
    institution: 'Lycée Scientifique',
    likes: 12400,
    comments: 2,
    bookmarks: 2100,
    shares: 432,
    videoUrl:
      'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    poster: 'https://picsum.photos/seed/zap1/600/1000',
    audioName: 'Original Audio — Yannick VFX',
    description:
      "Premier test de rendu 3D sur le campus de l'école. #vfx #coding #zapstudio",
  },
  {
    id: 'vid-2',
    creatorId: 'user-amina-uid',
    title: 'Pitch d’Avenir : Révolutionner le transport urbain',
    creator: 'amina_diop',
    fullName: 'Aminata Diop',
    institution: 'Espaces Créatifs CTI',
    likes: 8200,
    comments: 1,
    bookmarks: 1200,
    shares: 128,
    videoUrl:
      'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    poster: 'https://picsum.photos/seed/zap2/600/1000',
    audioName: 'Tech Talk — Innovation Hub',
    description:
      'Comment nous allons changer la mobilité des étudiants à Abidjan. #tech #startup',
  },
];

function formatCount(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace('.0', '')} K`;
  }
  return value.toString();
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${secs}`;
}

function safePoster(video: Video) {
  return video.poster || `https://picsum.photos/seed/${video.id}/600/1000`;
}

type InteractionButtonProps = {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  activeColor?: string;
  ariaLabel: string;
};

const InteractionButton = memo(function InteractionButton({
  onClick,
  icon,
  label,
  active,
  activeColor,
  ariaLabel,
}: InteractionButtonProps) {
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white shadow-xl backdrop-blur-md transition-transform duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80',
          active && (activeColor || 'text-primary border-primary/20 bg-primary/10'),
        )}
      >
        {icon}
      </button>
      <span className="mt-1.5 select-none text-[11px] font-black uppercase tracking-tighter text-white drop-shadow-lg">
        {label}
      </span>
    </div>
  );
});

type VideoCardProps = {
  video: Video;
  isActive: boolean;
  isNearActive: boolean;
  isLiked: boolean;
  isBookmarked: boolean;
  isFollowed: boolean;
  isCurrentUser: boolean;
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onFollow: (creatorId: string) => void;
  onComments: (video: Video) => void;
  onShare: (video: Video) => void;
  onMenu: (video: Video) => void;
  onPausedChange: (id: string, paused: boolean) => void;
};

const VideoCard = memo(function VideoCard({
  video,
  isActive,
  isNearActive,
  isLiked,
  isBookmarked,
  isFollowed,
  isCurrentUser,
  onLike,
  onBookmark,
  onFollow,
  onComments,
  onShare,
  onMenu,
  onPausedChange,
}: VideoCardProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef(0);
  const pointerDownRef = useRef({ x: 0, y: 0, time: 0 });

  const [paused, setPaused] = useState(false);
  const [heart, setHeart] = useState<{ x: number; y: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const setPausedState = useCallback(
    (value: boolean) => {
      setPaused(value);
      onPausedChange(video.id, value);
    },
    [onPausedChange, video.id],
  );

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    if (!isActive) {
      element.pause();
      element.currentTime = 0;
      setProgress(0);
      setPaused(false);
      return;
    }

    if (paused) {
      element.pause();
      return;
    }

    const playPromise = element.play();
    playPromise?.catch(() => {
      setPausedState(true);
    });
  }, [isActive, paused, setPausedState]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      pointerDownRef.current = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      };
    },
    [],
  );

  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const start = pointerDownRef.current;
      const moved =
        Math.abs(event.clientX - start.x) > 12 ||
        Math.abs(event.clientY - start.y) > 12;

      if (moved || performance.now() - start.time > 350) return;

      const now = performance.now();
      const isDoubleTap =
        now - lastTapRef.current < 280 && isActive;

      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }

      if (isDoubleTap) {
        lastTapRef.current = 0;

        if (!isLiked) onLike(video.id);

        const rect = event.currentTarget.getBoundingClientRect();
        setHeart({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });

        window.setTimeout(() => setHeart(null), 700);
        return;
      }

      lastTapRef.current = now;
      tapTimerRef.current = window.setTimeout(() => {
        lastTapRef.current = 0;
        setPausedState(!paused);
      }, 285);
    },
    [isActive, isLiked, onLike, paused, setPausedState, video.id],
  );

  const handleLoadedMetadata = useCallback(
    (event: React.SyntheticEvent<HTMLVideoElement>) => {
      const value = event.currentTarget.duration;
      if (Number.isFinite(value)) setDuration(value);
    },
    [],
  );

  const handleTimeUpdate = useCallback(
    (event: React.SyntheticEvent<HTMLVideoElement>) => {
      if (!isActive) return;

      const current = event.currentTarget.currentTime;
      const total = event.currentTarget.duration;

      if (Number.isFinite(total) && total > 0) {
        const nextProgress = current / total;

        // Limite les rerenders à ~4 fois/seconde.
        setProgress((previous) =>
          Math.abs(previous - nextProgress) >= 0.01
            ? nextProgress
            : previous,
        );
      }
    },
    [isActive],
  );

  const handleEnded = useCallback(() => {
    setPausedState(false);
  }, [setPausedState]);

  const handleFollowClick = useCallback(() => {
    onFollow(video.creatorId);
  }, [onFollow, video.creatorId]);

  const currentSeconds = duration * progress;

  return (
    <section
      data-video-id={video.id}
      className={cn(
        'relative h-[100svh] w-full shrink-0 overflow-hidden bg-black',
        'md:my-6 md:h-[calc(100svh-48px)] md:max-w-[500px] md:rounded-[2rem] md:border md:border-white/10 md:shadow-[0_0_80px_rgba(0,0,0,0.55)] md:overflow-visible',
      )}
    >
      <div
        className="absolute inset-0 cursor-pointer touch-pan-y bg-black md:rounded-[2rem] md:overflow-hidden"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <video
          ref={videoRef}
          src={video.videoUrl}
          poster={safePoster(video)}
          muted
          playsInline
          loop
          preload={isActive ? 'auto' : isNearActive ? 'metadata' : 'none'}
          className="h-full w-full object-cover"
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent via-45% to-black/90" />
      </div>

      <div className="pointer-events-none absolute inset-0">
        <AnimatePresence>
          {paused && isActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-2xl backdrop-blur-md"
            >
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {heart && (
            <motion.div
              initial={{ scale: 0.15, opacity: 0, rotate: -15 }}
              animate={{
                scale: [0.15, 1.25, 1, 1.05, 1],
                opacity: [0, 1, 1, 1, 0],
                rotate: [-15, 10, -4, 2, 0],
              }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="absolute z-40"
              style={{
                left: heart.x - 48,
                top: heart.y - 48,
              }}
            >
              <Heart
                className="h-24 w-24 fill-white text-white drop-shadow-[0_8px_25px_rgba(0,0,0,0.45)]"
                strokeWidth={1.5}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-24 right-3 z-30 flex flex-col items-center gap-3 md:bottom-0 md:left-[calc(100%+16px)] md:right-auto md:pb-6">
        <InteractionButton
          ariaLabel={isLiked ? 'Retirer le j’aime' : 'Aimer la vidéo'}
          onClick={() => onLike(video.id)}
          active={isLiked}
          activeColor="text-primary"
          icon={
            <Heart
              className={cn('h-6 w-6', isLiked && 'fill-primary stroke-primary')}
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
          activeColor="text-yellow-400"
          icon={
            <Bookmark
              className={cn(
                'h-6 w-6',
                isBookmarked && 'fill-yellow-400 stroke-yellow-400',
              )}
            />
          }
          label={formatCount(video.bookmarks)}
        />

        <InteractionButton
          ariaLabel="Partager la vidéo"
          onClick={() => onShare(video)}
          icon={<Share2 className="h-5 w-5" />}
          label={formatCount(video.shares)}
        />

        <InteractionButton
          ariaLabel="Plus d’options"
          onClick={() => onMenu(video)}
          icon={<MoreVertical className="h-5 w-5" />}
          label=""
        />

        <button
          type="button"
          aria-label={`Voir le son ${video.audioName}`}
          onClick={() => router.push(`/zap/disque/${video.id}`)}
          className="mt-1 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-neutral-900 shadow-xl"
        >
          <img
            src={`https://picsum.photos/seed/${video.creator}/48/48`}
            className="h-full w-full object-cover"
            alt=""
            loading="lazy"
          />
          <span className="absolute flex h-4 w-4 items-center justify-center rounded-full border border-white/20 bg-primary shadow-sm">
            <Music className="h-2 w-2 text-white" />
          </span>
        </button>
      </div>

      <div className="absolute bottom-24 left-4 right-20 z-20 md:bottom-0 md:left-auto md:right-[calc(100%+24px)] md:w-[320px] md:pb-8">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-full space-y-4 md:text-right"
        >
          {/* Creator & Institution Panel */}
          <div className="flex items-center gap-3 md:flex-row-reverse">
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
                    onClick={handleFollowClick}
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

              <span className="block truncate text-[10px] font-black uppercase tracking-[0.15em] text-white/50 md:text-primary/80">
                {video.institution}
              </span>
            </div>
          </div>

          {/* Description Block */}
          <div className="space-y-2.5 overflow-hidden">
            <h3 className="line-clamp-1 text-sm font-black text-white drop-shadow-md leading-none">
              {video.title}
            </h3>

            <div className="relative">
              <p className="line-clamp-3 text-[13px] font-medium leading-[1.5] text-white/80 drop-shadow-sm break-words md:line-clamp-none">
                {video.description || "Aucune description fournie pour ce talent ZAP!."}
              </p>
            </div>

            {/* Audio & Progress Row */}
            <div className="flex flex-col gap-2 pt-1 md:items-end">
              <div className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl max-w-full overflow-hidden",
                "md:flex-row-reverse md:bg-primary/5 md:border-primary/20"
              )}>
                <Music className="h-3.5 w-3.5 shrink-0 text-primary animate-pulse" />
                <span className="truncate font-mono text-[10px] font-black text-white/90 uppercase tracking-tighter">
                  {video.audioName}
                </span>
              </div>

              {isActive && duration > 0 && (
                <div className="flex items-center gap-2 tabular-nums">
                  <div className="h-1 w-12 rounded-full bg-white/10 overflow-hidden md:hidden">
                     <div className="h-full bg-primary" style={{ width: `${progress * 100}%` }} />
                  </div>
                  <span className="text-[9px] font-black tracking-widest text-white/40 uppercase">
                    {formatTime(currentSeconds)} <span className="opacity-30">/</span> {formatTime(duration)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-40 h-[3px] bg-white/10">
        <div
          className="h-full origin-left bg-primary transition-[transform] duration-100"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </section>
  );
});

export default function FeedPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const [videos, setVideos] = useState<Video[]>(BACKUP_VIDEOS);
  const [likedVideos, setLikedVideos] = useState<string[]>([]);
  const [bookmarkedVideos, setBookmarkedVideos] = useState<string[]>([]);
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  const [activeVideo, setActiveVideo] = useState(BACKUP_VIDEOS[0]?.id ?? '');
  const [feedMode, setFeedMode] = useState<FeedMode>('for-you');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [activeSheet, setActiveSheet] = useState<'comments' | 'menu' | null>(
    null,
  );

  const feedRef = useRef<HTMLDivElement | null>(null);

  const [commentsStore, setCommentsStore] = useState<Record<string, Comment[]>>({
    'vid-1': [
      {
        id: 'c1',
        user: 'fatim_creative',
        text: 'Incroyable les effets de lumière ! 🔥',
        time: 'Il y a 2h',
        likes: 24,
        isLiked: false,
      },
    ],
  });

  useEffect(() => {
    if (!firestore) return;

    let cancelled = false;

    const loadVideos = async () => {
      try {
        const snapshot = await getDocs(
          query(collection(firestore, 'videos'), orderBy('createdAt', 'desc')),
        );

        if (cancelled) return;

        const loaded: Video[] = snapshot.docs.map((item) => {
          const data = item.data();

          return {
            id: item.id,
            creatorId: data.creatorId || 'anonymous',
            title: data.title || 'Sans titre',
            creator: data.creator || 'anonymous',
            fullName: data.fullName || data.name || 'Élève',
            institution: data.institution || 'École',
            likes: Number(data.likes) || 0,
            comments: Number(data.comments) || 0,
            bookmarks: Number(data.bookmarks) || 0,
            shares: Number(data.shares) || 0,
            videoUrl: data.videoUrl || '',
            poster:
              data.poster || `https://picsum.photos/seed/${item.id}/600/1000`,
            audioName: data.audioName || 'Original Audio',
            description: data.description || '',
          };
        });

        if (loaded.length > 0) {
          setVideos(loaded);
          setActiveVideo(loaded[0].id);
        }
      } catch (error) {
        console.error('Erreur de chargement du feed:', error);
      }
    };

    void loadVideos();

    return () => {
      cancelled = true;
    };
  }, [firestore]);

  useEffect(() => {
    if (!user?.uid || !firestore) return;

    const userRef = doc(firestore, 'users', user.uid);

    return onSnapshot(userRef, (snapshot) => {
      if (!snapshot.exists()) return;

      const data = snapshot.data();

      setFollowedCreators(
        Array.isArray(data.following) ? data.following : [],
      );

      setLikedVideos(Array.isArray(data.likedVideos) ? data.likedVideos : []);
      setBookmarkedVideos(
        Array.isArray(data.bookmarkedVideos) ? data.bookmarkedVideos : [],
      );
    });
  }, [firestore, user?.uid]);

  const filteredVideos = useMemo(() => {
    if (feedMode === 'following') {
      return videos.filter((video) => followedCreators.includes(video.creatorId));
    }

    return videos;
  }, [feedMode, followedCreators, videos]);

  useEffect(() => {
    if (filteredVideos.length === 0) return;

    const stillVisible = filteredVideos.some((video) => video.id === activeVideo);

    if (!stillVisible) {
      setActiveVideo(filteredVideos[0].id);
    }
  }, [activeVideo, filteredVideos]);

  useEffect(() => {
    const container = feedRef.current;
    if (!container || filteredVideos.length === 0) return;

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>('[data-video-id]'),
    );

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!best || best.intersectionRatio < 0.65) return;

        const id = best.target.getAttribute('data-video-id');
        if (id) setActiveVideo(id);
      },
      {
        root: container,
        threshold: [0.65, 0.8, 0.95],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [filteredVideos.length, feedMode]);

  const persistUserArray = useCallback(
    async (field: 'likedVideos' | 'bookmarkedVideos', id: string, active: boolean) => {
      if (!user?.uid || !firestore) return;

      try {
        await updateDoc(doc(firestore, 'users', user.uid), {
          [field]: active ? arrayUnion(id) : arrayRemove(id),
        });
      } catch (error) {
        console.error(`Erreur Firestore (${field}):`, error);
      }
    },
    [firestore, user?.uid],
  );

  const handleToggleLike = useCallback(
    (id: string) => {
      const active = !likedVideos.includes(id);

      setLikedVideos((previous) =>
        active
          ? [...previous, id]
          : previous.filter((videoId) => videoId !== id),
      );

      setVideos((previous) =>
        previous.map((video) =>
          video.id === id
            ? {
                ...video,
                likes: Math.max(0, video.likes + (active ? 1 : -1)),
              }
            : video,
        ),
      );

      void persistUserArray('likedVideos', id, active);
    },
    [likedVideos, persistUserArray],
  );

  const handleToggleBookmark = useCallback(
    (id: string) => {
      const active = !bookmarkedVideos.includes(id);

      setBookmarkedVideos((previous) =>
        active
          ? [...previous, id]
          : previous.filter((videoId) => videoId !== id),
      );

      setVideos((previous) =>
        previous.map((video) =>
          video.id === id
            ? {
                ...video,
                bookmarks: Math.max(
                  0,
                  video.bookmarks + (active ? 1 : -1),
                ),
              }
            : video,
        ),
      );

      void persistUserArray('bookmarkedVideos', id, active);
    },
    [bookmarkedVideos, persistUserArray],
  );

  const handleToggleFollow = useCallback(
    (creatorId: string) => {
      if (!user?.uid || !firestore) return;

      const active = !followedCreators.includes(creatorId);

      setFollowedCreators((previous) =>
        active
          ? [...previous, creatorId]
          : previous.filter((id) => id !== creatorId),
      );

      updateDoc(doc(firestore, 'users', user.uid), {
        following: active ? arrayUnion(creatorId) : arrayRemove(creatorId),
      }).catch((error) => {
        console.error('Erreur de suivi:', error);

        setFollowedCreators((previous) =>
          active
            ? previous.filter((id) => id !== creatorId)
            : [...previous, creatorId],
        );
      });
    },
    [firestore, followedCreators, user?.uid],
  );

  const handleNativeShare = useCallback(
    async (video: Video) => {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const url = `${origin}/zap?video=${encodeURIComponent(video.id)}`;

      try {
        if (navigator.share) {
          await navigator.share({
            title: video.title,
            text: `Regardez la création de ${video.fullName} sur ZAP !`,
            url,
          });
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          toast({ title: 'Lien copié !' });
        }
      } catch {
        // Annulation native du partage : aucune notification nécessaire.
      }
    },
    [toast],
  );

  const openCommentsSheet = useCallback((video: Video) => {
    setSelectedVideo(video);
    setActiveSheet('comments');
  }, []);

  const openMenuSheet = useCallback((video: Video) => {
    setSelectedVideo(video);
    setActiveSheet('menu');
  }, []);

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
    setSelectedVideo(null);
  }, []);

  const handleAddComment = useCallback(
    (text: string) => {
      const video = selectedVideo;
      const cleanText = text.trim();

      if (!video || !cleanText) return;

      const comment: Comment = {
        id: `c-${Date.now()}`,
        user: user?.displayName || user?.email?.split('@')[0] || 'moi_createur',
        text: cleanText,
        time: "À l'instant",
        likes: 0,
        isLiked: false,
      };

      setCommentsStore((previous) => ({
        ...previous,
        [video.id]: [...(previous[video.id] || []), comment],
      }));

      setVideos((previous) =>
        previous.map((item) =>
          item.id === video.id
            ? { ...item, comments: item.comments + 1 }
            : item,
        ),
      );
    },
    [selectedVideo, user?.displayName, user?.email],
  );

  const handlePausedChange = useCallback(
    (_id: string, _paused: boolean) => {
      // L'état de pause reste local à chaque VideoCard pour éviter
      // de rerendre tout le feed à chaque interaction.
    },
    [],
  );

  const currentComments = selectedVideo
    ? commentsStore[selectedVideo.id] || []
    : [];

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-black text-white">
      <header className="fixed inset-x-0 top-0 z-[60] flex items-center justify-between px-6 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pointer-events-none">
        
        {/* Left Action: Search */}
        <div className="pointer-events-auto">
          <button className="h-11 w-11 flex items-center justify-center rounded-2xl bg-black/20 backdrop-blur-2xl border border-white/10 text-white/60 active:scale-90 transition-all hover:bg-white/5 hover:text-white">
            <Search className="w-4.5 h-4.5 stroke-[3]" />
          </button>
        </div>

        {/* Center: Radical Switcher Capsule */}
        <div className="pointer-events-auto px-1.5 py-1.5 bg-black/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-1">
          {(['following', 'for-you'] as const).map((mode) => {
            const active = feedMode === (mode === 'following' ? 'following' : 'for-you');

            return (
              <button
                key={mode}
                type="button"
                onClick={() => setFeedMode(mode === 'following' ? 'following' : 'for-you')}
                className={cn(
                  'relative px-5 py-2 text-[10px] font-[1000] uppercase tracking-[0.2em] outline-none transition-all rounded-full overflow-hidden whitespace-nowrap',
                  active ? 'text-white' : 'text-white/30 hover:text-white/50',
                )}
              >
                {active && (
                  <motion.div
                    layoutId="headerActivePill"
                    className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-white/5 border border-white/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                   {mode === 'following' ? 'Suivis' : 'Découvrir'}
                   {mode === 'following' && active && (
                     <div className="h-1 w-1 rounded-full bg-primary animate-pulse" />
                   )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Action: Notifications */}
        <div className="pointer-events-auto">
          <button className="h-11 w-11 flex items-center justify-center rounded-2xl bg-black/20 backdrop-blur-2xl border border-white/10 text-white/60 active:scale-90 transition-all hover:bg-white/5 hover:text-white relative">
            <Bell className="w-4.5 h-4.5 stroke-[3]" />
            <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(255,39,0,0.8)]" />
          </button>
        </div>
      </header>

      <main
        ref={feedRef}
        className="zap-feed min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-y-contain bg-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {filteredVideos.length > 0 ? (
          <div className="mx-auto flex min-h-full w-full max-w-[500px] flex-col items-center">
            {filteredVideos.map((video, index) => {
              const activeIndex = filteredVideos.findIndex(
                (item) => item.id === activeVideo,
              );

              return (
                <div
                  key={video.id}
                  className="w-full shrink-0 snap-start snap-always"
                >
                  <VideoCard
                    video={video}
                    isActive={video.id === activeVideo}
                    isNearActive={Math.abs(activeIndex - index) <= 1}
                    isLiked={likedVideos.includes(video.id)}
                    isBookmarked={bookmarkedVideos.includes(video.id)}
                    isFollowed={followedCreators.includes(video.creatorId)}
                    isCurrentUser={user?.uid === video.creatorId}
                    onLike={handleToggleLike}
                    onBookmark={handleToggleBookmark}
                    onFollow={handleToggleFollow}
                    onComments={openCommentsSheet}
                    onShare={handleNativeShare}
                    onMenu={openMenuSheet}
                    onPausedChange={handlePausedChange}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-full flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white/5 text-neutral-600">
              <Music className="h-10 w-10" />
            </div>

            <p className="text-sm font-bold text-neutral-500">
              {feedMode === 'following'
                ? 'Aucune vidéo provenant de vos abonnements.'
                : 'Aucune vidéo disponible pour le moment.'}
            </p>

            {feedMode === 'following' && (
              <Button
                variant="outline"
                className="rounded-full border-white/20 text-xs font-black uppercase tracking-widest text-white"
                onClick={() => setFeedMode('for-you')}
              >
                Découvrir
              </Button>
            )}
          </div>
        )}
      </main>

      <AnimatePresence>
        {activeSheet === 'comments' && selectedVideo && (
          <CommentSheet
            video={selectedVideo}
            comments={currentComments}
            onClose={closeSheet}
            onAddComment={handleAddComment}
          />
        )}

        {activeSheet === 'menu' && selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end bg-black/60 backdrop-blur-sm"
            onClick={closeSheet}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-full rounded-t-[2rem] border-t border-white/10 bg-neutral-950 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20" />

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left text-sm font-bold text-white transition-colors hover:bg-white/5"
                onClick={() => {
                  closeSheet();
                  router.push(`/zap/disque/${selectedVideo.id}`);
                }}
              >
                <Music className="h-5 w-5" />
                Voir le son
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left text-sm font-bold text-white transition-colors hover:bg-white/5"
                onClick={() => {
                  closeSheet();
                  void handleNativeShare(selectedVideo);
                }}
              >
                <Share2 className="h-5 w-5" />
                Partager
              </button>

              <button
                type="button"
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-4 text-sm font-bold text-white/60"
                onClick={closeSheet}
              >
                Annuler
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Play,
  Music,
  MoreVertical,
  Check,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { doc, updateDoc, arrayUnion, arrayRemove, onSnapshot, collection, query, orderBy, getDocs } from 'firebase/firestore';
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
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    poster: 'https://picsum.photos/seed/zap1/600/1000',
    audioName: 'Original Audio — Yannick VFX',
    description: 'Premier test de rendu 3D sur le campus de l\'école. #vfx #coding #zapstudio',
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
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    poster: 'https://picsum.photos/seed/zap2/600/1000',
    audioName: 'Tech Talk — Innovation Hub',
    description: 'Comment nous allons changer la mobility des étudiants à Abidjan. #tech #startup',
  },
];

function formatCount(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')} M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace('.0', '')} K`;
  return value.toString();
}

export default function FeedPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const [videos, setVideos] = useState<Video[]>(BACKUP_VIDEOS);
  const [likedVideos, setLikedVideos] = useState<string[]>([]);
  const [bookmarkedVideos, setBookmarkedVideos] = useState<string[]>([]);
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  
  const [activeVideo, setActiveVideo] = useState('vid-1');
  const [paused, setPaused] = useState(false);
  const [feedMode, setFeedMode] = useState<'for-you' | 'following'>('for-you');

  const [activeHeartAnimation, setActiveHeartAnimation] = useState<{ videoId: string; x: number; y: number } | null>(null);
  const [activeSheet, setActiveSheet] = useState<'comments' | 'menu' | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [progressState, setProgressState] = useState<Record<string, number>>({});
  const [durationState, setDurationState] = useState<Record<string, number>>({});

  const [commentsStore, setCommentsStore] = useState<Record<string, any[]>>({
    'vid-1': [
      { id: 'c1', user: 'fatim_creative', text: 'Incroyable les effets de lumière ! 🔥', time: 'Il y a 2h', likes: 24, isLiked: false },
    ],
  });

  const feedRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  
  const pointerStartRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const doubleTapStateRef = useRef<{ lastTap: number; lastTapVideo: string }>({ lastTap: 0, lastTapVideo: '' });

  useEffect(() => {
    if (!firestore) return;

    const fetchLiveVideos = async () => {
      try {
        const videoSnap = await getDocs(query(collection(firestore, 'videos'), orderBy('createdAt', 'desc')));
        const loaded: Video[] = [];
        videoSnap.forEach((doc) => {
          const data = doc.data();
          loaded.push({
            id: doc.id,
            creatorId: data.creatorId || 'anonymous',
            title: data.title || 'Sans titre',
            creator: data.creator || 'anonymous',
            fullName: data.fullName || data.name || 'Élève',
            institution: data.institution || 'École',
            likes: data.likes || 0,
            comments: data.comments || 0,
            bookmarks: data.bookmarks || 0,
            shares: data.shares || 0,
            videoUrl: data.videoUrl,
            poster: data.poster || 'https://picsum.photos/seed/zap/600/1000',
            audioName: data.audioName || 'Original Audio',
            description: data.description || '',
          });
        });

        if (loaded.length > 0) {
          setVideos(loaded);
          setActiveVideo(loaded[0].id);
        }
      } catch (e) {
        console.error("Erreur lors de la récupération des vidéos réelles :", e);
      }
    };

    fetchLiveVideos();
  }, [firestore]);

  useEffect(() => {
    if (!user?.uid || !firestore) return;

    const userRef = doc(firestore, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setFollowedCreators(data.following || []);
      }
    });

    return () => unsubscribe();
  }, [user?.uid, firestore]);

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, video]) => {
      if (!video) return;
      if (id === activeVideo) {
        if (!paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [activeVideo, paused]);

  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;

    const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-video-id]'));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible && visible.intersectionRatio >= 0.6) {
          const id = visible.target.getAttribute('data-video-id');
          if (id && id !== activeVideo) {
            setActiveVideo(id);
            setPaused(false);
          }
        }
      },
      {
        root: container,
        threshold: [0.3, 0.6, 0.9],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [activeVideo, feedMode]);

  const handleToggleLike = (id: string) => {
    const alreadyLiked = likedVideos.includes(id);
    setLikedVideos((prev) => alreadyLiked ? prev.filter((item) => item !== id) : [...prev, id]);
    setVideos((prev) =>
      prev.map((v) => v.id === id ? { ...v, likes: alreadyLiked ? v.likes - 1 : v.likes + 1 } : v)
    );
  };

  const handlePointerDownGesture = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = {
      time: Date.now(),
      x: e.clientX,
      y: e.clientY
    };
  };

  const handlePointerUpGesture = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    const now = Date.now();
    const diffX = Math.abs(e.clientX - start.x);
    const diffY = Math.abs(e.clientY - start.y);

    if (diffX > 12 || diffY > 12) return; 

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const state = doubleTapStateRef.current;
    const delta = now - start.time;

    if (delta < 300 && state.lastTapVideo === id) {
      if (!likedVideos.includes(id)) {
        handleToggleLike(id);
      }
      setActiveHeartAnimation({ videoId: id, x, y });
      setTimeout(() => setActiveHeartAnimation(null), 850);
      state.lastTap = 0;
    } else {
      state.lastTap = now;
      state.lastTapVideo = id;
      setTimeout(() => {
        if (doubleTapStateRef.current.lastTapVideo === id && doubleTapStateRef.current.lastTap !== 0) {
          setPaused((prev) => !prev);
        }
      }, 250);
    }
  };

  const handleToggleBookmark = (id: string) => {
    const alreadyBookmarked = bookmarkedVideos.includes(id);
    setBookmarkedVideos((prev) => alreadyBookmarked ? prev.filter((item) => item !== id) : [...prev, id]);
    setVideos((prev) =>
      prev.map((v) => v.id === id ? { ...v, bookmarks: alreadyBookmarked ? v.bookmarks - 1 : v.bookmarks + 1 } : v)
    );
  };

  const handleToggleFollow = (creatorId: string) => {
    if (!user?.uid || !firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const isFollowing = followedCreators.includes(creatorId);

    setFollowedCreators(prev => 
      isFollowing ? prev.filter(id => id !== creatorId) : [...prev, creatorId]
    );

    updateDoc(userRef, {
      following: isFollowing ? arrayRemove(creatorId) : arrayUnion(creatorId)
    }).catch(() => {
      setFollowedCreators(prev => 
        isFollowing ? [...prev, creatorId] : prev.filter(id => id !== creatorId)
      );
    });
  };

  const handleNativeShare = async (video: Video) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const shareData = {
      title: video.title,
      text: `Regardez la création de ${video.fullName} sur ZAP! : ${video.description}`,
      url: `${origin}/zap?video=${video.id}`,
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        toast({ title: 'Lien copié !' });
      }
    } catch (err) {}
  };

  const openCommentsSheet = (video: Video) => {
    setSelectedVideo(video);
    setActiveSheet('comments');
  };

  const closeGlobalSheet = () => {
    setActiveSheet(null);
    setSelectedVideo(null);
  };

  const handleAddComment = (text: string) => {
    if (!selectedVideo) return;
    const newComment = {
      id: `c-custom-${Date.now()}`,
      user: user?.username || 'moi_createur',
      text: text,
      time: 'À l\'instant',
      likes: 0,
      isLiked: false
    };
    setCommentsStore((prev) => ({
      ...prev,
      [selectedVideo.id]: [...(prev[selectedVideo.id] || []), newComment]
    }));
    setVideos((prev) => prev.map((v) => v.id === selectedVideo.id ? { ...v, comments: v.comments + 1 } : v));
  };

  const filteredVideos = feedMode === 'following' 
    ? videos.filter(v => followedCreators.includes(v.creatorId))
    : videos;

  const currentSelectedVideoComments = selectedVideo ? (commentsStore[selectedVideo.id] || []) : [];

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      {/* HEADER BARRE TRANSLUCIDE */}
      <header className="fixed inset-x-0 top-0 z-50 flex flex-col items-center bg-black/25 backdrop-blur-xl border-b border-white/5 pt-[env(safe-area-inset-top,0px)] pb-3 md:ml-20 lg:ml-64">
        <div className="flex items-center gap-6 px-4">
          <button 
            onClick={() => setFeedMode('following')}
            className={cn(
              "text-[15px] font-black tracking-tight transition-all duration-300 outline-none relative py-1",
              feedMode === 'following' 
                ? "text-white scale-110" 
                : "text-white/40 hover:text-white/60"
            )}
          >
            Abonnements
            {feedMode === 'following' && (
              <motion.div layoutId="headerIndicator" className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-1 bg-white rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setFeedMode('for-you')}
            className={cn(
              "text-[15px] font-black tracking-tight transition-all duration-300 outline-none relative py-1",
              feedMode === 'for-you' 
                ? "text-white scale-110" 
                : "text-white/40 hover:text-white/60"
            )}
          >
            Pour toi
            {feedMode === 'for-you' && (
              <motion.div layoutId="headerIndicator" className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-1 bg-white rounded-full" />
            )}
          </button>
        </div>
      </header>

      <main
        ref={feedRef}
        className="zap-feed bg-black flex-1 h-full"
      >
        <div className="md:max-w-[480px] lg:max-w-[500px] mx-auto md:py-6 flex flex-col items-center">
          {filteredVideos.length > 0 ? filteredVideos.map((video, index) => {
            const isLiked = likedVideos.includes(video.id);
            const isBookmarked = bookmarkedVideos.includes(video.id);
            const isFollowed = followedCreators.includes(video.creatorId);
            const isActive = activeVideo === video.id;
            const isNearActive = Math.abs(filteredVideos.findIndex(v => v.id === activeVideo) - index) <= 1;

            const currentTime = progressState[video.id] ?? 0;
            const duration = durationState[video.id] ?? 0;
            const currentProgressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

            return (
              <section
                key={video.id}
                data-video-id={video.id}
                className="zap-video md:mb-12 md:rounded-[2rem] md:shadow-[0_0_100px_rgba(0,0,0,0.5)] md:border md:border-neutral-800 md:h-[calc(100vh-80px)] lg:h-[calc(100vh-100px)] md:aspect-[9/16] overflow-hidden group shrink-0"
              >
                <div 
                  className="absolute inset-0 bg-black cursor-pointer"
                  onPointerDown={handlePointerDownGesture}
                  onPointerUp={(e) => handlePointerUpGesture(video.id, e)}
                >
                  <video
                    ref={(el) => { videoRefs.current[video.id] = el; }}
                    src={video.videoUrl}
                    poster={video.poster}
                    muted={true}
                    playsInline
                    loop
                    preload={isActive ? 'auto' : isNearActive ? 'metadata' : 'none'}
                    className="w-full h-full object-cover pointer-events-none"
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d)) setDurationState(prev => ({ ...prev, [video.id]: d }));
                    }}
                    onTimeUpdate={(e) => {
                      const timeVal = e.currentTarget.currentTime;
                      setProgressState(prev => prev[video.id] === timeVal ? prev : { ...prev, [video.id]: timeVal });
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent via-50% to-black/90 pointer-events-none" />
                </div>

                <div className="zap-overlay">
                  <AnimatePresence>
                    {paused && isActive && (
                      <div className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/40 backdrop-blur-sm pointer-events-none">
                        <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                      </div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {activeHeartAnimation && activeHeartAnimation.videoId === video.id && (
                      <div 
                        className="pointer-events-none absolute z-40 flex items-center justify-center"
                        style={{ left: activeHeartAnimation.x - 48, top: activeHeartAnimation.y - 48 }}
                      >
                        <motion.div
                          initial={{ scale: 0.1, rotate: -15, opacity: 0 }}
                          animate={{ scale: [0.1, 1.3, 0.95, 1.05, 1], rotate: [-15, 10, -5, 2, 0], opacity: [0, 1, 1, 1, 0] }}
                          transition={{ duration: 0.7, ease: 'easeOut' }}
                        >
                          <Heart className="h-20 w-20 fill-white text-white drop-shadow-2xl" strokeWidth={1.5} />
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>

                  {/* ACTIONS DROITE */}
                  <div className="absolute bottom-28 right-3 z-30 flex flex-col items-center gap-4 md:bottom-20 md:right-4">
                    <InteractionButton 
                      onClick={() => handleToggleLike(video.id)}
                      active={isLiked}
                      icon={<Heart className={cn("h-6 w-6", isLiked && "fill-primary stroke-primary")} />}
                      label={formatCount(video.likes)}
                      activeColor="text-primary"
                    />

                    <InteractionButton 
                      onClick={() => openCommentsSheet(video)}
                      icon={<MessageCircle className="h-6 w-6" />}
                      label={formatCount(video.comments)}
                    />

                    <InteractionButton 
                      onClick={() => handleToggleBookmark(video.id)}
                      active={isBookmarked}
                      icon={<Bookmark className={cn("h-6 w-6", isBookmarked && "fill-yellow-400 stroke-yellow-400")} />}
                      label={formatCount(video.bookmarks)}
                      activeColor="text-yellow-400"
                    />

                    <InteractionButton 
                      onClick={() => handleNativeShare(video)}
                      icon={<Share2 className="h-5 w-5" />}
                      label={formatCount(video.shares)}
                    />

                    <div className="flex flex-col items-center pt-2">
                      <button
                        onClick={() => router.push(`/zap/disque/${video.id}`)}
                        className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/30 bg-neutral-900 shadow-xl overflow-hidden animate-spin"
                        style={{ animationDuration: '4s' }}
                      >
                        <img src={`https://picsum.photos/seed/${video.creator}/48/48`} className="w-full h-full object-cover mix-blend-luminosity" alt="Disc" />
                        <div className="absolute w-4 h-4 rounded-full bg-primary flex items-center justify-center z-10 shadow-sm border border-white/20">
                          <Music className="h-2 w-2 text-white" />
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* INFOS GAUCHE */}
                  <div className="absolute bottom-28 left-4 right-16 z-20 text-left pointer-events-none md:bottom-20 md:left-6">
                    <div className="space-y-3 pointer-events-auto max-w-[85%]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full border-2 border-white/40 overflow-hidden shrink-0 shadow-xl">
                          <img src={`https://picsum.photos/seed/${video.creator}/64/64`} alt={video.fullName} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-black text-white drop-shadow-md">{video.fullName}</span>
                            {user?.uid !== video.creatorId && (
                              <button
                                onClick={() => handleToggleFollow(video.creatorId)}
                                className={cn(
                                  "text-[10px] font-black px-3 py-1 rounded-full transition-transform shrink-0 uppercase tracking-tight active:scale-95",
                                  isFollowed ? "bg-white/20 text-white" : "bg-primary text-white shadow-lg"
                                )}
                              >
                                {isFollowed ? 'Suivi' : 'Suivre'}
                              </button>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-white/60 tracking-wider uppercase">{video.institution}</span>
                        </div>
                      </div>

                      <div className="space-y-1 text-white">
                        <h3 className="text-sm font-black drop-shadow-sm leading-tight">{video.title}</h3>
                        <p className="text-xs font-medium text-white/90 drop-shadow-sm leading-snug line-clamp-2">{video.description}</p>
                        <div className="flex items-center gap-2 text-[11px] text-white/80 font-black pt-1">
                          <Music className="w-3.5 h-3.5 text-primary animate-pulse shrink-0" />
                          <span className="truncate max-w-[200px] font-mono tracking-tight">{video.audioName}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PROGRESS BAR */}
                  <div className="absolute bottom-0 left-0 right-0 z-40 h-[4px] bg-white/10">
                    <div className="h-full bg-primary shadow-[0_0_10px_#ff2700] transition-[width] duration-150" style={{ width: `${currentProgressPercent}%` }} />
                  </div>
                </div>
              </section>
            );
          }) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4 py-32">
              <div className="w-20 h-20 bg-neutral-100/10 rounded-[2.5rem] flex items-center justify-center text-neutral-600">
                <Music className="w-10 h-10" />
              </div>
              <p className="text-neutral-500 font-bold text-sm">Aucune vidéo disponible pour le moment.</p>
              <Button variant="outline" className="rounded-full text-xs font-black uppercase tracking-widest text-white border-white/20" onClick={() => setFeedMode('for-you')}>Découvrir</Button>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {activeSheet === 'comments' && selectedVideo && (
          <CommentSheet 
            video={selectedVideo}
            comments={currentSelectedVideoComments}
            onClose={closeGlobalSheet}
            onAddComment={handleAddComment}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function InteractionButton({ onClick, icon, label, active, activeColor }: { onClick: () => void, icon: React.ReactNode, label: string, active?: boolean, activeColor?: string }) {
  return (
    <div className="flex flex-col items-center">
      <button
        onClick={onClick}
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white shadow-xl backdrop-blur-md active:scale-90 transition-all outline-none",
          active && (activeColor || "text-primary border-primary/20 bg-primary/10")
        )}
      >
        {icon}
      </button>
      <span className="mt-1.5 text-[11px] font-black text-white drop-shadow-lg select-none uppercase tracking-tighter">{label}</span>
    </div>
  );
}

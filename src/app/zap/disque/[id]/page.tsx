'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Music, Play, Disc, Film, Sparkles, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type VideoTrackMock = {
  id: string;
  audioName: string;
  creator: string;
  count: string;
  avatarSeed: string;
};

const AUDIO_MAP: Record<string, VideoTrackMock> = {
  'vid-1': { id: 'vid-1', audioName: 'Original Audio — Yannick VFX', creator: 'yannick_vfx', count: '1.2 K', avatarSeed: 'yannick' },
  'vid-2': { id: 'vid-2', audioName: 'Tech Talk — Innovation Hub', creator: 'amina_diop', count: '482', avatarSeed: 'amina' },
  'vid-3': { id: 'vid-3', audioName: 'Coupé Décalé Remix 2024', creator: 'marc_dance', count: '12.4 K', avatarSeed: 'marc' },
};

export default function DisqueAudioPage(props: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(props.params);
  const trackId = resolvedParams?.id || 'vid-1';
  
  const currentTrack = AUDIO_MAP[trackId] || AUDIO_MAP['vid-1'];

  const gridThumbnails = [
    { id: 'g-1', seed: 'v1', count: '45.1K' },
    { id: 'g-2', seed: 'v2', count: '12.4K' },
    { id: 'g-3', seed: 'v3', count: '8.2K' },
    { id: 'g-4', seed: 'v4', count: '4.1K' },
    { id: 'g-5', seed: 'v5', count: '2.9K' },
    { id: 'g-6', seed: 'v6', count: '1.2K' },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] relative selection:bg-primary/30 overflow-x-hidden">
      <header className="sticky top-0 z-50 bg-neutral-950/90 backdrop-blur-xl px-4 h-[calc(env(safe-area-inset-top,0px)+3.5rem)] pt-[env(safe-area-inset-top,0px)] border-b border-white/5 flex items-center justify-between">
        <button 
          onClick={() => router.back()} 
          className="p-2 -ml-2 rounded-2xl bg-white/5 text-white/80 active:scale-90 transition-all border border-white/5"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-500 italic">Piste Sonore</span>
        <div className="w-10" />
      </header>

      <div className="p-6 flex flex-col items-center gap-6 text-center">
        <div className="relative w-40 h-40 shrink-0 rounded-full border-4 border-white/10 bg-neutral-900 flex items-center justify-center overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
          <div className="absolute inset-0 rounded-full border-8 border-neutral-800/50 animate-spin-slow">
            <img 
              src={`https://picsum.photos/seed/${currentTrack.avatarSeed}/200/200`} 
              alt="Track Artwork" 
              className="w-full h-full object-cover opacity-60 mix-blend-luminosity"
            />
          </div>
          <div className="absolute w-12 h-12 rounded-full bg-black border-2 border-white/20 flex items-center justify-center z-10 shadow-2xl">
            <Disc className="w-6 h-6 text-primary animate-pulse" />
          </div>
        </div>

        <div className="space-y-2 max-w-xs">
          <h1 className="text-xl font-black tracking-tighter leading-tight text-white line-clamp-2">
            {currentTrack.audioName}
          </h1>
          <p className="text-sm text-neutral-400 font-bold tracking-tight">
            par <span className="text-neutral-200">@{currentTrack.creator}</span>
          </p>
          <div className="flex justify-center pt-2">
            <Badge variant="glass" className="text-[10px] font-black px-4 py-1 gap-1.5 border-primary/20 bg-primary/10 text-primary">
              <Film className="w-3 h-3" /> {currentTrack.count} PROJETS CRÉÉS
            </Badge>
          </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 mb-4 px-1">
          <Sparkles className="w-3.5 h-3.5 text-primary fill-primary" /> Tendances
        </div>

        <div className="grid grid-cols-3 gap-1 md:gap-2">
          {gridThumbnails.map((thumb) => (
            <div 
              key={thumb.id} 
              onClick={() => router.push('/zap')}
              className="relative aspect-[3/4] bg-neutral-900 overflow-hidden cursor-pointer group active:opacity-80 rounded-[1.25rem] border border-white/5 shadow-lg"
            >
              <img 
                src={`https://picsum.photos/seed/${thumb.seed}/300/400`} 
                alt="Video thumbnail" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-2 left-2.5 text-[10px] font-black tracking-tight text-white flex items-center gap-1 drop-shadow-md">
                <Play className="w-2.5 h-2.5 fill-white stroke-none" /> {thumb.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] pt-6 bg-gradient-to-t from-neutral-950 via-neutral-950 to-transparent">
        <Button 
          onClick={() => router.push('/zap/studio')}
          className="w-full max-w-md mx-auto h-14 bg-primary text-white font-black text-xs uppercase tracking-[0.25em] rounded-2xl shadow-[0_15px_40px_rgba(255,39,0,0.4)] hover:bg-primary/90 flex items-center justify-center gap-3 active:scale-[0.98] transition-all border border-white/10"
        >
          <Music className="w-4.5 h-4.5" /> Utiliser ce son
        </Button>
      </div>
    </div>
  );
}

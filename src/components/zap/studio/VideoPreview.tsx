'use client';

import React from 'react';
import { ArrowLeft, Check, Music, Scissors, Type, Sparkles, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VideoPreviewProps {
  videoUrl: string;
  onNext: () => void;
  onBack: () => void;
}

export function VideoPreview({ videoUrl, onNext, onBack }: VideoPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-[100dvh]">
      <div className="relative flex-1 bg-black">
        <video 
          src={videoUrl} 
          className="w-full h-full object-contain" 
          autoPlay 
          loop 
          playsInline
        />
        
        {/* Navigation Overlays */}
        <button 
          onClick={onBack}
          className="absolute top-10 left-4 p-2 bg-black/40 backdrop-blur-md rounded-full text-white z-20"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <button 
          onClick={onNext}
          className="absolute top-10 right-4 h-10 px-6 bg-primary rounded-full text-white font-black text-xs uppercase tracking-widest z-20 shadow-lg active:scale-95 transition-transform"
        >
          Suivant
        </button>

        {/* Side Toolbar */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-6 z-20">
          <ToolButton icon={<Scissors className="w-5 h-5" />} label="Éditer" />
          <ToolButton icon={<Type className="w-5 h-5" />} label="Texte" />
          <ToolButton icon={<Sparkles className="w-5 h-5" />} label="Effets" />
          <ToolButton icon={<Volume2 className="w-5 h-5" />} label="Volume" />
        </div>

        {/* Bottom Audio Badge */}
        <div className="absolute bottom-10 left-4 right-16 z-20">
          <div className="flex items-center gap-2 p-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full w-fit max-w-full overflow-hidden">
            <Music className="w-3.5 h-3.5 text-white animate-pulse" />
            <span className="text-[10px] font-bold text-white truncate">Audio original — ZAP Studio</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform">
      <div className="w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/5">
        {icon}
      </div>
      <span className="text-[10px] font-black text-white uppercase drop-shadow-md">{label}</span>
    </button>
  );
}

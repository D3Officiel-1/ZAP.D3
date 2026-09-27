'use client';

import React, { useState } from 'react';
import { ArrowLeft, Scissors, Type, Volume2, Music, Check, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface VideoPreviewProps {
  videoUrl: string;
  onNext: () => void;
  onBack: () => void;
}

export function VideoPreview({ videoUrl, onNext, onBack }: VideoPreviewProps) {
  const [filter, setFilter] = useState('none');
  const [isMuted, setIsMuted] = useState(false);

  const filters = [
    { name: 'Naturel', value: 'none' },
    { name: 'Vibrant', value: 'saturate(1.5) contrast(1.1)' },
    { name: 'Rétro', value: 'sepia(0.4) contrast(0.9) brightness(1.1)' },
    { name: 'Noir & Blanc', value: 'grayscale(1)' },
    { name: 'Glitch', value: 'hue-rotate(90deg) contrast(1.2)' },
  ];

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-[100dvh] w-full overflow-hidden">
      {/* Immersive Background Video */}
      <div className="absolute inset-0 z-0">
        <video 
          src={videoUrl} 
          className="w-full h-full object-cover transition-all duration-700" 
          style={{ filter }}
          autoPlay 
          loop 
          playsInline
          muted={isMuted}
        />
      </div>
      
      {/* Controls Overlay */}
      <div className="relative z-10 h-full w-full flex flex-col pointer-events-none">
        <header className="flex items-center justify-between p-6 pt-10 bg-gradient-to-b from-black/40 to-transparent pointer-events-auto">
          <button onClick={onBack} className="p-3 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-2xl text-white active:scale-90 transition-transform">
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <button 
            onClick={onNext}
            className="h-12 px-8 bg-white text-black rounded-2xl font-[1000] text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-transform flex items-center gap-2 pointer-events-auto"
          >
            Suivant <Check className="w-4 h-4 stroke-[4]" />
          </button>
        </header>

        <div className="flex-1" />

        {/* Vertical Tool Buttons */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto">
          <ToolButton icon={<Scissors className="w-5 h-5" />} label="Couper" />
          <ToolButton icon={<Type className="w-5 h-5" />} label="Texte" />
          <ToolButton icon={<Wand2 className="w-5 h-5" />} label="Effets" />
          <ToolButton 
            icon={<Volume2 className="w-5 h-5" />} 
            label="Son" 
            active={!isMuted} 
            onClick={() => setIsMuted(!isMuted)} 
          />
        </div>

        {/* Filter Selector & Audio Label */}
        <div className="px-6 pb-[calc(env(safe-area-inset-bottom,20px)+2rem)] space-y-8 pointer-events-auto">
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4">
            {filters.map((f) => (
              <button
                key={f.name}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                  filter === f.value 
                    ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                    : "bg-black/40 border-white/10 text-white/60 backdrop-blur-md"
                )}
              >
                {f.name}
              </button>
            ))}
          </div>

          <motion.div 
            animate={{ x: [0, -10, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-3xl border border-white/10 rounded-2xl w-fit max-w-full overflow-hidden shadow-2xl"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <Music className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-black text-white truncate uppercase tracking-tighter italic">Studio Master Audio</span>
              <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none">ZAP Records — 2024</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform group">
      <div className={cn(
        "w-12 h-12 backdrop-blur-3xl rounded-2xl flex items-center justify-center border transition-all shadow-xl",
        active ? "bg-primary border-primary text-white" : "bg-black/40 border-white/10 text-white/90 group-hover:bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-[9px] font-[1000] text-white uppercase tracking-widest drop-shadow-md">{label}</span>
    </button>
  );
}
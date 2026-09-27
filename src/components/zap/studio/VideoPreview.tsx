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
    { name: 'N&B', value: 'grayscale(1)' },
    { name: 'Glitch', value: 'hue-rotate(90deg) contrast(1.2)' },
  ];

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-[100dvh] w-full overflow-hidden touch-none">
      {/* Vidéo de fond avec filtre appliqué visuellement */}
      <div className="absolute inset-0 z-0 overflow-hidden flex items-center justify-center">
        <video 
          src={videoUrl} 
          className="w-full h-full object-cover transition-all duration-700 pointer-events-none" 
          style={{ filter }}
          autoPlay 
          loop 
          playsInline
          muted={isMuted}
        />
      </div>
      
      <div className="relative z-10 h-full w-full flex flex-col pointer-events-none">
        <header className="flex items-center justify-between p-6 pt-10 pointer-events-auto">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="p-3 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl text-white shadow-xl active:bg-black/60 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={onNext}
            className="h-12 px-8 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl flex items-center gap-2 active:bg-neutral-200 transition-colors"
          >
            Suivant <Check className="w-4 h-4 stroke-[4]" />
          </motion.button>
        </header>

        <div className="flex-1" />

        {/* Barre d'outils d'édition rapide */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto">
          <ToolButton icon={<Scissors className="w-5 h-5" />} label="Couper" />
          <ToolButton icon={<Type className="w-5 h-5" />} label="Texte" />
          <ToolButton icon={<Wand2 className="w-5 h-5" />} label="Effets" />
          <ToolButton 
            icon={<Volume2 className={cn("w-5 h-5", isMuted && "opacity-40")} />} 
            label="Son" 
            active={!isMuted} 
            onClick={() => setIsMuted(!isMuted)} 
          />
        </div>

        {/* Sélecteur de filtres en bas */}
        <div className="px-6 pb-[calc(env(safe-area-inset-bottom,20px)+2rem)] space-y-8 pointer-events-auto">
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 -mx-6 px-6">
            {filters.map((f) => (
              <button
                key={f.name}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border shadow-lg active:scale-95",
                  filter === f.value 
                    ? "bg-primary border-primary text-white" 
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
            className="flex items-center gap-3 p-3 bg-black/40 backdrop-blur-3xl border border-white/10 rounded-2xl w-fit max-w-[80%] shadow-2xl"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-lg">
              <Music className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-black text-white truncate uppercase italic tracking-tighter">Audio original - Studio ZAP!</span>
              <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest leading-none">ZAP Record — 2024</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <motion.button 
      whileTap={{ scale: 0.9 }}
      onClick={onClick} 
      className="flex flex-col items-center gap-1.5 group"
    >
      <div className={cn(
        "w-12 h-12 backdrop-blur-3xl rounded-2xl flex items-center justify-center border transition-all shadow-2xl active:bg-white/10",
        active ? "bg-primary border-primary text-white" : "bg-black/40 border-white/10 text-white/90"
      )}>
        {icon}
      </div>
      <span className="text-[9px] font-black text-white uppercase tracking-tighter drop-shadow-lg">{label}</span>
    </motion.button>
  );
}

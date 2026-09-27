'use client';

import React, { useState } from 'react';
import { ArrowLeft, AtSign, Hash, Globe, ChevronRight, MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface VideoMetadataProps {
  videoPreview: string;
  onPublish: (data: { title: string; description: string; allowComments: boolean }) => void;
  onBack: () => void;
  isPublishing: boolean;
}

export function VideoMetadata({ videoPreview, onPublish, onBack, isPublishing }: VideoMetadataProps) {
  const [description, setDescription] = useState('');
  const [allowComments, setAllowComments] = useState(true);

  const handlePublishClick = () => {
    if (isPublishing) return;
    const title = description.trim().split(/\s+/)[0] || 'Ma création ZAP';
    onPublish({
      title,
      description: description.trim(),
      allowComments
    });
  };

  return (
    <div className="fixed inset-0 bg-[#F9F9FC] z-50 flex flex-col h-[100dvh] text-neutral-900 overflow-y-auto w-full">
      <header className="sticky top-0 bg-white/80 backdrop-blur-xl border-b border-neutral-100 px-6 h-16 flex items-center justify-between z-20 w-full shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 text-neutral-600 active:scale-90 transition-transform">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xs font-black uppercase tracking-[0.2em] italic">Configuration finale</h1>
        <div className="w-10" />
      </header>

      <main className="p-6 space-y-10 flex-1 max-w-lg mx-auto w-full">
        <div className="flex gap-6 items-start">
          <div className="flex-1 space-y-4">
            <div className="relative group">
              <Textarea 
                placeholder="Dis-en plus sur ta création... #zap #ecole #talent"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-none bg-white p-5 rounded-3xl resize-none h-48 text-base font-bold placeholder:text-neutral-300 focus-visible:ring-4 focus-visible:ring-primary/5 shadow-sm transition-all"
              />
              <div className="absolute bottom-4 left-4 flex gap-2">
                <TagButton icon={<Hash className="w-3.5 h-3.5" />} label="Hashtag" />
                <TagButton icon={<AtSign className="w-3.5 h-3.5" />} label="Ami" />
              </div>
            </div>
          </div>
          
          <div className="relative w-28 aspect-[9/16] rounded-2xl overflow-hidden bg-black shrink-0 border-4 border-white shadow-2xl rotate-2 transition-transform active:rotate-0">
            <video 
              src={videoPreview} 
              className="w-full h-full object-cover" 
              autoPlay 
              loop 
              muted 
              playsInline 
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10 pointer-events-none">
              <span className="text-[8px] font-black text-white uppercase tracking-widest text-center px-2 drop-shadow-md">Aperçu direct</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-4">Préférences de visibilité</p>
          <div className="bg-white rounded-[2.5rem] border border-neutral-100 shadow-sm overflow-hidden p-2 space-y-1">
            <OptionRow icon={<Globe className="w-5 h-5 text-sky-500" />} title="Visibilité" desc="Tout le monde" hasArrow />
            <OptionRow 
              icon={<MessageCircle className="w-5 h-5 text-emerald-500" />} 
              title="Autoriser les commentaires" 
              right={<Switch checked={allowComments} onCheckedChange={setAllowComments} className="data-[state=checked]:bg-emerald-500" />}
            />
          </div>
        </div>
      </main>

      <footer className="p-6 border-t border-neutral-100 bg-white/80 backdrop-blur-xl space-y-4 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] w-full shrink-0">
        <div className="flex gap-4 max-w-lg mx-auto w-full">
          <Button 
            variant="outline" 
            className="flex-1 h-16 rounded-3xl border-neutral-200 font-[1000] text-[10px] uppercase tracking-widest text-neutral-400 active:bg-neutral-50 transition-colors"
            onClick={() => alert("Brouillon enregistré !")}
          >
            Brouillons
          </Button>
          <Button 
            disabled={isPublishing}
            onClick={handlePublishClick}
            className={cn(
              "flex-[2.5] h-16 rounded-3xl bg-neutral-900 text-white font-[1000] text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-3",
              isPublishing && "opacity-70"
            )}
          >
            {isPublishing ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Envoi...
              </span>
            ) : (
              <>Publier le projet <Send className="w-4 h-4" /></>
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
}

function TagButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-[10px] font-black text-neutral-600 flex items-center gap-1.5 transition-colors active:scale-95">
      {icon} {label}
    </button>
  );
}

function OptionRow({ icon, title, desc, hasArrow, right }: { icon: React.ReactNode; title: string; desc?: string; hasArrow?: boolean; right?: React.ReactNode }) {
  return (
    <div className="p-4 flex items-center justify-between active:bg-neutral-50 transition-colors rounded-[2rem]">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-neutral-50 flex items-center justify-center border border-neutral-100 shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-black text-neutral-900 tracking-tight truncate">{title}</p>
          {desc && <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">{desc}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {right}
        {hasArrow && <ChevronRight className="w-4 h-4 text-neutral-300" />}
      </div>
    </div>
  );
}

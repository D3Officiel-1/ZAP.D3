'use client';

import React, { useState } from 'react';
import { ArrowLeft, AtSign, Hash, Globe, Lock, ChevronRight, MessageCircle, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

interface VideoMetadataProps {
  videoPreview: string;
  onPublish: (data: { title: string; description: string; allowComments: boolean }) => void;
  onBack: () => void;
  isPublishing: boolean;
}

export function VideoMetadata({ videoPreview, onPublish, onBack, isPublishing }: VideoMetadataProps) {
  const [description, setDescription] = useState('');
  const [allowComments, setAllowComments] = useState(true);

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col h-[100dvh] text-neutral-900 overflow-y-auto">
      <header className="sticky top-0 bg-white border-b border-neutral-100 px-4 h-14 flex items-center justify-between z-10">
        <button onClick={onBack} className="p-1 -ml-1 text-neutral-600 active:scale-90 transition-transform">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-sm font-black uppercase tracking-widest">Publier</h1>
        <div className="w-6" />
      </header>

      <main className="p-4 space-y-8 flex-1">
        <div className="flex gap-4">
          <div className="flex-1">
            <Textarea 
              placeholder="Décrivez votre création... #zap #ecole"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border-none bg-transparent p-0 resize-none h-32 text-base font-medium placeholder:text-neutral-400 focus-visible:ring-0"
            />
            <div className="flex gap-2 mt-2">
              <button className="px-3 py-1.5 bg-neutral-100 rounded-full text-xs font-bold text-neutral-600 flex items-center gap-1.5">
                <Hash className="w-3 h-3" /> Hashtag
              </button>
              <button className="px-3 py-1.5 bg-neutral-100 rounded-full text-xs font-bold text-neutral-600 flex items-center gap-1.5">
                <AtSign className="w-3 h-3" /> Mentionner
              </button>
            </div>
          </div>
          
          <div className="relative w-24 aspect-[3/4] rounded-lg overflow-hidden bg-neutral-100 shrink-0 border border-neutral-200">
            <video src={videoPreview} className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <span className="text-[9px] font-black text-white uppercase tracking-tighter text-center px-1">Choisir la couverture</span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="p-4 bg-neutral-50 rounded-2xl flex items-center justify-between group active:bg-neutral-100 transition-colors">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-neutral-500" />
              <div>
                <p className="text-sm font-bold">Qui peut regarder ?</p>
                <p className="text-xs text-neutral-400 font-medium">Tout le monde</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-300" />
          </div>

          <div className="p-4 bg-neutral-50 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-5 h-5 text-neutral-500" />
              <p className="text-sm font-bold">Autoriser les commentaires</p>
            </div>
            <Switch checked={allowComments} onCheckedChange={setAllowComments} />
          </div>

          <div className="p-4 bg-neutral-50 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Play className="w-5 h-5 text-neutral-500" />
              <p className="text-sm font-bold">Autoriser le remix (Duo)</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </main>

      <footer className="p-4 border-t border-neutral-100 bg-white space-y-3 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)]">
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1 h-14 rounded-xl border-neutral-200 font-black text-xs uppercase tracking-widest">
            Brouillons
          </Button>
          <Button 
            disabled={isPublishing}
            onClick={() => onPublish({ title: description.split(' ')[0] || 'Sans titre', description, allowComments })}
            className="flex-[2] h-14 rounded-xl bg-primary text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20"
          >
            {isPublishing ? 'Publication...' : 'Publier sur ZAP!'}
          </Button>
        </div>
      </footer>
    </div>
  );
}

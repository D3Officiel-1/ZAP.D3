'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { 
  ChevronLeft, 
  Loader2, 
  Camera,
  ChevronRight,
  Copy,
  Link2
} from 'lucide-react';

export default function EditProfilePage() {
  const router = useRouter();
  const fs = useFirestore();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (!uid) {
      router.replace('/auth');
      return;
    }

    if (fs) {
      getDoc(doc(fs, 'users', uid)).then(snap => {
        if (snap.exists()) {
          setProfile(snap.data());
        }
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    }
  }, [fs, router]);

  const copyToClipboard = (text: string) => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(text);
      toast({ title: "Copié !", description: "Lien copié dans le presse-papier." });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F9FC] flex flex-col items-center justify-center text-neutral-400">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="mt-4 text-[10px] font-black uppercase tracking-widest opacity-60">Chargement du studio...</p>
      </div>
    );
  }

  const linksCount = profile?.links?.length || 0;

  return (
    <div className="min-h-screen bg-[#F9F9FC] text-neutral-900 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] flex flex-col">
      <header className="sticky top-0 z-50 bg-[#F9F9FC]/80 backdrop-blur-xl border-b border-neutral-100 px-4 h-[calc(env(safe-area-inset-top,0px)+3.5rem)] pt-[env(safe-area-inset-top,0px)] flex items-center justify-center relative shrink-0">
        <button 
          onClick={() => router.back()} 
          className="absolute left-4 p-2.5 rounded-2xl bg-white border border-neutral-200 text-neutral-600 active:scale-90 transition-all shadow-sm"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xs font-black uppercase tracking-[0.2em] text-neutral-900 italic">Modifier mon pass</h1>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full p-6 space-y-10 overflow-y-auto">
        
        <div className="flex flex-col items-center justify-center space-y-5">
          <div 
            className="w-28 h-28 rounded-[2.5rem] bg-white border-2 border-neutral-100 flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-xl relative overflow-hidden group"
            onClick={() => toast({ title: "Prochainement", description: "Le téléchargement de photo sera bientôt disponible." })}
          >
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center z-10 opacity-0 group-active:opacity-100 transition-opacity">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <img 
              src={`https://picsum.photos/seed/${profile?.username || 'avatar'}/250/250`} 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 right-2 w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg border-2 border-white">
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <button 
            onClick={() => toast({ title: "Prochainement", description: "Le téléchargement de photo sera bientôt disponible." })}
            className="text-[11px] font-black uppercase tracking-widest text-primary hover:opacity-70 transition-opacity bg-primary/5 px-4 py-2 rounded-full border border-primary/10"
          >
            Changer ma photo
          </button>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4 opacity-70">Identité publique</p>
            <div className="bg-white rounded-[2.5rem] border border-neutral-200/80 shadow-sm overflow-hidden divide-y divide-neutral-50">
              <Link href="/zap/profile/edit/nom" className="flex items-center px-6 py-5 group cursor-pointer active:bg-neutral-50 justify-between">
                <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Nom</span>
                <div className="flex items-center space-x-2 min-w-0 flex-1 justify-end">
                  <span className="text-sm font-black text-neutral-900 truncate">
                    {profile?.name || 'Ajouter un nom'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-neutral-200 shrink-0" />
                </div>
              </Link>

              <Link href="/zap/profile/edit/username" className="flex items-center px-6 py-5 group cursor-pointer active:bg-neutral-50 justify-between">
                <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Pseudo</span>
                <div className="flex items-center space-x-2 min-w-0 flex-1 justify-end">
                  <span className="text-sm font-mono font-black text-primary truncate">
                    @{profile?.username || 'pseudo'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-neutral-200 shrink-0" />
                </div>
              </Link>

              <div className="flex items-center px-6 py-5 justify-between">
                <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Lien Pass</span>
                <div className="flex items-center space-x-2 justify-end flex-1 min-w-0">
                  <span className="text-[12px] font-mono font-bold text-neutral-300 truncate">
                    zap.ci/@{profile?.username || '...'}
                  </span>
                  <button 
                    onClick={() => copyToClipboard(`zap.ci/@${profile?.username}`)}
                    className="p-2 bg-neutral-50 rounded-xl text-neutral-400 hover:text-primary active:scale-90 transition-all shrink-0 border border-neutral-100 shadow-inner"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4 opacity-70">Bio & Réseaux</p>
            <div className="bg-white rounded-[2.5rem] border border-neutral-200/80 shadow-sm overflow-hidden divide-y divide-neutral-50">
              <Link href="/zap/profile/edit/bio" className="flex items-center px-6 py-5 group cursor-pointer active:bg-neutral-50 justify-between">
                <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Bio</span>
                <div className="flex items-center space-x-2 min-w-0 flex-1 justify-end">
                  <span className="text-sm font-bold text-neutral-900 line-clamp-1 max-w-[180px]">
                    {profile?.bio || 'Décrivez votre univers...'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-neutral-200 shrink-0" />
                </div>
              </Link>

              <Link href="/zap/profile/edit/links" className="flex items-center px-6 py-5 group cursor-pointer active:bg-neutral-50 justify-between">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-primary" />
                  <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Liens</span>
                </div>
                <div className="flex items-center space-x-2 min-w-0 flex-1 justify-end">
                  <span className="text-sm font-black text-primary bg-primary/5 px-3 py-1 rounded-full">
                    {linksCount > 0 ? `${linksCount} lien${linksCount > 1 ? 's' : ''}` : 'Ajouter'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-neutral-200 shrink-0" />
                </div>
              </Link>

              <div className="flex items-center px-6 py-5 justify-between bg-neutral-50/30">
                <span className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest">Commune</span>
                <span className="text-sm font-black text-neutral-900">
                  {profile?.commune || 'Abidjan'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4 opacity-70">École</p>
            <div className="bg-white rounded-[2.5rem] border border-neutral-200/80 shadow-sm overflow-hidden p-6 bg-neutral-50/50">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Établissement actuel</span>
                <span className="text-sm font-black text-neutral-500 leading-tight uppercase">
                  {profile?.company || 'Non défini'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

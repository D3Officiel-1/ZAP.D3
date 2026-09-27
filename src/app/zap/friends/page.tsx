'use client';

import React, { useState, useEffect } from 'react';
import { Users, Flame, Award, PenSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export default function FriendsPage() {
  const { toast } = useToast();
  const fs = useFirestore();
  const [profile, setProfile] = useState<any>(null);
  const [newPostText, setNewPostText] = useState('');
  const [friendsPosts, setFriendsPosts] = useState([
    { id: 'f-1', user: 'marie_kh', name: 'Marie Koné', school: 'Lycée Moderne Marcory', action: 'a partagé un nouveau script de court-métrage', time: 'Il y a 5 min', avatarSeed: 'marie' },
    { id: 'f-2', user: 'gilles_art', name: 'Gilles Touré', school: 'Collège Notre Dame', action: 'a remporté le ZAP d\'Or de la semaine en montage', time: 'Il y a 2h', avatarSeed: 'gilles' },
    { id: 'f-3', user: 'fatim_creative', name: 'Fatim Cissé', school: 'Lycée Moderne Amagou', action: 'recherche un cadreur pour son projet de science', time: 'Il y a 5h', avatarSeed: 'fatim' }
  ]);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (uid && fs) {
      getDoc(doc(fs, 'users', uid)).then(snap => snap.exists() && setProfile(snap.data()));
    }
  }, [fs]);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    const newPost = {
      id: `f-custom-${Date.now()}`,
      user: profile?.username || 'mon_pseudo',
      name: profile?.name || 'Moi',
      school: profile?.company || 'Mon Établissement',
      action: newPostText.trim(),
      time: 'À l\'instant',
      avatarSeed: 'moi'
    };

    setFriendsPosts([newPost, ...friendsPosts]);
    setNewPostText('');
    toast({
      title: 'Publié !',
      description: 'Votre idée a été partagée sur le mur de l\'école.',
    });
  };

  return (
    <div className="p-4 space-y-6 max-w-md mx-auto text-neutral-900 pb-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] pt-[calc(env(safe-area-inset-top,0px)+1.5rem)] bg-[#F9F9FC] min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-neutral-950">
            Mon Équipe <Badge variant="default" className="text-[10px] font-mono">{profile?.commune || 'Abidjan'}</Badge>
          </h2>
          <p className="text-xs text-neutral-500 font-medium">Le fil d'actualité créatif de votre école.</p>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm border border-primary/5">
          <Users className="w-5 h-5" />
        </div>
      </div>

      <div className="p-5 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 rounded-[2.5rem] text-white shadow-xl border border-white/5 relative overflow-hidden">
        <div className="absolute right-[-10%] top-[-10%] p-4 opacity-5 rotate-12">
          <Award className="w-32 h-32" />
        </div>
        <div className="flex items-center gap-1.5 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
          <Flame className="w-3.5 h-3.5 fill-primary stroke-none animate-pulse" /> Challenge en cours
        </div>
        <h3 className="font-black text-lg mt-1.5 tracking-tight">ZAP d'Or de l'Établissement</h3>
        <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed font-medium">
          Votre école <strong className="text-white">{profile?.company || 'Chargement...'}</strong> concourt pour le meilleur court-métrage de la commune.
        </p>
      </div>

      <form onSubmit={handleCreatePost} className="p-4 bg-white rounded-[2rem] border border-neutral-200/80 shadow-sm space-y-3">
        <div className="flex gap-2.5 items-start">
          <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-[10px] font-black uppercase border border-primary/5">
            {profile?.name?.substring(0,2) || 'Z'}
          </div>
          <Input 
            placeholder="Partager une idée ou un besoin..."
            value={newPostText}
            onChange={(e) => setNewPostText(e.target.value)}
            className="border-none focus-visible:ring-0 px-1 placeholder:text-neutral-300 text-sm font-bold bg-transparent h-10"
          />
        </div>
        <div className="flex justify-end pt-2 border-t border-neutral-50">
          <Button type="submit" size="sm" className="rounded-xl px-5 text-[11px] font-black uppercase tracking-widest gap-2 bg-neutral-950 text-white shadow-md active:scale-95 transition-all">
            <PenSquare className="w-3.5 h-3.5" /> Publier
          </Button>
        </div>
      </form>

      <div className="space-y-3.5">
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-neutral-400 ml-1.5 opacity-60">Fil d'actualité</p>
        {friendsPosts.map((post) => (
          <div key={post.id} className="p-4 bg-white rounded-[2rem] border border-neutral-200/60 shadow-sm flex gap-3.5 items-start hover:border-neutral-300 transition-all">
            <div className="w-11 h-11 rounded-full bg-neutral-50 overflow-hidden shrink-0 border border-neutral-100 shadow-inner">
              <img src={`https://picsum.photos/seed/${post.avatarSeed}/100/100`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-xs text-neutral-900 tracking-tight">@{post.user}</h4>
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">{post.time}</span>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed font-semibold">{post.action}</p>
              <div className="flex items-center gap-1.5 pt-1">
                <div className="w-1 h-1 rounded-full bg-primary" />
                <p className="text-[9px] text-primary font-black uppercase tracking-[0.1em]">{post.school}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Grid, 
  Heart, 
  Lock, 
  Bookmark, 
  BarChart3,
  Repeat2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import placeholderData from '@/lib/placeholder-images.json';
import { ProfileHeader } from '@/components/zap/profile-header';
import { ProfileHero } from '@/components/zap/profile-hero';
import { ProfileVideoGrid } from '@/components/zap/profile-video-grid';

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams();
  const username = params.username as string;
  const fs = useFirestore();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'videos' | 'reposts' | 'liked' | 'bookmarked'>('videos');
  const [isMyProfile, setIsMyProfile] = useState(false);

  const mediaImages = placeholderData.placeholderImages.filter(img => img.id.startsWith('media-'));

  useEffect(() => {
    const fetchProfile = async () => {
      if (!fs || !username) return;

      try {
        const myUid = localStorage.getItem('userId');
        const usersRef = collection(fs, 'users');
        const q = query(usersRef, where('username', '==', username), limit(1));
        const snap = await getDocs(q);

        if (!snap.empty) {
          const userData = snap.docs[0].data();
          setProfile(userData);
          setIsMyProfile(myUid === userData.uid);
        } else {
          toast({ variant: 'destructive', title: 'Erreur', description: 'Créateur introuvable.' });
          router.replace('/zap');
        }
      } catch (err) {
        console.error(err);
        toast({ variant: 'destructive', title: 'Erreur', description: 'Impossible de charger le profil.' });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [fs, username, router, toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">Accès au studio...</p>
      </div>
    );
  }

  if (!profile) return null;

  const displayName = profile.name || `@${profile.username}`;

  return (
    <div className="min-h-screen bg-white text-neutral-900 pb-28 font-sans">
      <ProfileHeader 
        name={displayName} 
        onEditClick={() => router.push('/zap/profile/edit')}
        onViewProfileClick={() => router.push('/zap/profile/vue')}
      />

      <div className="max-w-4xl mx-auto px-4">
        <ProfileHero
          displayName={displayName}
          username={profile.username}
          bio={profile.bio}
          commune={profile.commune}
          company={profile.company}
          link={profile.links?.[0]?.url}
          avatarUrl={profile.avatar || profile.photoURL}
        />

        {!isMyProfile && (
          <div className="flex gap-2 mb-6">
            <Button className="flex-1 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-12 shadow-lg transition-all active:scale-95">
              Suivre
            </Button>
            <Button 
              variant="outline" 
              onClick={() => router.push('/zap/chat')}
              className="flex-1 font-black rounded-2xl h-12 border-neutral-200 active:scale-95"
            >
              Message
            </Button>
          </div>
        )}

        <div className="flex border-b border-neutral-100 bg-white sticky top-14 z-30 w-full overflow-x-auto no-scrollbar">
          {[
            { id: 'videos', icon: Grid },
            { id: 'reposts', icon: Repeat2 },
            { id: 'bookmarked', icon: Bookmark },
            { id: 'liked', icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)} 
                className={cn(
                  "flex-1 min-w-[56px] py-4 flex items-center justify-center relative transition-colors outline-none", 
                  isSelected ? "text-neutral-950" : "text-neutral-300"
                )}
              >
                <Icon className={cn("w-5 h-5", isSelected && "scale-110")} />
                {isSelected && (
                  <motion.div 
                    layoutId="profileActiveTabLine" 
                    className="absolute bottom-0 inset-x-4 h-0.5 bg-neutral-950 rounded-full" 
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-1">
          <AnimatePresence mode="wait">
            {activeTab === 'videos' ? (
              <motion.div key="videos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProfileVideoGrid items={mediaImages} />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-24 text-center text-neutral-400">
                <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-neutral-100">
                   <Lock className="w-6 h-6 text-neutral-200" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest opacity-50">Contenu privé</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

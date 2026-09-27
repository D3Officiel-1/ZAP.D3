'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { StudioCamera } from '@/components/zap/studio/StudioCamera';
import { VideoPreview } from '@/components/zap/studio/VideoPreview';
import { VideoMetadata } from '@/components/zap/studio/VideoMetadata';

type StudioState = 'CAMERA' | 'PREVIEW' | 'DETAILS' | 'UPLOADING';

export default function StudioPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [state, setState] = useState<StudioState>('CAMERA');
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [isPublishing, setIsPublishing] = useState(false);

  // Nettoyage de l'URL du blob lors du changement ou du démontage
  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleVideoCaptured = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    setVideoBlob(blob);
    setVideoUrl(url);
    setState('PREVIEW');
  }, []);

  const handleGallerySelect = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        const url = URL.createObjectURL(file);
        setVideoBlob(file);
        setVideoUrl(url);
        setState('PREVIEW');
      }
    };
    input.click();
  }, [videoUrl]);

  const handlePublish = async (data: { title: string; description: string; allowComments: boolean }) => {
    if (!videoBlob || !user || !firestore) {
        toast({ variant: 'destructive', title: 'Erreur', description: 'Impossible de publier : données manquantes.' });
        return;
    }

    setIsPublishing(true);
    setState('UPLOADING');

    try {
      const formData = new FormData();
      formData.append('file', videoBlob);
      formData.append('upload_preset', 'predict_uploads'); // Preset utilisateur
      formData.append('cloud_name', 'dlxomrluy'); // Cloud name utilisateur

      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/dlxomrluy/video/upload`;
      
      const response = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'Échec du téléversement sur Cloudinary');
      }

      const cloudinaryData = await response.json();
      const downloadUrl = cloudinaryData.secure_url;
      const posterUrl = cloudinaryData.secure_url.replace(/\.[^/.]+$/, ".jpg");

      await addDoc(collection(firestore, 'videos'), {
        creatorId: user.uid,
        creator: user.username || 'createur_zap',
        fullName: user.name || 'Élève ZAP',
        institution: user.company || 'Établissement ZAP',
        title: data.title,
        description: data.description,
        videoUrl: downloadUrl,
        poster: posterUrl,
        audioName: 'Original Audio — ZAP Studio',
        likes: 0,
        comments: 0,
        bookmarks: 0,
        shares: 0,
        allowComments: data.allowComments,
        status: 'published',
        createdAt: serverTimestamp(),
        cloudinaryId: cloudinaryData.public_id,
        duration: cloudinaryData.duration || 0,
      });

      toast({ title: 'Chef-d\'œuvre publié ! 🔥' });
      router.push('/zap');
    } catch (error: any) {
      console.error("Publishing error:", error);
      toast({ variant: 'destructive', title: 'Erreur de publication', description: error.message });
      setState('DETAILS');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 overflow-hidden">
      <AnimatePresence mode="wait">
        {state === 'UPLOADING' ? (
          <motion.div 
            key="uploading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-8"
          >
            <div className="relative w-32 h-32 mb-12">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-primary rounded-full shadow-[0_0_20px_rgba(255,39,0,0.4)]"
              />
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-4 bg-primary/20 rounded-full flex items-center justify-center backdrop-blur-xl"
              >
                <Sparkles className="w-8 h-8 text-primary fill-primary" />
              </motion.div>
            </div>
            <h2 className="text-2xl font-[1000] tracking-tighter uppercase italic text-white text-center">Optimisation en cours...</h2>
            <p className="text-neutral-500 text-[10px] font-black uppercase tracking-[0.3em] mt-4 animate-pulse">Traitement Studio ZAP! en cours</p>
          </motion.div>
        ) : (
          <motion.div 
            key={state}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            {state === 'CAMERA' && (
              <StudioCamera 
                onVideoCaptured={handleVideoCaptured} 
                onGalleryClick={handleGallerySelect}
                onCancel={() => router.back()}
              />
            )}

            {state === 'PREVIEW' && (
              <VideoPreview 
                videoUrl={videoUrl} 
                onNext={() => setState('DETAILS')} 
                onBack={() => { 
                  setState('CAMERA'); 
                  setVideoBlob(null); 
                  if(videoUrl) URL.revokeObjectURL(videoUrl);
                  setVideoUrl('');
                }}
              />
            )}

            {state === 'DETAILS' && (
              <VideoMetadata 
                videoPreview={videoUrl}
                onPublish={handlePublish}
                onBack={() => setState('PREVIEW')}
                isPublishing={isPublishing}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

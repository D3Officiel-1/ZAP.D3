'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useStorage } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

import { StudioCamera } from '@/components/zap/studio/StudioCamera';
import { VideoPreview } from '@/components/zap/studio/VideoPreview';
import { VideoMetadata } from '@/components/zap/studio/VideoMetadata';

type StudioState = 'CAMERA' | 'PREVIEW' | 'DETAILS' | 'UPLOADING';

export default function StudioPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useUser();
  const { toast } = useToast();

  const [state, setState] = useState<StudioState>('CAMERA');
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const handleVideoCaptured = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    setVideoBlob(blob);
    setVideoUrl(url);
    setState('PREVIEW');
  };

  const handleGallerySelect = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        setVideoBlob(file);
        setVideoUrl(url);
        setState('PREVIEW');
      }
    };
    input.click();
  };

  const handlePublish = async (data: { title: string; description: string; allowComments: boolean }) => {
    if (!videoBlob || !user || !firestore || !storage) return;

    setIsPublishing(true);
    setState('UPLOADING');

    try {
      // 1. Upload to Firebase Storage
      const fileName = `${user.uid}_${Date.now()}.webm`;
      const storageRef = ref(storage, `videos/${user.uid}/${fileName}`);
      await uploadBytes(storageRef, videoBlob);
      const downloadUrl = await getDownloadURL(storageRef);

      // 2. Save Metadata to Firestore
      await addDoc(collection(firestore, 'videos'), {
        creatorId: user.uid,
        creator: user.username || 'createur_zap',
        fullName: user.name || 'Élève ZAP',
        institution: user.company || 'Établissement ZAP',
        title: data.title,
        description: data.description,
        videoUrl: downloadUrl,
        poster: 'https://picsum.photos/seed/zapposter/600/1000',
        audioName: 'Original Audio — ZAP Studio',
        likes: 0,
        comments: 0,
        bookmarks: 0,
        shares: 0,
        allowComments: data.allowComments,
        status: 'published',
        createdAt: serverTimestamp(),
      });

      toast({ title: 'Vidéo publiée ! 🔥', description: 'Votre création est en ligne.' });
      router.push('/zap');
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erreur', description: 'Impossible de publier la vidéo.' });
      setState('DETAILS');
    } finally {
      setIsPublishing(false);
    }
  };

  if (state === 'UPLOADING') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-8">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-6" />
        <h2 className="text-xl font-black uppercase tracking-widest">Téléversement...</h2>
        <p className="text-neutral-400 text-sm mt-2 text-center">Ne fermez pas l'application pendant que nous préparons votre vidéo.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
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
    </div>
  );
}

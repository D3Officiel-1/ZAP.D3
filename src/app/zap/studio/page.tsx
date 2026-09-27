'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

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
    if (!videoBlob || !user || !firestore) {
        toast({ variant: 'destructive', title: 'Erreur', description: 'Données manquantes pour la publication.' });
        return;
    }

    setIsPublishing(true);
    setState('UPLOADING');

    try {
      // 1. Upload to Cloudinary (Unsigned upload using the preset)
      const formData = new FormData();
      formData.append('file', videoBlob);
      // Utilisation du nouveau preset predict_uploads
      formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'predict_uploads');
      formData.append('cloud_name', process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dlxomrluy');

      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dlxomrluy'}/video/upload`;
      
      const response = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Erreur lors du téléversement Cloudinary');
      }

      const cloudinaryData = await response.json();
      const downloadUrl = cloudinaryData.secure_url;
      // Cloudinary génère automatiquement une miniature pour les vidéos
      const posterUrl = cloudinaryData.secure_url.replace(/\.[^/.]+$/, ".jpg");

      // 2. Save Metadata to Firestore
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

      toast({ title: 'Vidéo publiée ! 🔥', description: 'Votre création est en ligne via Cloudinary.' });
      router.push('/zap');
    } catch (error: any) {
      console.error("Publication error:", error);
      toast({ 
        variant: 'destructive', 
        title: 'Erreur de publication', 
        description: error.message || 'Impossible de publier la vidéo.' 
      });
      setState('DETAILS');
    } finally {
      setIsPublishing(false);
    }
  };

  if (state === 'UPLOADING') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-8">
        <div className="relative w-24 h-24 mb-8">
            <Loader2 className="w-24 h-24 animate-spin text-primary opacity-20" />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-primary rounded-full animate-pulse" />
            </div>
        </div>
        <h2 className="text-xl font-black uppercase tracking-[0.2em] animate-pulse text-center">Optimisation Cloudinary...</h2>
        <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest mt-4 text-center max-w-[240px]">Traitement haute définition en cours. Ne fermez pas ZAP.</p>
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

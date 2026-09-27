'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { StudioCamera } from '@/components/zap/studio/StudioCamera';
import { VideoPreview } from '@/components/zap/studio/VideoPreview';
import { VideoMetadata } from '@/components/zap/studio/VideoMetadata';

type StudioState =
  | 'CAMERA'
  | 'PREVIEW'
  | 'DETAILS'
  | 'UPLOADING';

export default function StudioPage() {
  const router = useRouter();

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [state, setState] = useState<StudioState>('CAMERA');
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  /*
   * Garde la dernière Blob URL créée.
   * Cela évite les révocations multiples.
   */
  const videoUrlRef = useRef<string | null>(null);

  /*
   * Création centralisée d'une Blob URL.
   */
  const createVideoUrl = useCallback((blob: Blob) => {
    const previousUrl = videoUrlRef.current;

    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
    }

    const newUrl = URL.createObjectURL(blob);

    videoUrlRef.current = newUrl;

    setVideoUrl(newUrl);
    setVideoBlob(blob);

    return newUrl;
  }, []);

  /*
   * Nettoyage d'une vidéo.
   */
  const clearVideo = useCallback(() => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }

    setVideoUrl('');
    setVideoBlob(null);
  }, []);

  /*
   * Nettoyage complet au démontage.
   */
  useEffect(() => {
    return () => {
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
        videoUrlRef.current = null;
      }
    };
  }, []);

  /*
   * Vidéo capturée depuis la caméra.
   */
  const handleVideoCaptured = useCallback(
    (blob: Blob) => {
      if (!blob || blob.size === 0) {
        toast({
          variant: 'destructive',
          title: 'Vidéo invalide',
          description: 'La vidéo capturée est vide ou invalide.',
        });
        return;
      }

      createVideoUrl(blob);
      setState('PREVIEW');
    },
    [createVideoUrl, toast]
  );

  /*
   * Sélection depuis la galerie.
   */
  const handleGallerySelect = useCallback(() => {
    const input = document.createElement('input');

    input.type = 'file';
    input.accept = 'video/*';
    input.setAttribute('capture', 'environment');

    input.onchange = (event) => {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (!file) return;

      if (!file.type.startsWith('video/')) {
        toast({
          variant: 'destructive',
          title: 'Format invalide',
          description: 'Veuillez sélectionner une vidéo.',
        });
        return;
      }

      createVideoUrl(file);
      setState('PREVIEW');
    };

    input.click();
  }, [createVideoUrl, toast]);

  /*
   * Publication.
   */
  const handlePublish = async (data: {
    title: string;
    description: string;
    allowComments: boolean;
  }) => {
    if (isPublishing) return;

    if (!videoBlob) {
      toast({
        variant: 'destructive',
        title: 'Vidéo manquante',
        description: 'Aucune vidéo à publier.',
      });
      return;
    }

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Connexion requise',
        description: 'Connectez-vous avant de publier une vidéo.',
      });
      return;
    }

    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Connexion à la base de données indisponible.',
      });
      return;
    }

    setIsPublishing(true);
    setState('UPLOADING');

    try {
      /*
       * Cloudinary
       */
      const formData = new FormData();

      formData.append('file', videoBlob);
      formData.append(
        'upload_preset',
        'predict_uploads'
      );

      const cloudinaryUrl =
        'https://api.cloudinary.com/v1_1/dlxomrluy/video/upload';

      const response = await fetch(cloudinaryUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let message = 'Échec du téléversement.';

        try {
          const errorData = await response.json();

          message =
            errorData?.error?.message ||
            message;
        } catch {
          // Réponse non JSON
        }

        throw new Error(message);
      }

      const cloudinaryData = await response.json();

      const downloadUrl =
        cloudinaryData.secure_url;

      if (!downloadUrl) {
        throw new Error(
          'Cloudinary n’a pas retourné d’URL vidéo.'
        );
      }

      /*
       * Génération du poster Cloudinary.
       */
      const posterUrl = downloadUrl.replace(
        /\.(mp4|mov|webm|mkv|avi)$/i,
        '.jpg'
      );

      /*
       * Firestore
       */
      await addDoc(
        collection(firestore, 'videos'),
        {
          creatorId: user.uid,

          creator:
            user.username ||
            'createur_zap',

          fullName:
            user.name ||
            'Élève ZAP',

          creatorAvatar: user.avatar || user.photoURL || null,

          institution:
            user.company ||
            'Établissement ZAP',

          title: data.title.trim(),

          description:
            data.description.trim(),

          videoUrl: downloadUrl,

          poster: posterUrl,

          audioName:
            'Original Audio — ZAP Studio',

          likes: 0,
          comments: 0,
          bookmarks: 0,
          shares: 0,

          allowComments:
            data.allowComments,

          status: 'published',

          createdAt:
            serverTimestamp(),

          cloudinaryId:
            cloudinaryData.public_id,

          duration:
            cloudinaryData.duration || 0,
        }
      );

      toast({
        title: 'Vidéo publiée',
        description:
          'Ta vidéo est maintenant disponible sur ZAP.',
      });

      /*
       * On peut libérer la Blob URL avant
       * de quitter la page.
       */
      clearVideo();

      router.replace('/zap');
    } catch (error) {
      console.error(
        'Publishing error:',
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : 'Une erreur est survenue pendant la publication.';

      toast({
        variant: 'destructive',
        title: 'Erreur de publication',
        description: message,
      });

      setState('DETAILS');
    } finally {
      setIsPublishing(false);
    }
  };

  /*
   * Retour caméra.
   */
  const handleBackToCamera = useCallback(() => {
    clearVideo();
    setState('CAMERA');
  }, [clearVideo]);

  /*
   * Retour preview.
   */
  const handleBackToPreview = useCallback(() => {
    if (!videoBlob || !videoUrl) {
      setState('CAMERA');
      return;
    }

    setState('PREVIEW');
  }, [videoBlob, videoUrl]);

  return (
    <main className="zap-app bg-black text-white selection:bg-primary/30">

      <AnimatePresence mode="wait">

        {state === 'UPLOADING' ? (

          <motion.div
            key="uploading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed
              inset-0
              z-[100]
              flex
              min-h-[100dvh]
              flex-col
              items-center
              justify-center
              bg-black
              px-8
              safe-y
            "
          >

            <div className="relative mb-12 h-32 w-32">

              <motion.div
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="
                  absolute
                  inset-0
                  rounded-full
                  border-t-2
                  border-primary
                  shadow-[0_0_20px_rgba(255,39,0,0.4)]
                "
              />

              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
                className="
                  absolute
                  inset-4
                  flex
                  items-center
                  justify-center
                  rounded-full
                  bg-primary/20
                  backdrop-blur-xl
                "
              >

                <Sparkles
                  className="
                    h-8
                    w-8
                    fill-primary
                    text-primary
                  "
                />

              </motion.div>

            </div>

            <h2 className="
              text-center
              text-2xl
              font-black
              uppercase
              italic
              tracking-tighter
            ">
              Optimisation en cours...
            </h2>

            <p className="
              mt-4
              text-center
              text-[10px]
              font-black
              uppercase
              tracking-[0.3em]
              text-neutral-500
              animate-pulse
            ">
              Traitement Studio ZAP en cours
            </p>

          </motion.div>

        ) : (

          <motion.div
            key={state}
            initial={{
              opacity: 0,
              scale: 1.02,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              scale: 0.98,
            }}
            transition={{
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              h-[100dvh]
              min-h-[100dvh]
              w-full
              overflow-hidden
            "
          >

            {state === 'CAMERA' && (
              <StudioCamera
                onVideoCaptured={
                  handleVideoCaptured
                }
                onGalleryClick={
                  handleGallerySelect
                }
                onCancel={() =>
                  router.back()
                }
              />
            )}

            {state === 'PREVIEW' &&
              videoUrl && (
                <VideoPreview
                  videoUrl={videoUrl}
                  onNext={() =>
                    setState('DETAILS')
                  }
                  onBack={
                    handleBackToCamera
                  }
                />
              )}

            {state === 'DETAILS' &&
              videoUrl && (
                <VideoMetadata
                  videoPreview={videoUrl}
                  onPublish={handlePublish}
                  onBack={
                    handleBackToPreview
                  }
                  isPublishing={
                    isPublishing
                  }
                />
              )}

          </motion.div>

        )}

      </AnimatePresence>

    </main>
  );
}

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Film, Music, Check, Loader2, Sparkles, X, Clapperboard } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useFirestore } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const SAMPLE_VERTICAL_VIDEOS = [
  { label: 'Cinématique Campus 1', url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
  { label: 'Vlog Étudiant 2', url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
  { label: 'Danse & Rythme 3', url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
];

export default function StudioPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAudio, setSelectedAudio] = useState('Original Audio — ZAP Studio');
  const [publishing, setPublishing] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [selectedTemplateUrl, setSelectedTemplateUrl] = useState(SAMPLE_VERTICAL_VIDEOS[0].url);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoPreviewUrl(url);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ variant: 'destructive', title: 'Titre requis', description: 'Donnez un nom à votre vidéo.' });
      return;
    }

    if (!user) {
      toast({ variant: 'destructive', title: 'Erreur', description: 'Vous devez être connecté.' });
      return;
    }

    setPublishing(true);

    try {
      // Pour éviter les quotas de stockage de gros fichiers binaires sur Firestore gratuit,
      // on enregistre l'URL d'aperçu locale ou un template vidéo haute qualité si c'est une simulation sur un autre appareil
      const finalVideoUrl = videoPreviewUrl || selectedTemplateUrl;

      await addDoc(collection(firestore!, 'videos'), {
        creatorId: user.uid,
        creator: user.username || 'createur_zap',
        fullName: user.name || 'Élève ZAP',
        institution: user.company || 'Mon Établissement',
        title: title.trim(),
        description: description.trim(),
        audioName: selectedAudio,
        videoUrl: finalVideoUrl,
        poster: 'https://picsum.photos/seed/zapupload/600/1000',
        likes: 0,
        comments: 0,
        bookmarks: 0,
        shares: 0,
        createdAt: serverTimestamp(),
      });

      toast({ title: 'Vidéo publiée ! 🔥', description: 'Votre création est en ligne sur le flux de l\'école.' });
      router.push('/zap');
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Erreur de publication', description: 'Impossible de partager la vidéo.' });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="p-4 space-y-6 max-w-md mx-auto text-neutral-900 pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] pt-6 bg-[#F9F9FC] min-h-screen">
      <div className="p-5 bg-gradient-to-tr from-neutral-950 via-neutral-900 to-red-950 text-white rounded-[2rem] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Clapperboard className="w-24 h-24" />
        </div>
        <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
          <Film className="w-5 h-5 text-primary" /> ZAP Studio
        </h2>
        <p className="text-xs text-neutral-300 mt-1 font-medium">Enregistrez ou téléversez vos vidéos scolaires et créatives.</p>
      </div>

      <form onSubmit={handlePublish} className="space-y-4">
        <Card className="border-neutral-200 bg-white rounded-[2rem] shadow-sm overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-xs uppercase tracking-widest text-primary font-black flex items-center gap-1.5">
              <Upload className="w-4 h-4" /> Importer ma vidéo 9:16
            </CardTitle>
            <CardDescription className="text-[11px] font-medium text-neutral-400 normal-case tracking-normal">
              Choisissez un fichier vidéo ou utilisez l'un de nos modèles de caméra ci-dessous.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Zone de téléversement ou prévisualisation vidéo */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-[9/14] rounded-2xl bg-neutral-950 flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-neutral-200 hover:border-primary transition-all relative overflow-hidden group group-active:scale-[0.99]"
            >
              {videoPreviewUrl ? (
                <video src={videoPreviewUrl} className="w-full h-full object-cover" muted loop autoPlay playsInline />
              ) : (
                <div className="p-6 text-center space-y-2 pointer-events-none">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto text-white group-hover:text-primary transition-colors">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-white font-bold uppercase tracking-wider">Sélectionner un fichier vidéo</p>
                  <p className="text-[10px] text-neutral-400 font-medium">Format vertical 9:16 de préférence</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="video/*" 
                className="hidden" 
              />
            </div>

            {!videoFile && (
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-neutral-400 tracking-wider">Ou choisir une démo de rendu vidéo :</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SAMPLE_VERTICAL_VIDEOS.map((sample) => (
                    <button
                      key={sample.url}
                      type="button"
                      onClick={() => setSelectedTemplateUrl(sample.url)}
                      className={`p-2 border text-[11px] font-bold rounded-xl transition-all truncate ${selectedTemplateUrl === sample.url ? 'bg-primary text-white border-primary' : 'bg-neutral-50 text-neutral-600 border-neutral-200'}`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Métadonnées de la vidéo */}
            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Titre de la vidéo</label>
                <Input 
                  placeholder="Ex: Mon court-métrage de Science" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 bg-neutral-50/50 rounded-xl"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Légende & Hashtags</label>
                <Input 
                  placeholder="Ex: Expérience en classe de 2nde #vfx #zap" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-11 bg-neutral-50/50 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Piste Sonore / Musique</label>
                <div className="relative">
                  <Music className="absolute left-3 top-3.5 w-4 h-4 text-neutral-400" />
                  <Input 
                    placeholder="Original Audio — Mon Pseudo" 
                    value={selectedAudio}
                    onChange={(e) => setSelectedAudio(e.target.value)}
                    className="h-11 bg-neutral-50/50 rounded-xl pl-9"
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit"
              disabled={publishing}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-black h-12 text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all mt-4"
            >
              {publishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" /> Publication en cours...
                </>
              ) : (
                'Partager sur ZAP!'
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

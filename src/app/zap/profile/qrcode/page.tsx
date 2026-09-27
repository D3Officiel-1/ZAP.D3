'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Copy, 
  Check, 
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { toPng } from 'html-to-image';
import { useUser } from '@/firebase/auth/use-user';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function MyQRCodePage(props: { params: Promise<any>; searchParams: Promise<any> }) {
  const _params = React.use(props.params);
  const _searchParams = React.use(props.searchParams);
  
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const qrCardRef = useRef<HTMLDivElement>(null);
  
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const profileUrl = `https://zap.ci/@${user?.username || 'user'}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    toast({ title: "Lien copié !", description: "Votre pass peut maintenant être partagé." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadImage = async () => {
    if (!qrCardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(qrCardRef.current, { cacheBust: true, backgroundColor: '#F9F9FC' });
      const link = document.createElement('a');
      link.download = `zap-pass-${user?.username || 'user'}.png`;
      link.href = dataUrl;
      link.click();
      toast({ title: "Image enregistrée", description: "Votre pass est dans votre galerie." });
    } catch (err) {
      toast({ variant: 'destructive', title: "Erreur", description: "Impossible de générer l'image." });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F9F9FC] text-neutral-900 flex flex-col relative overflow-hidden">
      <header className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-neutral-100 px-4 h-[calc(env(safe-area-inset-top,0px)+4rem)] pt-[env(safe-area-inset-top,0px)] flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="p-2.5 bg-white rounded-2xl border border-neutral-200 active:scale-90 transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xs font-black uppercase tracking-[0.25em] italic">Mon Pass ZAP</h1>
        <button onClick={handleCopyLink} className="p-2.5 bg-white rounded-2xl border border-neutral-200 active:scale-90 transition-all shadow-sm">
          <Share2 className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 space-y-12 z-10 max-w-md mx-auto w-full pb-[calc(env(safe-area-inset-bottom,0px)+2rem)]">
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} ref={qrCardRef} className="w-full bg-white rounded-[3.5rem] p-10 shadow-[0_40px_80px_rgba(0,0,0,0.1)] border border-neutral-100 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="space-y-4 mb-10 relative z-10">
            <div className="mx-auto w-24 h-24 rounded-[2.5rem] bg-gradient-to-tr from-primary to-violet-600 p-1 shadow-xl">
              <img src={`https://picsum.photos/seed/${user?.username || 'avatar'}/200/200`} className="w-full h-full rounded-[2.25rem] border-4 border-white object-cover" alt="Profile" />
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tighter">{user?.name || 'Créateur ZAP'}</h3>
              <p className="text-xs text-primary font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 mt-1">
                <Sparkles className="w-3.5 h-3.5 fill-current" /> @{user?.username || 'pseudo'}
              </p>
            </div>
          </div>

          <div className="p-8 bg-neutral-50 rounded-[3rem] border-4 border-white shadow-inner flex items-center justify-center">
            <div className="bg-white p-4 rounded-[2rem] shadow-sm">
              <QRCode value={profileUrl} size={200} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor="#000000" level="H" />
            </div>
          </div>
          
          <p className="mt-10 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 leading-relaxed max-w-[200px]">Scannez pour rejoindre mon studio</p>
        </motion.div>

        <div className="w-full space-y-4">
          <Button onClick={handleDownloadImage} disabled={isExporting} className="w-full h-16 rounded-[2rem] bg-neutral-950 text-white font-black text-xs uppercase tracking-[0.25em] shadow-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all">
            {isExporting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Enregistrer le Pass
          </Button>
          <Button variant="outline" onClick={handleCopyLink} className="w-full h-16 rounded-[2rem] border-2 border-neutral-200 bg-white text-neutral-900 font-black text-xs uppercase tracking-[0.25em] flex items-center justify-center gap-3 active:bg-neutral-50 transition-all">
            {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
            Copier le lien
          </Button>
        </div>
      </main>

      <AnimatePresence>
        {isExporting && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-white/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center space-y-6">
            <div className="relative">
               <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
               <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary animate-pulse" />
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-neutral-950">Génération du pass...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

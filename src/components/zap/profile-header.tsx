'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Eye, UserPlus, Menu, Check, Bookmark, EyeOff, UserX, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface ProfileHeaderProps {
  name: string;
  onEditClick: () => void;
  onViewProfileClick: () => void;
}

export function ProfileHeader({ name, onEditClick, onViewProfileClick }: ProfileHeaderProps) {
  const [showNavTitle, setShowNavTitle] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setShowNavTitle(true);
      } else {
        setShowNavTitle(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({
      title: !isFavorited ? 'Ajouté aux favoris' : 'Retiré des favoris',
      description: !isFavorited ? 'Ce créateur apparaîtra en haut de vos listes.' : 'Ce créateur a été retiré de vos favoris.'
    });
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 h-[calc(env(safe-area-inset-top,0px)+3.5rem)] pt-[env(safe-area-inset-top,0px)] max-w-4xl mx-auto w-full bg-white/80 backdrop-blur-md border-none shadow-none">
      <div className="flex items-center">
        <Button
          onClick={onEditClick}
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-2xl text-neutral-600 active:scale-90 p-0 hover:bg-neutral-50 transition-all border border-neutral-100 shadow-sm"
          title="Modifier le profil"
        >
          <Edit2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="absolute left-1/2 top-[calc(env(safe-area-inset-top,0px)+1.75rem)] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center h-full pointer-events-none">
        <AnimatePresence>
          {showNavTitle && (
            <motion.h1
              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="font-black text-sm tracking-tight text-neutral-950 flex items-center gap-1.5 pointer-events-auto whitespace-nowrap"
            >
              {name || 'Mon Profil'}
              <span className="w-3.5 h-3.5 bg-primary rounded-full flex items-center justify-center text-white shrink-0 shadow-sm">
                <Check className="w-2 h-2 stroke-[4]" />
              </span>
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        <button 
          onClick={onViewProfileClick} 
          className="h-10 w-10 flex items-center justify-center text-neutral-800 bg-neutral-50 rounded-2xl border border-neutral-100 transition active:scale-90 shadow-sm"
        >
          <Eye className="w-4.5 h-4.5" />
        </button>
        <button 
          onClick={() => router.push('/zap/friends/find')} 
          className="h-10 w-10 flex items-center justify-center text-neutral-800 bg-neutral-50 rounded-2xl border border-neutral-100 transition active:scale-90 shadow-sm"
        >
          <UserPlus className="w-4.5 h-4.5" />
        </button>
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)} 
          className="h-10 w-10 flex items-center justify-center text-neutral-800 bg-neutral-50 rounded-2xl border border-neutral-100 transition active:scale-90 shadow-sm relative"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        <AnimatePresence>
          {isMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)} />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                className="absolute right-4 top-[calc(env(safe-area-inset-top,0px)+3.8rem)] bg-white/95 backdrop-blur-xl border border-neutral-200 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-2.5 z-50 min-w-[220px]"
              >
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 px-3 py-2 opacity-50">Options</p>
                <button onClick={toggleFavorite} className="w-full text-left px-3 py-3 text-[13px] font-bold hover:bg-neutral-50 rounded-2xl flex items-center gap-2.5 transition-colors">
                  <Bookmark className={cn("w-4 h-4", isFavorited ? "fill-yellow-400 text-yellow-400" : "text-neutral-400")} />
                  {isFavorited ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </button>
                <button onClick={() => setIsMenuOpen(false)} className="w-full text-left px-3 py-3 text-[13px] font-bold hover:bg-neutral-50 rounded-2xl flex items-center gap-2.5 transition-colors text-neutral-700">
                  <EyeOff className="w-4 h-4 text-neutral-400" /> Masquer le contenu
                </button>
                <div className="h-px bg-neutral-100 my-2 mx-2" />
                <button onClick={() => setIsMenuOpen(false)} className="w-full text-left px-3 py-3 text-[13px] font-bold hover:bg-rose-50 rounded-2xl flex items-center gap-2.5 transition-colors text-rose-600">
                  <UserX className="w-4 h-4 text-rose-400" /> Bloquer
                </button>
                <button onClick={() => setIsMenuOpen(false)} className="w-full text-left px-3 py-3 text-[13px] font-bold hover:bg-rose-50 rounded-2xl flex items-center gap-2.5 transition-colors text-rose-600">
                  <ShieldAlert className="w-4 h-4 text-rose-400" /> Signaler
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

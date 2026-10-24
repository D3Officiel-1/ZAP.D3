'use client';

import React, { useEffect, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useMathHistory } from '@/lib/math-store';
import { format } from 'date-fns';

export function Header() {
  const [currentTime, setCurrentTime] = useState<string | null>(null);
  const { history, clearHistory } = useMathHistory();

  useEffect(() => {
    // Initial calculation on mount
    setCurrentTime(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 glass-surface flex items-center justify-between px-5 safe-area-top border-b border-neutral-100/10">
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-2xl bg-neutral-100/50 hover:bg-neutral-100 border-none h-10 w-10 transition-transform active:scale-90">
              <History className="h-5 w-5 text-neutral-600" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[85vw] sm:max-w-md p-0 rounded-r-[32px] border-none bg-neutral-50 shadow-2xl overflow-hidden">
            <div className="h-full flex flex-col p-6 space-y-6">
              <SheetHeader className="text-left">
                <SheetTitle className="text-xl font-[1000] tracking-tighter flex items-center justify-between">
                  ARCHIVES.
                  <Button variant="ghost" size="icon" onClick={() => clearHistory()} className="h-8 w-8 text-orange-500 hover:text-orange-600 active:rotate-180 transition-transform duration-500">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </SheetTitle>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Dernières opérations</p>
              </SheetHeader>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 hide-scrollbar">
                {history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-neutral-300">
                    <History className="h-10 w-10 mb-2 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Aucun historique</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm space-y-1 group hover:border-orange-200 transition-colors">
                      <div className="flex justify-between items-start gap-4">
                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-tight truncate flex-1 group-hover:text-neutral-600 transition-colors">{item.expression}</p>
                        <span className="text-[8px] font-black text-neutral-300 uppercase">{format(item.timestamp, 'HH:mm')}</span>
                      </div>
                      <p className="text-lg font-[1000] tracking-tighter text-orange-600 tabular-nums">= {item.result}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="h-9 px-4 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center border border-white/40 shadow-sm select-none">
        <span className="text-[11px] font-[1000] tabular-nums tracking-tighter text-neutral-800">
          {currentTime || '--:--'}
        </span>
      </div>
    </header>
  );
}

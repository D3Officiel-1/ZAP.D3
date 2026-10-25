'use client';

import React, { useEffect, useState } from 'react';
import { History, Clock3, Calculator, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useMathHistory } from '@/lib/math-store';
import { cn } from '@/lib/utils';
import { LiquidGlass } from '@/components/ui/liquid-glass';

export function Header() {
  const [currentTime, setCurrentTime] = useState('--:--');
  const [confirmClear, setConfirmClear] = useState(false);
  const { history, clearHistory } = useMathHistory();

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Intl.DateTimeFormat('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date()),
      );
    };

    updateTime();

    const timer = window.setInterval(updateTime, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  const handleClearHistory = () => {
    clearHistory();
    setConfirmClear(false);
  };

  return (
    <LiquidGlass
      radius={0}
      bevelDepth={0}
      scale={20}
      tint={0.05}
      className="fixed inset-x-0 top-0 z-50 border-b border-border/50"
      contentClassName="flex h-16 items-center justify-between px-4 sm:px-5 pt-[env(safe-area-inset-top)]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ouvrir l’historique des calculs"
              className={cn(
                'h-10 w-10 rounded-2xl border border-border/50',
                'bg-background/60 text-muted-foreground',
                'transition-colors hover:bg-orange-500/10 hover:text-orange-500',
                'active:scale-95',
              )}
            >
              <History className="h-5 w-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className={cn(
              'flex w-[88vw] flex-col gap-0 overflow-hidden rounded-r-[2rem]',
              'border-r border-border/50 bg-background/95 p-0 backdrop-blur-2xl',
              'sm:max-w-md',
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
              <SheetHeader className="mb-6 text-left">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                      <Calculator className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div>
                      <SheetTitle className="text-xl font-bold tracking-tight">
                        Historique
                      </SheetTitle>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {history.length}{' '}
                        {history.length > 1 ? 'opérations' : 'opération'}
                      </p>
                    </div>
                  </div>

                  {history.length > 0 && !confirmClear && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Effacer l’historique"
                      onClick={() => setConfirmClear(true)}
                      className="h-9 w-9 rounded-xl text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>

                {confirmClear && (
                  <div
                    className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-3"
                    role="alert"
                  >
                    <p className="text-sm font-medium text-foreground">
                      Effacer tout l’historique ?
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Cette action supprimera toutes les opérations enregistrées.
                    </p>

                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={handleClearHistory}
                        className="rounded-xl"
                      >
                        Effacer
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-xl"
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  Tes dernières opérations de calcul
                </p>
              </SheetHeader>

              <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
                {history.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-muted/70">
                      <History
                        className="h-7 w-7 text-muted-foreground/50"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-semibold text-foreground">
                      Aucun historique
                    </p>
                    <p className="mt-1 max-w-52 text-sm text-muted-foreground">
                      Tes calculs enregistrés apparaîtront ici.
                    </p>
                  </div>
                ) : (
                  history.map((item) => (
                    <article
                      key={item.id}
                      className={cn(
                        'group space-y-2 rounded-2xl border border-border/60',
                        'bg-card/80 p-4 transition-colors',
                        'hover:border-orange-500/30',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p
                          className="min-w-0 flex-1 break-words text-sm font-medium text-muted-foreground"
                          title={item.expression}
                        >
                          {item.expression}
                        </p>

                        <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock3 className="h-3 w-3" aria-hidden="true" />
                          {format(new Date(item.timestamp), 'HH:mm', {
                            locale: fr,
                          })}
                        </span>
                      </div>

                      <p className="break-all text-xl font-bold tracking-tight text-orange-500 tabular-nums">
                        <span className="mr-1 text-muted-foreground">=</span>
                        {item.result}
                      </p>
                    </article>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <div className="border-t border-border/50 pt-3">
                  <p className="text-center text-xs text-muted-foreground">
                    Historique des calculs récents
                  </p>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-foreground">
            D3 MATH LAB
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            Calculatrice intelligente
          </p>
        </div>
      </div>

      <div
        className={cn(
          'flex h-9 shrink-0 items-center gap-2 rounded-full',
          'border border-border/50 bg-background/40 px-3',
          'shadow-sm',
        )}
        aria-label={`Heure actuelle : ${currentTime}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true" />
        <time className="text-xs font-semibold tabular-nums tracking-tight text-foreground">
          {currentTime}
        </time>
      </div>
    </LiquidGlass>
  );
}
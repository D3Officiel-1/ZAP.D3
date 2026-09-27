'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X, RefreshCcw, ImageIcon, Timer as TimerIcon, Layers, ChevronDown, Zap, ZapOff, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Slider } from '@/components/ui/slider';

interface StudioCameraProps {
  onVideoCaptured: (blob: Blob) => void;
  onGalleryClick: () => void;
  onCancel: () => void;
}

export function StudioCamera({ onVideoCaptured, onGalleryClick, onCancel }: StudioCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cameraRequestRef = useRef(0);

  // States
  const [isRecording, setIsRecording] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [flash, setFlash] = useState(false);
  
  // Zoom Hardware States
  const [zoom, setZoom] = useState(1);
  const [zoomCaps, setZoomCaps] = useState<{ min: number; max: number; step: number } | null>(null);
  const prevTouchDistRef = useRef<number | null>(null);

  const MAX_DURATION = 60;

  const getSupportedMimeType = useCallback(() => {
    const types = [
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    return types.find(type => MediaRecorder.isTypeSupported(type)) || '';
  }, []);

  const startCamera = async () => {
    const requestId = ++cameraRequestRef.current;

    try {
      if (!navigator.mediaDevices?.getUserMedia) return;

      // Nettoyage flux précédent pour libérer le matériel
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      
      setFlash(false);
      setZoom(1);

      const constraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1080 },
          height: { ideal: 1920 },
          aspectRatio: { ideal: 9 / 16 },
        },
        audio: true,
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);

      if (requestId !== cameraRequestRef.current) {
        newStream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = newStream;

      // Détection des capacités de zoom
      const videoTrack = newStream.getVideoTracks()[0];
      const caps = videoTrack.getCapabilities() as any;
      
      if (caps && caps.zoom) {
        setZoomCaps({
          min: caps.zoom.min || 1,
          max: caps.zoom.max || 1,
          step: caps.zoom.step || 0.1
        });
      } else {
        setZoomCaps(null);
      }

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        try {
          await videoRef.current.play();
        } catch (e) {}
      }
    } catch (error) {
      if (requestId === cameraRequestRef.current) {
        console.error("Camera access error:", error);
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      streamRef.current = null;
    };
  }, [facingMode]);

  const applyHardwareZoom = useCallback(async (value: number) => {
    if (!streamRef.current || !zoomCaps) return;
    
    const clampedZoom = Math.max(zoomCaps.min, Math.min(zoomCaps.max, value));
    setZoom(clampedZoom);

    const track = streamRef.current.getVideoTracks()[0];
    try {
      await track.applyConstraints({
        advanced: [{ zoom: clampedZoom } as any]
      });
    } catch (e) {
      // Ignorer si l'API n'est pas supportée sur ce navigateur spécifique
    }
  }, [zoomCaps]);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2 || !zoomCaps) return;

    const dist = Math.hypot(
      e.touches[0].pageX - e.touches[1].pageX,
      e.touches[0].pageY - e.touches[1].pageY
    );

    if (prevTouchDistRef.current !== null) {
      const delta = (dist - prevTouchDistRef.current) / 100;
      const sensitivity = 2;
      applyHardwareZoom(zoom + delta * sensitivity);
    }
    prevTouchDistRef.current = dist;
  };

  const handleTouchEnd = () => {
    prevTouchDistRef.current = null;
  };

  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      if (!recordingStartRef.current) return;
      const elapsed = (Date.now() - recordingStartRef.current) / 1000;
      if (elapsed >= MAX_DURATION) {
        setRecordingDuration(MAX_DURATION);
        stopRecording();
        return;
      }
      setRecordingDuration(elapsed);
    }, 100);
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = () => {
    if (countdown !== null) return;
    const currentStream = streamRef.current;
    if (!currentStream || isRecording) return;

    const mimeType = getSupportedMimeType();
    chunksRef.current = [];
    setRecordingDuration(0);

    try {
      const recorder = new MediaRecorder(currentStream, { mimeType: mimeType || undefined });
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const chunks = chunksRef.current;
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: recorder.mimeType || mimeType });
          onVideoCaptured(blob);
        }
        setIsRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recordingStartRef.current = Date.now();
      recorder.start(250); 
      setIsRecording(true);
    } catch (error) {
      console.error("Recording error:", error);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === 'recording') {
      recorder.stop();
    }
    recordingStartRef.current = null;
    setIsRecording(false);
  };

  const startCountdown = () => {
    if (isRecording || countdown !== null) return;
    setCountdown(3);
    countdownTimerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          setTimeout(() => startRecording(), 10);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const toggleCamera = () => {
    if (isRecording) return;
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const toggleFlash = async () => {
    if (!streamRef.current || facingMode === 'user') return;
    const track = streamRef.current.getVideoTracks()[0];
    try {
      const newFlashState = !flash;
      await (track as any).applyConstraints({
        advanced: [{ torch: newFlashState }]
      });
      setFlash(newFlashState);
    } catch (error) {
      console.warn("Flash not supported on this device/browser");
    }
  };

  const progressPercent = (recordingDuration / MAX_DURATION) * 100;

  return (
    <div 
      className="fixed inset-0 bg-black z-50 overflow-hidden h-[100dvh] w-full touch-none flex items-center justify-center"
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Conteneur 9:16 Strict (façon TikTok) */}
      <div className="relative h-full aspect-[9/16] max-w-full overflow-hidden bg-black">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          disablePictureInPicture
          className={cn(
            "absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-300",
            facingMode === 'user' && "scale-x-[-1]"
          )} 
        />
        
        {/* Gradiant Overlay pour lisibilité des contrôles */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />
      </div>

      {/* Interface utilisateur */}
      <div className="absolute inset-0 z-10 h-full w-full flex flex-col pointer-events-none">
        {/* Barre de progression en haut */}
        <div className="absolute top-4 inset-x-4 h-1 bg-white/20 rounded-full z-50 overflow-hidden backdrop-blur-md">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(255,39,0,0.8)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        <header className="flex items-start justify-between p-6 pt-10 pointer-events-auto">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onCancel} 
            className="p-2.5 backdrop-blur-2xl rounded-full text-white border border-white/10 bg-black/40 shadow-xl active:bg-black/60 transition-colors"
          >
            <X className="w-6 h-6" />
          </motion.button>

          {/* Dock de contrôle latéral */}
          <div className="flex flex-col items-end gap-3">
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                "w-12 h-12 flex items-center justify-center backdrop-blur-3xl rounded-2xl text-white transition-all border border-white/10 shadow-2xl active:bg-white/10",
                isMenuOpen ? "bg-primary border-primary" : "bg-black/40"
              )}
            >
              <motion.div animate={{ rotate: isMenuOpen ? 180 : 0 }} transition={{ type: "spring", damping: 15 }}>
                <ChevronDown className="w-6 h-6" />
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.8 }}
                  className="flex flex-col gap-3"
                >
                  <ControlButton icon={<RefreshCcw className="w-5 h-5" />} label="Flip" onClick={toggleCamera} />
                  {facingMode === 'environment' && (
                    <ControlButton 
                      icon={flash ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />} 
                      label="Flash" 
                      onClick={toggleFlash} 
                      active={flash}
                    />
                  )}
                  <ControlButton icon={<TimerIcon className="w-5 h-5" />} label="Timer" onClick={startCountdown} />
                  <ControlButton icon={<Layers className="w-5 h-5" />} label="Filtres" onClick={() => {}} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Zoom Slider Vertical */}
        {zoomCaps && (
          <div className="absolute right-6 top-1/2 -translate-y-1/2 h-48 flex flex-col items-center gap-4 pointer-events-auto z-40 bg-black/30 backdrop-blur-xl p-3 rounded-full border border-white/10 shadow-2xl">
            <Maximize2 className="w-4 h-4 text-white/50" />
            <div className="flex-1 h-full py-2">
              <Slider
                orientation="vertical"
                min={zoomCaps.min}
                max={zoomCaps.max}
                step={zoomCaps.step}
                value={[zoom]}
                onValueChange={(vals) => applyHardwareZoom(vals[0])}
                className="h-full"
              />
            </div>
            <span className="text-[10px] font-black text-white font-mono bg-primary px-1.5 py-0.5 rounded-md shadow-sm">
              {zoom.toFixed(1)}x
            </span>
          </div>
        )}

        <div className="flex-1" />

        {/* Compte à rebours central */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 2 }} 
              className="absolute inset-0 z-[60] flex items-center justify-center bg-black/20 pointer-events-none"
            >
              <span className="text-9xl font-[1000] text-white italic drop-shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
                {countdown}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer avec bouton de capture */}
        <footer className="px-10 pb-[calc(env(safe-area-inset-bottom,20px)+2.5rem)] flex items-center justify-between pointer-events-auto shrink-0 relative z-20">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onGalleryClick} 
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-14 h-14 bg-white/10 backdrop-blur-3xl rounded-full flex items-center justify-center border border-white/20 shadow-2xl overflow-hidden active:bg-white/20 transition-colors">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] font-black uppercase text-white/50 tracking-widest group-active:text-white transition-colors">Galerie</span>
          </motion.button>

          {/* Bouton de capture dynamique */}
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => isRecording ? stopRecording() : startRecording()}
            disabled={countdown !== null}
            className="relative flex items-center justify-center"
          >
            <motion.div 
              animate={{ 
                scale: isRecording ? [1, 1.15, 1] : 1,
                opacity: isRecording ? [0.4, 0.7, 0.4] : 0.2
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-[-20px] rounded-full bg-primary blur-3xl"
            />
            
            <div className={cn(
              "w-20 h-20 rounded-full border-[5px] flex items-center justify-center transition-all duration-300",
              isRecording ? "border-primary/40 scale-110" : "border-white"
            )}>
              <div className={cn(
                "bg-primary transition-all duration-300 shadow-inner",
                isRecording ? "w-8 h-8 rounded-lg" : "w-16 h-16 rounded-full"
              )} />
            </div>

            {isRecording && (
              <div className="absolute -top-16 bg-primary text-white text-[12px] font-black px-4 py-1.5 rounded-full shadow-2xl border border-white/20">
                {Math.floor(recordingDuration)}s
              </div>
            )}
          </motion.button>

          <div className="w-14 h-14" /> {/* Spacer pour équilibre visuel */}
        </footer>
      </div>
    </div>
  );
}

function ControlButton({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <motion.button 
      whileTap={{ scale: 0.9 }}
      onClick={onClick} 
      className="flex flex-col items-center gap-1.5 w-12"
    >
      <div className={cn(
        "w-11 h-11 rounded-2xl flex items-center justify-center transition-all border shadow-xl active:scale-90",
        active 
          ? "bg-primary border-primary text-white" 
          : "bg-black/40 border-white/10 text-white/90"
      )}>
        {icon}
      </div>
      <span className="text-[9px] font-black text-white/40 uppercase tracking-tighter text-center">{label}</span>
    </motion.button>
  );
}

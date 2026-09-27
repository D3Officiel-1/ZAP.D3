'use client';

import React, { useRef, useState, useEffect } from 'react';
import { X, RefreshCcw, ImageIcon, Timer as TimerIcon, Layers, ChevronDown, Zap, ZapOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface StudioCameraProps {
  onVideoCaptured: (blob: Blob) => void;
  onGalleryClick: () => void;
  onCancel: () => void;
}

export function StudioCamera({ onVideoCaptured, onGalleryClick, onCancel }: StudioCameraProps) {
  // Refs techniques
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cameraRequestRef = useRef(0);

  // States UI
  const [isRecording, setIsRecording] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [flash, setFlash] = useState(false);

  const MAX_DURATION = 60;

  const getSupportedMimeType = () => {
    const types = [
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    return types.find(type => MediaRecorder.isTypeSupported(type)) || '';
  };

  const startCamera = async () => {
    const requestId = ++cameraRequestRef.current;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        console.error('Camera API unavailable');
        return;
      }

      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setFlash(false); // Reset flash on camera change

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1080 },
          height: { ideal: 1920 },
        },
        audio: true,
      });

      if (requestId !== cameraRequestRef.current) {
        newStream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = newStream;

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        try {
          await videoRef.current.play();
        } catch (e) {
          // Silent catch for autoplay restrictions
        }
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
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };
  }, [facingMode]);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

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
    if (!mimeType) {
      console.error('No supported format');
      return;
    }

    chunksRef.current = [];
    setRecordingDuration(0);

    try {
      const recorder = new MediaRecorder(currentStream, { mimeType });
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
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
      console.error('Unable to start recording:', error);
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
          setTimeout(() => startRecording(), 0);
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
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    
    try {
      const newFlashState = !flash;
      // Note: torch is not supported on all devices/browsers (like front cameras or desktop)
      await (track as any).applyConstraints({
        advanced: [{ torch: newFlashState }]
      });
      setFlash(newFlashState);
    } catch (error) {
      console.warn("Torch/Flash not supported on this device/camera.");
    }
  };

  const progressPercent = (recordingDuration / MAX_DURATION) * 100;

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden h-[100dvh] w-full">
      <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className={cn(
            "min-w-full min-h-full object-cover",
            facingMode === 'user' && "scale-x-[-1]"
          )} 
        />
      </div>

      <div className="relative z-10 h-full w-full flex flex-col pointer-events-none">
        <div className="absolute top-4 inset-x-4 h-1.5 bg-white/10 rounded-full z-50 overflow-hidden backdrop-blur-md border border-white/5 shadow-inner">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(255,39,0,0.9)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        <header className="flex items-start justify-between p-6 pt-10 pointer-events-auto">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onCancel} 
            className="p-2.5 backdrop-blur-xl rounded-full text-white active:bg-white/10 transition-all border border-white/10 bg-black/30 shadow-2xl"
          >
            <X className="w-6 h-6" />
          </motion.button>

          <div className="flex flex-col items-end gap-3">
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                "w-12 h-12 flex items-center justify-center backdrop-blur-2xl rounded-[1.2rem] text-white transition-all border border-white/10 shadow-xl",
                isMenuOpen ? "bg-primary border-primary shadow-primary/30" : "bg-black/30 active:bg-white/10"
              )}
            >
              <motion.div animate={{ rotate: isMenuOpen ? 180 : 0 }}>
                <ChevronDown className="w-6 h-6" />
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex flex-col gap-3"
                >
                  <ControlButton icon={<RefreshCcw className="w-5 h-5" />} label="Flip" onClick={toggleCamera} />
                  <ControlButton 
                    icon={flash ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />} 
                    label="Flash" 
                    onClick={toggleFlash} 
                    active={flash}
                  />
                  <ControlButton icon={<TimerIcon className="w-5 h-5" />} label="Timer" onClick={startCountdown} />
                  <ControlButton 
                    icon={<Layers className="w-5 h-5" />} 
                    label="Styles" 
                    onClick={() => console.log('Ouvrir les filtres visuels')} 
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="flex-1" />

        <AnimatePresence>
          {countdown !== null && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 2 }} 
              className="absolute inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm pointer-events-none"
            >
              <span className="text-9xl font-[1000] text-white drop-shadow-[0_0_50px_rgba(255,39,0,0.7)] italic tracking-tighter">{countdown}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="px-10 pb-[calc(env(safe-area-inset-bottom,20px)+2.5rem)] flex items-center justify-between pointer-events-auto shrink-0">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onGalleryClick} 
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-14 h-14 bg-white/10 backdrop-blur-3xl rounded-full flex items-center justify-center border-2 border-white/20 active:border-white/50 transition-all overflow-hidden shadow-2xl">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <span className="text-[9px] font-black uppercase text-white/60 tracking-[0.15em]">Galerie</span>
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => isRecording ? stopRecording() : startRecording()}
            className="relative flex items-center justify-center"
          >
            <motion.div 
              animate={{ 
                scale: isRecording ? [1, 1.12, 1] : 1,
                opacity: isRecording ? [0.6, 1, 0.6] : 0.4
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-[-18px] rounded-full bg-primary/40 blur-2xl"
            />
            
            <div className={cn(
              "w-20 h-20 rounded-full border-[5px] flex items-center justify-center transition-all duration-500 shadow-2xl",
              isRecording ? "border-primary/40 scale-110" : "border-white"
            )}>
              <div className={cn(
                "bg-primary transition-all duration-300 shadow-inner",
                isRecording ? "w-8 h-8 rounded-lg" : "w-16 h-16 rounded-full"
              )} />
            </div>

            {isRecording && (
              <div className="absolute -top-16 bg-primary text-white text-[11px] font-[1000] px-4 py-1.5 rounded-full shadow-[0_5px_15px_rgba(255,39,0,0.5)] italic tracking-widest">
                {Math.floor(recordingDuration)}S
              </div>
            )}
          </motion.button>

          <div className="w-14" />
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
        "w-11 h-11 rounded-[1.1rem] flex items-center justify-center transition-all shadow-xl border",
        active 
          ? "bg-primary border-primary text-white" 
          : "bg-black/30 border-white/10 text-white/90 active:bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.1em] text-center">{label}</span>
    </motion.button>
  );
}

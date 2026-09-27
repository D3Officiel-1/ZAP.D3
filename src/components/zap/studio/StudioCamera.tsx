'use client';

import React, { useRef, useState, useEffect } from 'react';
import { X, Zap, ZapOff, RefreshCcw, Check, ImageIcon, Timer as TimerIcon, Music, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface StudioCameraProps {
  onVideoCaptured: (blob: Blob) => void;
  onGalleryClick: () => void;
  onCancel: () => void;
}

export function StudioCamera({ onVideoCaptured, onGalleryClick, onCancel }: StudioCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flash, setFlash] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const MAX_DURATION = 60;

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [facingMode]);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => {
          if (prev >= MAX_DURATION) {
            stopRecording();
            return prev;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startCamera = async () => {
    try {
      if (stream) stream.getTracks().forEach(track => track.stop());
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode, 
          width: { ideal: 1920 }, 
          height: { ideal: 1080 },
          aspectRatio: 9/16
        },
        audio: true
      });
      setStream(newStream);
      if (videoRef.current) videoRef.current.srcObject = newStream;
    } catch (err) {
      console.error("Camera access error:", err);
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  };

  const startRecording = () => {
    if (!stream) return;
    setRecordedChunks([]);
    setRecordingDuration(0);
    const options = { mimeType: 'video/webm;codecs=vp9,opus' };
    const recorder = new MediaRecorder(stream, options);
    recorder.ondataavailable = (e) => { if (e.data.size > 0) setRecordedChunks(prev => [...prev, e.data]); };
    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFinish = () => {
    if (recordedChunks.length > 0) {
      onVideoCaptured(new Blob(recordedChunks, { type: 'video/webm' }));
    }
  };

  const startCountdown = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === 1) {
          clearInterval(timer);
          setCountdown(null);
          startRecording();
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const progressPercent = (recordingDuration / MAX_DURATION) * 100;

  const menuItems = [
    { id: 'flip', icon: <RefreshCcw className="w-5 h-5" />, label: "Flip", onClick: () => setFacingMode(prev => prev === 'user' ? 'environment' : 'user') },
    { id: 'flash', icon: flash ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />, label: "Flash", onClick: () => setFlash(!flash), active: flash },
    { id: 'timer', icon: <TimerIcon className="w-5 h-5" />, label: "Timer", onClick: startCountdown },
    { id: 'styles', icon: <Layers className="w-5 h-5" />, label: "Styles" },
  ];

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden h-[100dvh] w-full">
      <div className="absolute inset-0 z-0 bg-black">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className={cn(
            "w-full h-full object-cover",
            facingMode === 'user' && "scale-x-[-1]"
          )} 
        />
      </div>

      <div className="relative z-10 h-full w-full flex flex-col pointer-events-none">
        
        <div className="absolute top-4 inset-x-4 h-1 bg-white/10 rounded-full z-50 overflow-hidden backdrop-blur-md border border-white/5">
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
            className="p-3 bg-black/40 backdrop-blur-2xl rounded-2xl text-white active:bg-white/10 transition-all border border-white/10 shadow-2xl"
          >
            <X className="w-6 h-6" />
          </motion.button>

          <div className="flex flex-col items-end gap-4">
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                "w-12 h-12 flex items-center justify-center backdrop-blur-2xl rounded-2xl text-white transition-all border border-white/10 shadow-xl",
                isMenuOpen ? "bg-primary border-primary rotate-180 shadow-primary/30" : "bg-black/40 active:bg-white/10"
              )}
            >
              <ChevronDown className="w-6 h-6" />
            </motion.button>

            <AnimatePresence>
              {isMenuOpen && (
                <div className="flex flex-col gap-4">
                  {menuItems.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20, scale: 0.8 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.8 }}
                      transition={{ delay: i * 0.05, type: "spring", stiffness: 400, damping: 25 }}
                    >
                       <ControlButton {...item} />
                    </motion.div>
                  ))}
                </div>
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
              <span className="text-9xl font-[1000] text-white drop-shadow-[0_0_50px_rgba(255,39,0,0.6)] italic tracking-tighter">{countdown}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="px-8 pb-[calc(env(safe-area-inset-bottom,20px)+2rem)] flex items-center justify-between pointer-events-auto shrink-0">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onGalleryClick} 
            className="flex flex-col items-center gap-1.5"
          >
            <div className="w-14 h-14 bg-white/10 backdrop-blur-3xl rounded-2xl flex items-center justify-center border border-white/20 active:border-white/40 transition-all overflow-hidden shadow-2xl">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <span className="text-[9px] font-black uppercase text-white/60 tracking-[0.1em]">Galerie</span>
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => isRecording ? stopRecording() : startRecording()}
            className="relative flex items-center justify-center"
          >
            <motion.div 
              animate={{ 
                scale: isRecording ? [1, 1.15, 1] : 1,
                opacity: isRecording ? [0.6, 0.9, 0.6] : 0.4
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-[-15px] rounded-full bg-primary/40 blur-xl"
            />
            
            <div className={cn(
              "w-22 h-22 rounded-full border-[6px] flex items-center justify-center transition-all duration-500 shadow-2xl",
              isRecording ? "border-primary/40 scale-110" : "border-white"
            )}>
              <div className={cn(
                "bg-primary transition-all duration-300 shadow-inner",
                isRecording ? "w-8 h-8 rounded-xl" : "w-16 h-16 rounded-full"
              )} />
            </div>

            {isRecording && (
              <div className="absolute -top-16 bg-primary text-white text-[11px] font-[1000] px-4 py-1.5 rounded-full shadow-[0_5px_15px_rgba(255,39,0,0.4)] italic">
                {Math.floor(recordingDuration)}S
              </div>
            )}
          </motion.button>

          <div className="w-14 flex justify-center">
            <AnimatePresence>
              {recordedChunks.length > 0 && !isRecording && (
                <motion.button 
                  whileTap={{ scale: 0.85 }}
                  initial={{ scale: 0, rotate: -30 }} 
                  animate={{ scale: 1, rotate: 0 }} 
                  exit={{ scale: 0, rotate: 30 }}
                  onClick={handleFinish}
                  className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_10px_25px_rgba(16,185,129,0.3)] transition-all border-b-4 border-emerald-700 active:translate-y-1 active:border-b-0"
                >
                  <Check className="w-8 h-8 text-white stroke-[4]" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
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
        "w-11 h-11 rounded-2xl flex items-center justify-center transition-all shadow-xl border",
        active 
          ? "bg-primary border-primary text-white" 
          : "bg-black/40 border-white/10 text-white/90 active:bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-[8px] font-black text-white/40 uppercase tracking-widest text-center">{label}</span>
    </motion.button>
  );
}

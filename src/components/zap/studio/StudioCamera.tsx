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

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden h-[100dvh] w-full">
      {/* Camera Feed Background */}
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

      {/* Interface Layer */}
      <div className="relative z-10 h-full w-full flex flex-col pointer-events-none">
        
        {/* Top Progress Bar */}
        <div className="absolute top-4 inset-x-4 h-1 bg-white/20 rounded-full z-50 overflow-hidden backdrop-blur-md">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        {/* Header with Cancel and Toggle Controls */}
        <header className="flex items-start justify-between p-6 pt-10 pointer-events-auto">
          <button 
            onClick={onCancel} 
            className="p-2.5 bg-black/30 backdrop-blur-xl rounded-full text-white active:scale-90 transition-all border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-end gap-3">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={cn(
                "p-2.5 backdrop-blur-xl rounded-full text-white active:scale-90 transition-all border border-white/10",
                isMenuOpen ? "bg-primary border-primary" : "bg-black/30"
              )}
            >
              {isMenuOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="bg-black/30 backdrop-blur-2xl rounded-3xl border border-white/10 p-2 flex flex-col gap-4 shadow-2xl"
                >
                  <ControlButton icon={<RefreshCcw className="w-5 h-5" />} label="Flip" onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')} />
                  <ControlButton icon={flash ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />} label="Flash" onClick={() => setFlash(!flash)} active={flash} />
                  <ControlButton icon={<TimerIcon className="w-5 h-5" />} label="Timer" onClick={startCountdown} />
                  <ControlButton icon={<Layers className="w-5 h-5" />} label="Styles" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="flex-1" />

        {/* Countdown Overlay */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 2 }} 
              className="absolute inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm pointer-events-none"
            >
              <span className="text-9xl font-black text-white drop-shadow-[0_0_40px_rgba(0,0,0,0.5)] italic">{countdown}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Controls */}
        <footer className="px-8 pb-[calc(env(safe-area-inset-bottom,20px)+2rem)] flex items-center justify-between pointer-events-auto shrink-0">
          <button 
            onClick={onGalleryClick} 
            className="flex flex-col items-center gap-1 group w-12"
          >
            <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 group-active:scale-90 transition-all overflow-hidden">
              <ImageIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-black uppercase text-white/60 tracking-wider">Galerie</span>
          </button>

          <button 
            onClick={() => isRecording ? stopRecording() : startRecording()}
            className="relative flex items-center justify-center"
          >
            <motion.div 
              animate={{ 
                scale: isRecording ? [1, 1.2, 1] : 1,
                opacity: isRecording ? [0.5, 0.8, 0.5] : 0.3
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-[-10px] rounded-full bg-primary/30 blur-md"
            />
            
            <div className={cn(
              "w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all duration-300",
              isRecording ? "border-primary/50" : "border-white"
            )}>
              <div className={cn(
                "bg-primary transition-all duration-300",
                isRecording ? "w-8 h-8 rounded-lg" : "w-16 h-16 rounded-full"
              )} />
            </div>

            {isRecording && (
              <div className="absolute -top-14 bg-primary text-white text-[11px] font-black px-3 py-1 rounded-full shadow-lg">
                {Math.floor(recordingDuration)}s
              </div>
            )}
          </button>

          <div className="w-12 flex justify-center">
            <AnimatePresence>
              {recordedChunks.length > 0 && !isRecording && (
                <motion.button 
                  initial={{ scale: 0, rotate: -20 }} 
                  animate={{ scale: 1, rotate: 0 }} 
                  exit={{ scale: 0 }}
                  onClick={handleFinish}
                  className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/20 active:scale-90 transition-all"
                >
                  <Check className="w-7 h-7 text-white stroke-[4]" />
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
    <button 
      onClick={onClick} 
      className="flex flex-col items-center gap-1 group w-12"
    >
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90",
        active ? "bg-primary text-white" : "text-white/90 hover:bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-[8px] font-black text-white/50 uppercase tracking-tighter text-center">{label}</span>
    </button>
  );
}

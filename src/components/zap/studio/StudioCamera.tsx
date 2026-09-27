'use client';

import React, { useRef, useState, useEffect } from 'react';
import { X, Zap, ZapOff, RefreshCcw, Check, ImageIcon, Timer as TimerIcon, Music, Layers, Wand2 } from 'lucide-react';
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
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 60 } },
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
    <div className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden h-[100dvh]">
      <div className="absolute top-4 inset-x-6 h-1 bg-white/10 rounded-full z-40">
        <motion.div 
          className="h-full bg-primary shadow-[0_0_10px_rgba(255,39,0,0.8)]"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
        />
      </div>

      <header className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between p-6 pt-10 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <button onClick={onCancel} className="p-3 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-2xl text-white pointer-events-auto active:scale-90 transition-transform">
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex flex-col items-center gap-6 absolute right-6 top-24 pointer-events-auto">
          <ControlButton icon={<RefreshCcw className="w-5 h-5" />} label="Flip" onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')} />
          <ControlButton icon={flash ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />} label="Flash" onClick={() => setFlash(!flash)} active={flash} />
          <ControlButton icon={<TimerIcon className="w-5 h-5" />} label="Timer" onClick={startCountdown} />
          <ControlButton icon={<Layers className="w-5 h-5" />} label="Styles" />
        </div>
      </header>

      <div className="absolute inset-0 z-10">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      </div>

      <AnimatePresence>
        {countdown !== null && (
          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.5 }} className="absolute inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <span className="text-8xl font-[1000] text-primary drop-shadow-[0_0_30px_rgba(255,39,0,0.8)] italic">{countdown}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="absolute bottom-0 left-0 right-0 z-40 p-10 flex items-center justify-between pb-[calc(env(safe-area-inset-bottom,20px)+2rem)]">
        <button onClick={onGalleryClick} className="flex flex-col items-center gap-2 group">
          <div className="w-14 h-14 bg-white/5 backdrop-blur-3xl rounded-2xl flex items-center justify-center border border-white/10 group-active:scale-90 transition-all">
            <ImageIcon className="w-6 h-6 text-white/80" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Galerie</span>
        </button>

        <button 
          onClick={() => isRecording ? stopRecording() : startRecording()}
          className="relative flex items-center justify-center"
        >
          <motion.div 
            animate={{ scale: isRecording ? [1, 1.1, 1] : 1 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={cn(
              "w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all",
              isRecording ? "border-primary/50" : "border-white"
            )}
          >
            <div className={cn(
              "bg-primary transition-all duration-300",
              isRecording ? "w-10 h-10 rounded-xl" : "w-18 h-18 rounded-full shadow-[0_0_25px_rgba(255,39,0,0.6)]"
            )} />
          </motion.div>
          {isRecording && (
            <div className="absolute -top-12 bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full animate-bounce">
              {Math.floor(recordingDuration)}s
            </div>
          )}
        </button>

        <div className="flex flex-col items-center gap-2">
          <AnimatePresence>
            {recordedChunks.length > 0 && !isRecording && (
              <motion.button 
                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                onClick={handleFinish}
                className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 active:scale-90 transition-transform"
              >
                <Check className="w-7 h-7 text-white stroke-[4]" />
              </motion.button>
            )}
          </AnimatePresence>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/40 min-h-[1rem]">
            {recordedChunks.length > 0 && !isRecording ? "Prêt" : ""}
          </span>
        </div>
      </footer>
    </div>
  );
}

function ControlButton({ icon, label, onClick, active }: { icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 group">
      <div className={cn(
        "w-11 h-11 backdrop-blur-3xl rounded-2xl flex items-center justify-center border transition-all active:scale-90",
        active ? "bg-primary border-primary text-white" : "bg-black/20 border-white/10 text-white/90 group-hover:bg-white/10"
      )}>
        {icon}
      </div>
      <span className="text-[9px] font-black text-white/60 uppercase tracking-tighter">{label}</span>
    </button>
  );
}

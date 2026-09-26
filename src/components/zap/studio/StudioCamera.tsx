'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, Zap, ZapOff, RefreshCcw, Timer, Check, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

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
  const [timer, setTimer] = useState(0);
  const [recordingDuration, setRecordingDuration] = useState(0);
  
  const MAX_DURATION = 60; // 60 seconds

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
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startCamera = async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true
      });
      setStream(newStream);
      if (videoRef.current) videoRef.current.srcObject = newStream;
    } catch (err) {
      console.error("Camera access error:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setRecordedChunks([]);
    setRecordingDuration(0);
    const options = { mimeType: 'video/webm;codecs=vp9,opus' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      options.mimeType = 'video/webm';
    }
    
    const recorder = new MediaRecorder(stream, options);
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) setRecordedChunks(prev => [...prev, e.data]);
    };
    recorder.onstop = () => {
      // Handled in a separate validation step or directly
    };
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
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      onVideoCaptured(blob);
    }
  };

  const progressPercent = (recordingDuration / MAX_DURATION) * 100;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col overflow-hidden h-[100dvh]">
      {/* ProgressBar Top */}
      <div className="absolute top-4 inset-x-4 h-1.5 bg-white/20 rounded-full z-20 overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <header className="relative z-20 flex items-center justify-between p-4 pt-8">
        <button onClick={onCancel} className="p-2 bg-black/20 backdrop-blur-md rounded-full text-white">
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex flex-col items-center gap-6 absolute right-4 top-20">
          <button onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')} className="flex flex-col items-center gap-1">
            <div className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center">
              <RefreshCcw className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-bold text-white uppercase shadow-sm">Retourner</span>
          </button>
          
          <button onClick={() => setFlash(!flash)} className="flex flex-col items-center gap-1">
            <div className={cn("w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center", flash && "bg-primary")}>
              {flash ? <Zap className="w-5 h-5 text-white" /> : <ZapOff className="w-5 h-5 text-white" />}
            </div>
            <span className="text-[10px] font-bold text-white uppercase shadow-sm">Flash</span>
          </button>
        </div>
      </header>

      <div className="flex-1 relative bg-neutral-900">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover"
        />
      </div>

      <footer className="relative z-20 p-8 flex items-center justify-around pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] bg-gradient-to-t from-black/80 to-transparent">
        <button 
          onClick={onGalleryClick}
          className="flex flex-col items-center gap-2"
        >
          <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <span className="text-[11px] font-bold text-white uppercase">Galerie</span>
        </button>

        <button 
          onClick={toggleRecording}
          className={cn(
            "w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all active:scale-90",
            isRecording ? "border-white/50" : "border-white"
          )}
        >
          <div className={cn(
            "bg-primary transition-all duration-300",
            isRecording ? "w-8 h-8 rounded-sm" : "w-16 h-16 rounded-full"
          )} />
        </button>

        <div className="flex flex-col items-center gap-2">
          {recordedChunks.length > 0 && !isRecording ? (
            <button 
              onClick={handleFinish}
              className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg animate-in zoom-in"
            >
              <Check className="w-6 h-6 text-white stroke-[4]" />
            </button>
          ) : (
            <div className="w-12 h-12 opacity-0" />
          )}
          <span className="text-[11px] font-bold text-white uppercase">
            {recordedChunks.length > 0 && !isRecording ? "Valider" : ""}
          </span>
        </div>
      </footer>
    </div>
  );
}

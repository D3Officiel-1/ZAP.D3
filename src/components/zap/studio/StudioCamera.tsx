'use client';

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  X,
  RefreshCcw,
  ImageIcon,
  Timer as TimerIcon,
  Layers,
  ChevronDown,
  Zap,
  ZapOff,
  Maximize2,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Slider } from '@/components/ui/slider';

interface StudioCameraProps {
  onVideoCaptured: (blob: Blob) => void;
  onGalleryClick: () => void;
  onCancel: () => void;
}

export function StudioCamera({
  onVideoCaptured,
  onGalleryClick,
  onCancel,
}: StudioCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const chunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number | null>(null);

  const countdownTimerRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const cameraRequestRef = useRef(0);
  const prevTouchDistRef = useRef<number | null>(null);

  const [isRecording, setIsRecording] =
    useState(false);

  const [facingMode, setFacingMode] =
    useState<'user' | 'environment'>('user');

  const [recordingDuration, setRecordingDuration] =
    useState(0);

  const [countdown, setCountdown] =
    useState<number | null>(null);

  const [isMenuOpen, setIsMenuOpen] =
    useState(false);

  const [flash, setFlash] =
    useState(false);

  const [zoom, setZoom] =
    useState(1);

  const [zoomCaps, setZoomCaps] =
    useState<{
      min: number;
      max: number;
      step: number;
    } | null>(null);

  const MAX_DURATION = 60;

  /*
   * Détermine le meilleur format MediaRecorder.
   */
  const getSupportedMimeType = useCallback(() => {
    if (
      typeof MediaRecorder === 'undefined'
    ) {
      return '';
    }

    const types = [
      'video/mp4;codecs=h264,aac',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];

    return (
      types.find((type) =>
        MediaRecorder.isTypeSupported(type)
      ) || ''
    );
  }, []);

  /*
   * Arrête complètement le flux actuel.
   */
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  /*
   * Démarre la caméra.
   */
  const startCamera = useCallback(async () => {
    const requestId =
      ++cameraRequestRef.current;

    try {
      if (
        !navigator.mediaDevices?.getUserMedia
      ) {
        console.error(
          'getUserMedia non disponible'
        );
        return;
      }

      stopCamera();

      setFlash(false);
      setZoom(1);
      setZoomCaps(null);

      /*
       * IMPORTANT :
       * On ne force plus 1080x1920 + 9:16.
       *
       * On demande une caméra portrait,
       * puis le CSS s'occupe du cadrage.
       */
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: {
            ideal: facingMode,
          },

          width: {
            ideal: 1080,
          },

          height: {
            ideal: 1920,
          },

          /*
           * Priorité au portrait sans imposer
           * brutalement un ratio matériel.
           */
          aspectRatio: {
            ideal: 9 / 16,
          },

          frameRate: {
            ideal: 30,
            max: 60,
          },
        },

        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      };

      const newStream =
        await navigator.mediaDevices.getUserMedia(
          constraints
        );

      /*
       * Une autre demande caméra a pu être
       * lancée entre-temps.
       */
      if (
        requestId !==
        cameraRequestRef.current
      ) {
        newStream
          .getTracks()
          .forEach((track) =>
            track.stop()
          );

        return;
      }

      streamRef.current = newStream;

      const videoTrack =
        newStream.getVideoTracks()[0];

      /*
       * Capacités matérielles.
       */
      if (videoTrack) {
        const capabilities =
          videoTrack.getCapabilities();

        const zoomCapability =
          capabilities.zoom;

        if (zoomCapability) {
          setZoomCaps({
            min:
              zoomCapability.min ?? 1,

            max:
              zoomCapability.max ?? 1,

            step:
              zoomCapability.step ?? 0.1,
          });
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject =
          newStream;

        try {
          await videoRef.current.play();
        } catch {
          /*
           * Certains navigateurs peuvent
           * attendre une interaction utilisateur.
           */
        }
      }
    } catch (error) {
      if (
        requestId ===
        cameraRequestRef.current
      ) {
        console.error(
          'Camera access error:',
          error
        );
      }
    }
  }, [
    facingMode,
    stopCamera,
  ]);

  /*
   * Initialisation caméra.
   */
  useEffect(() => {
    startCamera();

    return () => {
      ++cameraRequestRef.current;
      stopCamera();
    };
  }, [
    startCamera,
    stopCamera,
  ]);

  /*
   * Zoom matériel.
   */
  const applyHardwareZoom =
    useCallback(
      async (value: number) => {
        if (
          !streamRef.current ||
          !zoomCaps
        ) {
          return;
        }

        const clampedZoom = Math.max(
          zoomCaps.min,
          Math.min(
            zoomCaps.max,
            value
          )
        );

        setZoom(clampedZoom);

        const track =
          streamRef.current
            .getVideoTracks()[0];

        if (!track) return;

        try {
          await track.applyConstraints({
            advanced: [
              {
                zoom: clampedZoom,
              } as MediaTrackConstraintSet,
            ],
          });
        } catch (error) {
          console.warn(
            'Hardware zoom indisponible:',
            error
          );
        }
      },
      [zoomCaps]
    );

  /*
   * Pinch-to-zoom.
   */
  const handleTouchMove = (
    event: React.TouchEvent
  ) => {
    if (
      event.touches.length !== 2 ||
      !zoomCaps
    ) {
      return;
    }

    event.preventDefault();

    const first =
      event.touches[0];

    const second =
      event.touches[1];

    const distance = Math.hypot(
      first.clientX -
        second.clientX,

      first.clientY -
        second.clientY
    );

    if (
      prevTouchDistRef.current !== null
    ) {
      const delta =
        (distance -
          prevTouchDistRef.current) /
        100;

      const sensitivity = 2;

      applyHardwareZoom(
        zoom +
          delta * sensitivity
      );
    }

    prevTouchDistRef.current =
      distance;
  };

  const handleTouchEnd = () => {
    prevTouchDistRef.current = null;
  };

  /*
   * Durée d'enregistrement.
   */
  useEffect(() => {
    if (!isRecording) return;

    const interval =
      setInterval(() => {
        if (
          recordingStartRef.current ===
          null
        ) {
          return;
        }

        const elapsed =
          (Date.now() -
            recordingStartRef.current) /
          1000;

        if (
          elapsed >= MAX_DURATION
        ) {
          setRecordingDuration(
            MAX_DURATION
          );

          stopRecording();
          return;
        }

        setRecordingDuration(
          elapsed
        );
      }, 100);

    return () =>
      clearInterval(interval);
  }, [isRecording]);

  /*
   * Enregistrement.
   */
  const startRecording = useCallback(() => {
    if (
      countdown !== null ||
      isRecording
    ) {
      return;
    }

    const currentStream =
      streamRef.current;

    if (!currentStream) {
      return;
    }

    const mimeType =
      getSupportedMimeType();

    chunksRef.current = [];

    setRecordingDuration(0);

    try {
      const recorder =
        new MediaRecorder(
          currentStream,
          mimeType
            ? { mimeType }
            : undefined
        );

      recorder.ondataavailable = (
        event
      ) => {
        if (
          event.data &&
          event.data.size > 0
        ) {
          chunksRef.current.push(
            event.data
          );
        }
      };

      recorder.onerror = (event) => {
        console.error(
          'MediaRecorder error:',
          event
        );

        setIsRecording(false);
      };

      recorder.onstop = () => {
        const chunks =
          chunksRef.current;

        if (chunks.length > 0) {
          const blob = new Blob(
            chunks,
            {
              type:
                recorder.mimeType ||
                mimeType ||
                'video/webm',
            }
          );

          onVideoCaptured(blob);
        }

        chunksRef.current = [];
        mediaRecorderRef.current =
          null;

        setIsRecording(false);
      };

      mediaRecorderRef.current =
        recorder;

      recordingStartRef.current =
        Date.now();

      recorder.start(250);

      setIsRecording(true);
    } catch (error) {
      console.error(
        'Recording error:',
        error
      );

      setIsRecording(false);
    }
  }, [
    countdown,
    isRecording,
    getSupportedMimeType,
    onVideoCaptured,
  ]);

  /*
   * Arrêt.
   */
  const stopRecording = useCallback(() => {
    const recorder =
      mediaRecorderRef.current;

    if (
      recorder &&
      recorder.state === 'recording'
    ) {
      recorder.stop();
    }

    recordingStartRef.current =
      null;

    setIsRecording(false);
  }, []);

  /*
   * Compte à rebours.
   */
  const startCountdown = useCallback(() => {
    if (
      isRecording ||
      countdown !== null
    ) {
      return;
    }

    setCountdown(3);

    countdownTimerRef.current =
      setInterval(() => {
        setCountdown((previous) => {
          if (
            previous === null ||
            previous <= 1
          ) {
            if (
              countdownTimerRef.current
            ) {
              clearInterval(
                countdownTimerRef.current
              );

              countdownTimerRef.current =
                null;
            }

            window.setTimeout(
              startRecording,
              50
            );

            return null;
          }

          return previous - 1;
        });
      }, 1000);
  }, [
    isRecording,
    countdown,
    startRecording,
  ]);

  /*
   * Changement caméra.
   */
  const toggleCamera = () => {
    if (isRecording) return;

    setIsMenuOpen(false);

    setFacingMode(
      (previous) =>
        previous === 'user'
          ? 'environment'
          : 'user'
    );
  };

  /*
   * Flash.
   */
  const toggleFlash = async () => {
    if (
      !streamRef.current ||
      facingMode === 'user'
    ) {
      return;
    }

    const track =
      streamRef.current
        .getVideoTracks()[0];

    if (!track) return;

    try {
      const newFlashState =
        !flash;

      await track.applyConstraints({
        advanced: [
          {
            torch:
              newFlashState,
          } as MediaTrackConstraintSet,
        ],
      });

      setFlash(newFlashState);
    } catch (error) {
      console.warn(
        'Flash non disponible:',
        error
      );
    }
  };

  const progressPercent =
    (recordingDuration /
      MAX_DURATION) *
    100;

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        h-[100dvh]
        w-full
        overflow-hidden
        bg-black
        touch-none
      "
      onTouchMove={
        handleTouchMove
      }
      onTouchEnd={
        handleTouchEnd
      }
    >

      {/* =================================================
          CAMERA
          ================================================= */}

      <div
        className="
          absolute
          inset-0
          h-[100dvh]
          w-full
          overflow-hidden
          bg-black
        "
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          disablePictureInPicture
          className={cn(
            `
              absolute
              inset-0
              h-full
              w-full
              object-cover
              bg-black
              pointer-events-none
            `,
            facingMode === 'user' &&
              'scale-x-[-1]'
          )}
        />

        {/* Gradient */}
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            bg-gradient-to-b
            from-black/45
            via-transparent
            to-black/65
          "
        />
      </div>

      {/* =================================================
          UI
          ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          z-10
          flex
          h-[100dvh]
          w-full
          flex-col
        "
      >

        {/* Progression */}
        <div
          className="
            pointer-events-none
            absolute
            left-4
            right-4
            top-[calc(env(safe-area-inset-top)+0.75rem)]
            z-50
            h-1
            overflow-hidden
            rounded-full
            bg-white/20
            backdrop-blur-md
          "
        >
          <motion.div
            className="
              h-full
              bg-primary
              shadow-[0_0_15px_rgba(255,39,0,0.8)]
            "
            animate={{
              width: `${progressPercent}%`,
            }}
            transition={{
              duration: 0.1,
            }}
          />
        </div>

        {/* Header */}
        <header
          className="
            pointer-events-auto
            flex
            items-start
            justify-between
            px-5
            pb-4
            pt-[calc(env(safe-area-inset-top)+2.5rem)]
          "
        >
          <motion.button
            whileTap={{
              scale: 0.9,
            }}
            onClick={onCancel}
            className="
              rounded-full
              border
              border-white/10
              bg-black/40
              p-2.5
              text-white
              shadow-xl
              backdrop-blur-2xl
            "
          >
            <X className="h-6 w-6" />
          </motion.button>

          {/* Menu */}
          <div className="flex flex-col items-end gap-3">

            <motion.button
              whileTap={{
                scale: 0.9,
              }}
              onClick={() =>
                setIsMenuOpen(
                  (previous) =>
                    !previous
                )
              }
              className={cn(
                `
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  text-white
                  shadow-2xl
                  backdrop-blur-3xl
                `,
                isMenuOpen
                  ? 'border-primary bg-primary'
                  : 'border-white/10 bg-black/40'
              )}
            >
              <motion.div
                animate={{
                  rotate:
                    isMenuOpen
                      ? 180
                      : 0,
                }}
              >
                <ChevronDown className="h-6 w-6" />
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -20,
                    scale: 0.8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    y: -20,
                    scale: 0.8,
                  }}
                  className="flex flex-col gap-3"
                >
                  <ControlButton
                    icon={
                      <RefreshCcw className="h-5 w-5" />
                    }
                    label="Flip"
                    onClick={
                      toggleCamera
                    }
                  />

                  {facingMode ===
                    'environment' && (
                    <ControlButton
                      icon={
                        flash ? (
                          <Zap className="h-5 w-5 fill-current" />
                        ) : (
                          <ZapOff className="h-5 w-5" />
                        )
                      }
                      label="Flash"
                      onClick={
                        toggleFlash
                      }
                      active={flash}
                    />
                  )}

                  <ControlButton
                    icon={
                      <TimerIcon className="h-5 w-5" />
                    }
                    label="Timer"
                    onClick={
                      startCountdown
                    }
                  />

                  <ControlButton
                    icon={
                      <Layers className="h-5 w-5" />
                    }
                    label="Filtres"
                    onClick={() => {}}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Zoom */}
        {zoomCaps && (
          <div
            className="
              pointer-events-auto
              absolute
              right-5
              top-1/2
              z-40
              flex
              h-48
              -translate-y-1/2
              flex-col
              items-center
              gap-4
              rounded-full
              border
              border-white/10
              bg-black/30
              p-3
              shadow-2xl
              backdrop-blur-xl
            "
          >
            <Maximize2 className="h-4 w-4 text-white/50" />

            <div className="h-full flex-1 py-2">
              <Slider
                orientation="vertical"
                min={zoomCaps.min}
                max={zoomCaps.max}
                step={zoomCaps.step}
                value={[zoom]}
                onValueChange={(values) =>
                  applyHardwareZoom(
                    values[0]
                  )
                }
                className="h-full"
              />
            </div>

            <span
              className="
                rounded-md
                bg-primary
                px-1.5
                py-0.5
                font-mono
                text-[10px]
                font-black
                text-white
              "
            >
              {zoom.toFixed(1)}x
            </span>
          </div>
        )}

        <div className="flex-1" />

        {/* Countdown */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.5,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 2,
              }}
              className="
                pointer-events-none
                absolute
                inset-0
                z-[60]
                flex
                items-center
                justify-center
                bg-black/20
              "
            >
              <span
                className="
                  text-9xl
                  font-black
                  italic
                  text-white
                  drop-shadow-[0_10px_50px_rgba(0,0,0,0.5)]
                "
              >
                {countdown}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer
          className="
            pointer-events-auto
            relative
            z-20
            flex
            shrink-0
            items-center
            justify-between
            px-8
            pb-[calc(env(safe-area-inset-bottom)+2rem)]
          "
        >
          {/* Galerie */}
          <motion.button
            whileTap={{
              scale: 0.9,
            }}
            onClick={
              onGalleryClick
            }
            className="
              group
              flex
              flex-col
              items-center
              gap-2
            "
          >
            <div
              className="
                flex
                h-14
                w-14
                items-center
                justify-center
                overflow-hidden
                rounded-full
                border
                border-white/20
                bg-white/10
                shadow-2xl
                backdrop-blur-3xl
              "
            >
              <ImageIcon className="h-6 w-6 text-white" />
            </div>

            <span
              className="
                text-[10px]
                font-black
                uppercase
                tracking-widest
                text-white/50
              "
            >
              Galerie
            </span>
          </motion.button>

          {/* Capture */}
          <motion.button
            whileTap={{
              scale: 0.95,
            }}
            onClick={() =>
              isRecording
                ? stopRecording()
                : startRecording()
            }
            disabled={
              countdown !== null
            }
            className="
              relative
              flex
              items-center
              justify-center
            "
          >
            <motion.div
              animate={{
                scale: isRecording
                  ? [1, 1.15, 1]
                  : 1,

                opacity:
                  isRecording
                    ? [0.4, 0.7, 0.4]
                    : 0.2,
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
              className="
                absolute
                inset-[-20px]
                rounded-full
                bg-primary
                blur-3xl
              "
            />

            <div
              className={cn(
                `
                  flex
                  h-20
                  w-20
                  items-center
                  justify-center
                  rounded-full
                  border-[5px]
                  transition-all
                  duration-300
                `,
                isRecording
                  ? 'scale-110 border-primary/40'
                  : 'border-white'
              )}
            >
              <div
                className={cn(
                  `
                    bg-primary
                    shadow-inner
                    transition-all
                    duration-300
                  `,
                  isRecording
                    ? 'h-8 w-8 rounded-lg'
                    : 'h-16 w-16 rounded-full'
                )}
              />
            </div>

            {isRecording && (
              <div
                className="
                  absolute
                  -top-16
                  rounded-full
                  border
                  border-white/20
                  bg-primary
                  px-4
                  py-1.5
                  text-[12px]
                  font-black
                  text-white
                  shadow-2xl
                "
              >
                {Math.floor(
                  recordingDuration
                )}
                s
              </div>
            )}
          </motion.button>

          {/* Équilibre */}
          <div className="h-14 w-14" />
        </footer>
      </div>
    </div>
  );
}

function ControlButton({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <motion.button
      whileTap={{
        scale: 0.9,
      }}
      onClick={onClick}
      className="
        flex
        w-12
        flex-col
        items-center
        gap-1.5
      "
    >
      <div
        className={cn(
          `
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-2xl
            border
            shadow-xl
            transition-all
          `,
          active
            ? 'border-primary bg-primary text-white'
            : 'border-white/10 bg-black/40 text-white/90'
        )}
      >
        {icon}
      </div>

      <span
        className="
          text-center
          text-[9px]
          font-black
          uppercase
          tracking-tighter
          text-white/40
        "
      >
        {label}
      </span>
    </motion.button>
  );
}
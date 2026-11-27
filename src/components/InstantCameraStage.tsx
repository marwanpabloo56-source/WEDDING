import React, {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {ArrowDownLeft} from 'lucide-react';
import type {WeddingInstantConfig} from '../weddingConfig';

export type CapturePhase = 'idle' | 'shutter' | 'peek' | 'eject' | 'settle';

interface InstantCameraStageProps {
  config: WeddingInstantConfig;
  onCaptureComplete: () => void;
  onQuickDetails: () => void;
}

export const InstantCameraStage: React.FC<InstantCameraStageProps> = ({
  config,
  onCaptureComplete,
  onQuickDetails,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<CapturePhase>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handleCapture = () => {
    if (phase !== 'idle') return;

    if (shouldReduceMotion) {
      setPhase('shutter');
      schedule(() => setPhase('eject'), 120);
      schedule(() => onCaptureComplete(), 380);
      return;
    }

    // 1. Shutter button depresses & lens shutter closes/opens once (0ms -> 260ms)
    setPhase('shutter');

    // 2. First ~1cm of white Polaroid paper emerges from the slot (260ms -> 640ms)
    schedule(() => setPhase('peek'), 260);

    // 3. Paper glides out of the slot while photo develops from pale to natural color (640ms -> 1950ms)
    schedule(() => setPhase('eject'), 640);

    // 4. Camera recedes behind while photo settles at center with slight tilt (1950ms -> 2500ms)
    schedule(() => setPhase('settle'), 1950);

    // 5. Hand off smoothly to interactive Polaroid card (~2500ms)
    schedule(() => onCaptureComplete(), 2500);
  };

  const isCapturing = phase !== 'idle';
  const showShutterClosed = phase === 'shutter';
  const cameraReceding = phase === 'settle';

  // Paper vertical slide relative to the slot portal
  const getPaperY = () => {
    if (phase === 'idle' || phase === 'shutter') return '-106%';
    if (phase === 'peek') return '-88%'; // First ~1cm of white bottom edge emerges from slot
    if (phase === 'eject') return '-4%'; // Slides cleanly out of the slot while developing
    if (phase === 'settle') return '-58%'; // Settles centered in the viewport as camera recedes
    return '-106%';
  };

  // Photo developing filter (faded pale cream -> crisp natural colors)
  const isDeveloped = phase === 'eject' || phase === 'settle';

  return (
    <div className="w-full max-w-[400px] sm:max-w-[420px] mx-auto px-4 pb-12 flex flex-col items-center justify-center">
      {/* Quick access link to wedding details right on screen 1 */}
      <motion.div
        animate={{opacity: cameraReceding ? 0 : 1}}
        transition={{duration: 0.25}}
        className="w-full flex justify-start mb-4"
      >
        <button
          type="button"
          onClick={onQuickDetails}
          disabled={isCapturing}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#F3EAD4]/90 hover:text-[#FCF9F2] underline underline-offset-4 decoration-[#F3EAD4]/40 hover:decoration-[#FCF9F2] transition-colors cursor-pointer disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F2] rounded-md px-1"
        >
          <span>تفاصيل الفرح</span>
          <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </motion.div>

      {/* Camera + Ejection Portal Wrapper */}
      <div className="relative w-full flex flex-col items-center">
        {/* Matte Cream Instant Camera Body */}
        <motion.div
          initial={shouldReduceMotion ? {opacity: 0} : {opacity: 0, y: 16, scale: 0.98}}
          animate={
            cameraReceding
              ? {opacity: 0, scale: 0.88, y: -26}
              : {opacity: 1, scale: 1, y: 0}
          }
          transition={{
            duration: cameraReceding ? 0.52 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative z-20 w-full camera-matte rounded-[28px] border border-[#FFFDF7]/60 shadow-[0_28px_65px_rgba(0,0,0,0.55),inset_0_-6px_14px_rgba(75,14,26,0.12)] p-5 sm:p-6 select-none"
        >
          {/* Top Camera Row: Flash, Viewfinder (with real couple photo), and Engraved Names */}
          <div className="flex items-center justify-between gap-3 mb-5">
            {/* Optical Viewfinder showing couple photo */}
            <div className="flex items-center gap-2.5">
              <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-xl bg-[#1A1415] p-1 border-2 border-[#C7B89C] shadow-inner relative overflow-hidden">
                <img
                  src={config.couplePhotoPath}
                  alt={config.couplePhotoAlt}
                  className="w-full h-full object-cover object-top rounded-lg opacity-95"
                />
                {/* Subtle glass viewfinder glare */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/25 rounded-lg"
                  aria-hidden="true"
                />
                {/* Viewfinder crosshair */}
                <div
                  className="pointer-events-none absolute inset-2 border border-white/25 rounded"
                  aria-hidden="true"
                />
              </div>

              {/* Small engraved inscription on camera body */}
              <div className="flex flex-col">
                <span className="font-signature text-lg sm:text-xl text-[#4B0E1A]/90 leading-tight">
                  {config.coupleNames}
                </span>
                <span className="text-[11px] font-medium text-[#6B5748] mt-0.5">
                  لقطة فورية
                </span>
              </div>
            </div>

            {/* Built-in Flash Window */}
            <div className="w-16 h-10 sm:w-20 sm:h-11 rounded-lg bg-[#241D1F] p-1 border border-[#D4C6AA] shadow-inner relative overflow-hidden">
              <div className="w-full h-full rounded bg-gradient-to-b from-[#FAF5E8]/85 via-[#DDD0B8]/70 to-[#9A8B75]/80 grid grid-cols-4 gap-px opacity-85" />
              {/* Flash pulse on shutter */}
              <motion.div
                initial={{opacity: 0}}
                animate={{opacity: phase === 'shutter' ? [0, 1, 0] : 0}}
                transition={{duration: 0.24}}
                className="absolute inset-0 bg-white rounded pointer-events-none"
              />
            </div>
          </div>

          {/* Middle Camera Row: Center Lens + Prominent Red Shutter Button */}
          <div className="flex items-center justify-between gap-4 py-2">
            {/* Prominent Red Shutter Button + Prompt Sentence */}
            <div className="flex flex-col items-start gap-2.5 flex-1">
              <div className="flex items-center gap-3">
                <motion.button
                  type="button"
                  onClick={handleCapture}
                  disabled={isCapturing}
                  aria-label="خُد اللقطة… دي دعوة ليك"
                  animate={
                    phase === 'shutter'
                      ? {y: 4, scale: 0.96}
                      : {y: 0, scale: 1}
                  }
                  transition={{duration: 0.1}}
                  className="relative w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full bg-gradient-to-b from-[#DF3340] to-[#A61924] border-[3px] border-[#F9F2E3] shadow-[0_6px_0_#751018,0_12px_22px_rgba(75,14,26,0.38)] active:translate-y-[4px] active:shadow-[0_2px_0_#751018,0_6px_12px_rgba(75,14,26,0.3)] transition-all cursor-pointer disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B0E1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EAD4]"
                >
                  <span
                    className="absolute inset-2 rounded-full border border-white/25 pointer-events-none"
                    aria-hidden="true"
                  />
                </motion.button>
              </div>

              <p className="text-sm sm:text-[15px] font-semibold text-[#3B0B15] leading-snug">
                خُد اللقطة… دي دعوة ليك
              </p>
            </div>

            {/* Central Camera Lens with Animated Shutter */}
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#1C1718] p-2.5 shadow-[0_12px_24px_rgba(0,0,0,0.35),inset_0_2px_4px_rgba(255,255,255,0.18)] border-4 border-[#DFD3BA] shrink-0 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#110D0E] border-2 border-[#3C3133] relative overflow-hidden flex items-center justify-center">
                {/* Subtle lens glass rings */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#1B1618] via-[#2C2126] to-[#4B1F2A] border border-white/10 relative flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-[#0A0809] border border-white/15" />
                  <div
                    className="absolute top-2 right-3 w-3.5 h-2 rounded-full bg-white/30 rotate-[-30deg]"
                    aria-hidden="true"
                  />
                </div>

                {/* Mechanical Shutter Blades (blink closed and open once on capture) */}
                <motion.div
                  initial={{y: '-100%'}}
                  animate={{y: showShutterClosed ? '0%' : '-100%'}}
                  transition={{duration: 0.1, ease: 'easeInOut'}}
                  className="absolute inset-x-0 top-0 h-1/2 bg-[#0F0C0D] border-b border-[#3E3335] z-10"
                  aria-hidden="true"
                />
                <motion.div
                  initial={{y: '100%'}}
                  animate={{y: showShutterClosed ? '0%' : '100%'}}
                  transition={{duration: 0.1, ease: 'easeInOut'}}
                  className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0F0C0D] border-t border-[#3E3335] z-10"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Burgundy Accent Stripe */}
          <div className="mt-4 mb-3 h-1.5 w-full rounded-full bg-[#681322]" aria-hidden="true" />

          {/* Thin Ejection Slot at the Lower Lip of the Camera */}
          <div className="w-full px-2">
            <div
              className="w-full h-3 rounded-full bg-[#141011] border-b border-white/40 shadow-[inset_0_3px_6px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            />
          </div>
        </motion.div>

        {/* Exact Pixel-Aligned Absolute Clipping Portal for Emerging Polaroid Paper */}
        {/* Positioned precisely at the camera's ejection slot so camera never jumps */}
        <div
          className={`absolute top-[calc(100%-12px)] left-1/2 -translate-x-1/2 w-[84%] max-w-[310px] h-[440px] z-10 pointer-events-none ${
            phase === 'settle' ? 'overflow-visible' : 'overflow-hidden'
          }`}
        >
          <motion.div
            initial={{y: '-106%', rotate: 0}}
            animate={{
              y: getPaperY(),
              rotate: phase === 'settle' ? -1.5 : 0,
            }}
            transition={{
              y: {
                duration:
                  phase === 'peek'
                    ? 0.36
                    : phase === 'eject'
                    ? 1.25
                    : 0.38,
                ease: [0.22, 1, 0.36, 1],
              },
              rotate: {duration: 0.45, ease: 'easeOut'},
            }}
            className="w-full polaroid-paper rounded-sm p-3 pb-6 shadow-[0_18px_40px_rgba(0,0,0,0.45)] border border-[#E6DAC2]"
          >
            {/* Photo container developing gradually as paper exits */}
            <div className="w-full bg-[#EBE3D2] overflow-hidden relative">
              <motion.img
                src={config.couplePhotoPath}
                alt={config.couplePhotoAlt}
                initial={{
                  opacity: 0.12,
                  filter: 'brightness(1.5) saturate(0.08) contrast(0.7)',
                }}
                animate={
                  isDeveloped
                    ? {
                        opacity: 1,
                        filter: 'brightness(1) saturate(1) contrast(1)',
                      }
                    : {
                        opacity: 0.16,
                        filter: 'brightness(1.45) saturate(0.1) contrast(0.72)',
                      }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 1.5,
                  ease: 'easeOut',
                }}
                className="w-full h-auto block"
              />
            </div>

            {/* Wide white bottom edge with couple signature fading in as photo develops */}
            <motion.div
              initial={{opacity: 0.2}}
              animate={{opacity: isDeveloped ? 1 : 0.25}}
              transition={{duration: 1.1}}
              className="pt-4 pb-1 text-center"
            >
              <span className="font-signature text-2xl sm:text-3xl text-[#4B0E1A]">
                {config.coupleNames}
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

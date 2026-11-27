import React, {useState} from 'react';
import {motion, PanInfo, useReducedMotion} from 'motion/react';
import {Camera, Check, Download, MapPin, RotateCw} from 'lucide-react';
import type {WeddingInstantConfig} from '../weddingConfig';
import {exportWeddingStoryPng} from '../utils/storyExport';

interface PolaroidCardProps {
  config: WeddingInstantConfig;
  guestName: string;
  initialFlipped?: boolean;
  onRetakePhoto: () => void;
}

export const PolaroidCard: React.FC<PolaroidCardProps> = ({
  config,
  guestName,
  initialFlipped = false,
  onRetakePhoto,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(initialFlipped);
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [imageError, setImageError] = useState(false);

  const dayLabel = config.weddingDayLabel.trim();
  const dateDisplay = config.weddingDateDisplay.trim();
  const weddingTime = config.weddingTime.trim();
  const venueName = config.venueName.trim();
  const venueAddress = config.venueAddress.trim();
  const googleMapsUrl = config.googleMapsUrl.trim();

  const dateLine = [dayLabel, dateDisplay].filter(Boolean).join(' · ');
  const hasAnyDetails = Boolean(
    dateLine || weddingTime || venueName || venueAddress || googleMapsUrl
  );

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleCardDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.abs(info.offset.x) > 48) {
      handleFlip();
    }
  };

  const handleDownloadStory = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExported(false);

    try {
      const blob = await exportWeddingStoryPng({
        config,
        guestName: guestName || undefined,
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = guestName
        ? `دعوة-${config.coupleNames}-${guestName}.png`
        : `دعوة-${config.coupleNames}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setExported(true);
      window.setTimeout(() => setExported(false), 3200);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? {opacity: 0} : {opacity: 0, scale: 0.96}}
      animate={{opacity: 1, scale: 1}}
      transition={{duration: 0.45, ease: [0.22, 1, 0.36, 1]}}
      className="w-full max-w-[390px] sm:max-w-[420px] mx-auto px-4 py-4 flex flex-col items-center"
    >
      {/* 3D Flippable Polaroid Container */}
      <div className="w-full flip-perspective">
        <motion.div
          drag={shouldReduceMotion ? false : 'x'}
          dragConstraints={{left: 0, right: 0}}
          dragElastic={0.2}
          onDragEnd={handleCardDragEnd}
          animate={{
            rotateY: isFlipped ? 180 : 0,
            rotateZ: isFlipped || shouldReduceMotion ? 0 : -1.5,
          }}
          transition={{
            duration: shouldReduceMotion ? 0.2 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative w-full preserve-3d cursor-grab active:cursor-grabbing touch-pan-y"
        >
          {/* ================= FRONT FACE (وشّ الصورة) ================= */}
          <section
            aria-label="وش الصورة الفورية"
            aria-hidden={isFlipped}
            className={`w-full polaroid-paper rounded-sm p-3.5 sm:p-4 shadow-[0_26px_65px_rgba(0,0,0,0.52)] border border-[#E6DAC2] backface-hidden ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Full Uncropped Couple Photo — Preserves features, aspect ratio & both faces */}
            <div className="w-full bg-[#ECE3D1] overflow-hidden border border-[#4B0E1A]/10">
              {!imageError ? (
                <img
                  src={config.couplePhotoPath}
                  alt={config.couplePhotoAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-auto block select-none pointer-events-none"
                />
              ) : (
                <div className="w-full aspect-[3/4] bg-[#4B0E1A] flex flex-col items-center justify-center p-6 text-center">
                  <span className="font-signature text-4xl text-[#FCF9F2]">
                    {config.coupleNames}
                  </span>
                </div>
              )}
            </div>

            {/* Wide White Paper Margin below photo with handwritten signature */}
            <div className="relative pt-6 pb-8 px-2 flex flex-col items-center text-center">
              <h1 className="font-signature text-3xl sm:text-4xl text-[#4B0E1A] leading-tight">
                {config.coupleNames}
              </h1>

              {/* Folded Paper Corner Trigger ("طرف ورقة متنيّ" + "اقلب الصورة") */}
              <button
                type="button"
                onClick={handleFlip}
                className="group absolute bottom-0 left-0 flex flex-col items-start cursor-pointer min-h-[56px] min-w-[96px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B0E1A] rounded-tr-md"
                aria-label="اقلب الصورة لقراءة الدعوة والتفاصيل"
              >
                <span className="text-[11px] sm:text-xs font-semibold text-[#681322] pl-3 pb-1 group-hover:text-[#3B0B15] transition-colors">
                  اقلب الصورة
                </span>

                {/* Realistic dog-ear paper fold triangle */}
                <span
                  className="relative w-10 h-10 block overflow-hidden self-start"
                  aria-hidden="true"
                >
                  {/* Dark burgundy background peeking behind curled corner */}
                  <span
                    className="absolute inset-0 bg-[#4B0E1A]"
                    style={{clipPath: 'polygon(0 0, 0 100%, 100% 100%)'}}
                  />
                  {/* Folded cream paper flap */}
                  <span
                    className="absolute inset-0 bg-gradient-to-tr from-[#DED2B8] via-[#EFE6D2] to-[#FAF4E8] shadow-[-2px_-2px_6px_rgba(0,0,0,0.2)] transition-transform duration-200 group-hover:scale-110 origin-top-right"
                    style={{clipPath: 'polygon(0 0, 100% 0, 100% 100%)'}}
                  />
                </span>
              </button>
            </div>
          </section>

          {/* ================= BACK FACE (ضهر الكارت) ================= */}
          <section
            aria-label="ضهر الدعوة وتفاصيل الفرح"
            aria-hidden={!isFlipped}
            style={{transform: 'rotateY(180deg)'}}
            className={`w-full polaroid-paper rounded-sm p-5 sm:p-6 shadow-[0_26px_65px_rgba(0,0,0,0.52)] border border-[#E6DAC2] backface-hidden text-[#1E1416] ${
              isFlipped
                ? 'relative pointer-events-auto'
                : 'absolute inset-0 pointer-events-none overflow-hidden'
            }`}
          >
            {/* Top Header Row on Back Card */}
            <div className="flex items-center justify-between border-b border-[#4B0E1A]/15 pb-3 mb-5">
              <span className="text-xs font-semibold text-[#681322]">
                دعوة خاصة
              </span>

              <button
                type="button"
                onClick={handleFlip}
                className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B0E1A] hover:bg-[#4B0E1A]/10 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B0E1A]"
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>رجوع للصورة</span>
              </button>
            </div>

            {/* Handwritten-style Message from يوسف وساره */}
            <div className="text-center px-1 py-2 space-y-2.5 leading-relaxed">
              {guestName && (
                <p className="text-base sm:text-lg font-bold text-[#681322]">
                  يا {guestName}،
                </p>
              )}

              <p className="text-base sm:text-[17px] font-medium text-[#1E1416]">
                الصورة دي فيها إحنا الاتنين…
              </p>
              <p className="text-base sm:text-[17px] font-medium text-[#1E1416]">
                والصورة الجاية عايزينك فيها معانا.
              </p>
              <p className="text-base sm:text-[17px] font-semibold text-[#4B0E1A] pt-0.5">
                مستنيينك في فرحنا 🤍
              </p>

              <p className="font-signature text-2xl sm:text-3xl text-[#681322] pt-2">
                {config.coupleNames}
              </p>
            </div>

            {/* Available Wedding Details — hides any empty items */}
            {hasAnyDetails && (
              <div className="mt-6 pt-5 border-t border-dashed border-[#4B0E1A]/25 space-y-3 text-center">
                {dateLine && (
                  <p className="text-base font-bold text-[#1E1416]">
                    {dateLine}
                  </p>
                )}

                {weddingTime && (
                  <p className="text-sm sm:text-base font-medium text-[#4A3236]">
                    الساعة {weddingTime}
                  </p>
                )}

                {(venueName || venueAddress) && (
                  <div className="pt-1">
                    {venueName && (
                      <p className="text-base font-bold text-[#4B0E1A]">
                        {venueName}
                      </p>
                    )}
                    {venueAddress && (
                      <p className="text-sm text-[#5A4145] mt-0.5">
                        {venueAddress}
                      </p>
                    )}
                  </div>
                )}

                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#4B0E1A] hover:bg-[#681322] active:scale-[0.98] text-[#FCF9F2] font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B0E1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F2]"
                  >
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>ودّيني عالقاعة</span>
                  </a>
                )}
              </div>
            )}

            {/* Save Story 1080x1920 PNG Button */}
            <div className="mt-5 pt-4 border-t border-[#4B0E1A]/15 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleDownloadStory}
                disabled={isExporting}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C92A35] hover:bg-[#B0202A] active:scale-[0.98] disabled:opacity-60 text-[#FCF9F2] font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C92A35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F2]"
              >
                {exported ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>تم حفظ الدعوة</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isExporting ? 'جاري تجهيز الصورة...' : 'احتفظ بالدعوة'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </section>
        </motion.div>
      </div>

      {/* Subtle Actions Below Polaroid */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {!isFlipped && (
          <button
            type="button"
            onClick={handleDownloadStory}
            disabled={isExporting}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCF9F2]/12 hover:bg-[#FCF9F2]/20 border border-[#FCF9F2]/25 text-[#FCF9F2] text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F2]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isExporting ? 'جاري التجهيز...' : 'احتفظ بالدعوة'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRetakePhoto}
          className="min-h-[44px] px-4 py-2 rounded-xl text-[#F3EAD4]/85 hover:text-[#FCF9F2] text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F2]"
        >
          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
          <span>خُد اللقطة تاني</span>
        </button>
      </div>
    </motion.div>
  );
};

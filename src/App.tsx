import {useMemo, useState} from 'react';
import {InstantCameraStage} from './components/InstantCameraStage';
import {PolaroidCard} from './components/PolaroidCard';
import {weddingConfig} from './weddingConfig';

type ViewMode = 'camera' | 'polaroid-front' | 'polaroid-back';

function readGuestFromQuery(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('guest');
  if (!raw) return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 40);
}

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('camera');
  const guestName = useMemo(() => readGuestFromQuery(), []);

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-[#54101D] via-[#4B0E1A] to-[#2F0810] text-[#FCF9F2] relative flex flex-col justify-center overflow-x-hidden py-5 sm:py-8">
      {/* Subtle warm ambient studio vignette */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(243,234,212,0.08),transparent_65%)]"
        aria-hidden="true"
      />

      <main className="relative z-10 w-full flex-1 flex items-center justify-center">
        {viewMode === 'camera' ? (
          <InstantCameraStage
            config={weddingConfig}
            onCaptureComplete={() => setViewMode('polaroid-front')}
            onQuickDetails={() => setViewMode('polaroid-back')}
          />
        ) : (
          <PolaroidCard
            key={viewMode}
            config={weddingConfig}
            guestName={guestName}
            initialFlipped={viewMode === 'polaroid-back'}
            onRetakePhoto={() => setViewMode('camera')}
          />
        )}
      </main>
    </div>
  );
}

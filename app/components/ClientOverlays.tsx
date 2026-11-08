'use client';

import dynamic from 'next/dynamic';
import ScrollProgress from './ScrollProgress';
import { ToastProvider } from './Toast';

// Dynamically split non-critical interactive overlays on the client
const KonamiCode = dynamic(() => import('./KonamiCode'), { ssr: false });
const CursorTrail = dynamic(() => import('./CursorTrail'), { ssr: false });
const AFKDetector = dynamic(() => import('./AFKDetector'), { ssr: false });
const BackToTop = dynamic(() => import('./BackToTop'), { ssr: false });
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false });
const EasterEggOverlay = dynamic(() => import('./EasterEggs'), { ssr: false });

export default function ClientOverlays({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <ScrollProgress />
      <KonamiCode />
      <CursorTrail />
      <AFKDetector />
      <BackToTop />
      <CommandPalette />
      <EasterEggOverlay />
      {children}
    </ToastProvider>
  );
}

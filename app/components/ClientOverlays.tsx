'use client';

import { useState, useEffect } from 'react';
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
const SecretTerminal = dynamic(() => import('./SecretTerminal'), { ssr: false });

export default function ClientOverlays({ children }: { children: React.ReactNode }) {
  const [terminalOpen, setTerminalOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '`' || e.key === '~') {
        const activeTag = (document.activeElement as HTMLElement)?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          setTerminalOpen((prev) => !prev);
        }
      }
    };

    const handleOpen = () => setTerminalOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-secret-terminal', handleOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-secret-terminal', handleOpen);
    };
  }, []);

  return (
    <ToastProvider>
      <ScrollProgress />
      <KonamiCode />
      <CursorTrail />
      <AFKDetector />
      <BackToTop />
      <CommandPalette />
      <EasterEggOverlay />
      <SecretTerminal isOpen={terminalOpen} onClose={() => setTerminalOpen(false)} />
      {children}
    </ToastProvider>
  );
}

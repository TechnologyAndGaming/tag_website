'use client';

import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollTop = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${progress})`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[9996] h-0.5 bg-transparent pointer-events-none" aria-hidden="true">
      <div
        ref={barRef}
        className="h-full w-full bg-gradient-to-r from-yellow-400 via-yellow-300 to-cyan-400 origin-left will-change-transform"
        style={{ transform: 'scaleX(0)', boxShadow: '0 0 10px rgba(255,244,0,0.6)' }}
      />
    </div>
  );
}

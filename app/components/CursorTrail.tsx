'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  opacity: number;
}

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Don't show on touch devices or if user prefers reduced motion
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number | null = null;
    let particles: Particle[] = [];
    let isRunning = false;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.opacity -= 0.045;
        p.size *= 0.94;

        if (p.opacity > 0.02) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 244, 0, ${p.opacity * 0.8})`;
          ctx.shadowColor = 'rgba(255, 244, 0, 0.4)';
          ctx.shadowBlur = p.size * 2;
          ctx.fill();
        }
      }

      particles = particles.filter(p => p.opacity > 0.02);

      if (particles.length > 0) {
        animFrame = requestAnimationFrame(render);
      } else {
        isRunning = false;
        animFrame = null;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      particles.push({
        x: e.clientX,
        y: e.clientY,
        size: 5.5,
        opacity: 0.85,
      });

      if (particles.length > 20) {
        particles.shift();
      }

      if (!isRunning) {
        isRunning = true;
        animFrame = requestAnimationFrame(render);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9998]"
      aria-hidden="true"
    />
  );
}

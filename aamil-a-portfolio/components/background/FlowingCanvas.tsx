'use client';

import { useEffect, useRef } from 'react';
import type { Theme } from '@/components/theme/ThemeProvider';

type FlowPath = {
  base: number;
  amp: number;
  freq: number;
  speed: number;
  phase: number;
  alpha: number;
  width: number;
  crimson: boolean;
};

type WindParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  crimson: boolean;
};

/**
 * Canvas layer for the ambient scene:
 * A. Flowing interactive paths that bend toward the pointer.
 * B. Wind-like particles with depth, as pointer movement nudges them.
 * The loop pauses when the tab is hidden and renders one static frame when
 * reduced motion is requested.
 */
export function FlowingCanvas({ theme, reduced }: { theme: Theme; reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let raf = 0;
    let last = performance.now();
    let running = !document.hidden;

    const isLight = theme === 'light';
    const lineRgb = isLight ? '15,15,15' : '255,255,255';
    const accentRgb = isLight ? '163,15,37' : '240,74,96';

    const pointer = { x: -9999, y: -9999, active: false, strength: 0 };

    let paths: FlowPath[] = [];
    let particles: WindParticle[] = [];

    const buildScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const compact = width < 760;
      const pathCount = compact ? 4 : 7;
      paths = Array.from({ length: pathCount }, (_, index) => {
        const ratio = index / (pathCount - 1);
        return {
          base: 0.14 + ratio * 0.74,
          amp: (compact ? 22 : 34) + (index % 3) * 12,
          freq: 0.0032 + (index % 4) * 0.0011,
          speed: 0.17 + (index % 3) * 0.055,
          phase: index * 1.37 + 0.6,
          alpha: index === 2 ? 0.24 : 0.075 + (index % 3) * 0.022,
          width: index === 2 ? 1.15 : 0.8,
          crimson: index === 2,
        };
      });

      const particleCount = compact ? 26 : width < 1180 ? 42 : 64;
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 8 + Math.random() * 22,
        vy: (Math.random() - 0.5) * 5,
        size: 0.55 + Math.random() * 1.45,
        alpha: 0.07 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        crimson: Math.random() > 0.88,
      }));
    };

    buildScene();

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduced) last = performance.now();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', buildScene);
    document.addEventListener('visibilitychange', onVisibility);

    const getPathY = (path: FlowPath, x: number, t: number, time: number): number => {
      const baseY = height * path.base;
      let y =
        baseY +
        Math.sin(x * path.freq * Math.PI + time * path.speed + path.phase) * path.amp +
        Math.sin(x * path.freq * 0.53 - time * path.speed * 0.62 + path.phase * 1.7) * path.amp * 0.5;

      if (pointer.active && pointer.strength > 0.01) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const radius = width < 760 ? 150 : 230;
        if (distance < radius) {
          const influence = Math.pow(1 - distance / radius, 2) * pointer.strength;
          const direction = dy >= 0 ? 1 : -1;
          y += direction * influence * (width < 760 ? 26 : 44);
        }
      }
      return y;
    };

    const draw = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const time = now / 1000;

      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, delta * 4.5);
      ctx.clearRect(0, 0, width, height);

      // A. Flowing paths
      paths.forEach((path) => {
        const step = width < 760 ? 22 : 18;
        ctx.beginPath();
        for (let x = -40; x <= width + 40; x += step) {
          const y = getPathY(path, x, 0.014, time);
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = path.width;
        ctx.strokeStyle = path.crimson
          ? `rgba(${accentRgb},${path.alpha * (isLight ? 0.8 : 0.9)})`
          : `rgba(${lineRgb},${path.alpha * (isLight ? 0.9 : 0.95)})`;
        ctx.stroke();

        // A soft travelling spark gives the line a sense of direction.
        const sparkX = ((time * (24 + path.speed * 46) + path.phase * 120) % (width + 220)) - 110;
        const sparkY = getPathY(path, sparkX, 0.014, time);
        const spark = ctx.createRadialGradient(sparkX, sparkY, 0, sparkX, sparkY, path.crimson ? 28 : 18);
        spark.addColorStop(0, `rgba(${path.crimson ? accentRgb : lineRgb},${path.crimson ? 0.6 : 0.34})`);
        spark.addColorStop(1, `rgba(${path.crimson ? accentRgb : lineRgb},0)`);
        ctx.fillStyle = spark;
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, path.crimson ? 28 : 18, 0, Math.PI * 2);
        ctx.fill();
      });

      // B. Wind particles
      particles.forEach((particle) => {
        if (!reduced) {
          const wind = Math.sin(time * 0.33 + particle.phase * 0.7) * 5.5;
          particle.vx += (10 + wind * 0.3) * delta * 0.8;
          particle.vy += Math.sin(time * 0.6 + particle.phase) * 2.2 * delta;

          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            const radius = 150;
            if (distance < radius && distance > 0.1) {
              const force = (1 - distance / radius) * 58 * delta * pointer.strength;
              particle.vx += (dx / distance) * force;
              particle.vy += (dy / distance) * force;
            }
          }

          // Gentle drag keeps the wind calm.
          particle.vx *= 1 - 0.18 * delta;
          particle.vy *= 1 - 0.22 * delta;
          particle.x += particle.vx * delta * 2.2;
          particle.y += (particle.vy + Math.sin(time * 0.5 + particle.phase) * 3.5) * delta * 2.2;

          if (particle.x > width + 30) {
            particle.x = -30;
            particle.y = Math.random() * height;
            particle.vx = 8 + Math.random() * 20;
          }
          if (particle.x < -50) particle.x = width + 25;
          if (particle.y < -25) particle.y = height + 20;
          if (particle.y > height + 25) particle.y = -20;
        }

        const rgb = particle.crimson ? accentRgb : lineRgb;
        const stretch = Math.min(9, Math.hypot(particle.vx, particle.vy) * 0.17);
        ctx.strokeStyle = `rgba(${rgb},${particle.alpha * (isLight ? 0.8 : 1)})`;
        ctx.lineWidth = particle.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.vx * 0.07 * (stretch / 6 + 0.3), particle.y - particle.vy * 0.07);
        ctx.stroke();
      });

      if (!reduced && running) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    if (reduced) {
      pointer.strength = 0;
      draw(performance.now());
    } else {
      raf = window.requestAnimationFrame(draw);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', buildScene);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme, reduced]);

  return <canvas ref={canvasRef} className="ambient__canvas" aria-hidden="true" />;
}

'use client';

import { useEffect, useRef, useState } from 'react';

const TRAIL_LIFETIME = 150; // milliseconds a trail point stays alive
const TRAIL_MAX_LENGTH = 80; // pixels, measured from the newest point
const TRAIL_FADE_AFTER = 24; // brief grace period while the pointer moves

type TrailPoint = {
  x: number;
  y: number;
  t: number;
};

function isMousePointer(event: PointerEvent): boolean {
  return !event.pointerType || event.pointerType === 'mouse';
}

/**
 * Minimal desktop cursor: a small solid black dot with a short, thin crimson
 * line that trails behind it and fades when the pointer stops.
 * Only active for fine hover pointers. Touch input is left untouched.
 */
export function MinimalCursor() {
  const [active, setActive] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Show the custom cursor only on devices with a fine, hovering pointer.
  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;

    const update = () => {
      root.classList.toggle('has-simple-cursor', query.matches);
      setActive(query.matches);
    };

    update();
    query.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
      root.classList.remove('has-simple-cursor');
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const dot = dotRef.current;
    const canvas = canvasRef.current;
    if (!dot || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = false;
    let px = -100;
    let py = -100;
    let lastSampleX = -100;
    let lastSampleY = -100;
    let lastMove = 0;
    const points: TrailPoint[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    };
    resize();

    const clearCanvas = () => {
      ctx.clearRect(0, 0, width, height);
    };

    const clearTrail = () => {
      points.length = 0;
      clearCanvas();
    };

    const setVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      dot.classList.toggle('is-visible', next);
      if (!next) clearTrail();
    };

    const draw = (now: number) => {
      raf = 0;
      clearCanvas();

      if (!visible) return;

      // Reduced motion keeps the dot but removes the moving trail.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      if (Math.abs(px - lastSampleX) + Math.abs(py - lastSampleY) >= 1) {
        points.push({ x: px, y: py, t: now });
        lastSampleX = px;
        lastSampleY = py;
      }

      while (points.length > 0 && now - points[0].t > TRAIL_LIFETIME) {
        points.shift();
      }

      // Keep the line short: measured from the newest point backwards.
      let length = 0;
      for (let i = points.length - 1; i > 0; i -= 1) {
        length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        if (length > TRAIL_MAX_LENGTH) {
          points.splice(0, i);
          break;
        }
      }

      if (points.length < 2) return;

      const idleFor = now - lastMove;
      const idleFade = Math.min(
        1,
        Math.max(0, 1 - Math.max(0, idleFor - TRAIL_FADE_AFTER) / 130),
      );
      if (idleFade <= 0.01) return;

      const isLight = document.documentElement.dataset.theme === 'light';
      const rgb = isLight ? '163, 15, 37' : '240, 74, 96';
      const segments = points.length - 1;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 1; i < points.length; i += 1) {
        const from = points[i - 1];
        const to = points[i];
        const progress = i / segments;
        const alpha = (0.12 + progress * 0.74) * idleFade;

        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.75 + progress * 0.95;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }

      // Keep animating while there is a trail left to fade.
      raf = requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const placeDot = () => {
      dot.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isMousePointer(event)) return;
      px = event.clientX;
      py = event.clientY;
      lastMove = performance.now();
      placeDot();
      setVisible(true);
      schedule();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!isMousePointer(event)) {
        setVisible(false);
        return;
      }
      px = event.clientX;
      py = event.clientY;
      lastMove = performance.now();
      placeDot();
      setVisible(true);
      schedule();
    };

    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) setVisible(false);
    };

    const hide = () => setVisible(false);
    const onVisibility = () => {
      if (document.hidden) hide();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('blur', hide);
    document.addEventListener('mouseout', onMouseOut);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resize);
      window.removeEventListener('blur', hide);
      document.removeEventListener('mouseout', onMouseOut);
      document.removeEventListener('visibilitychange', onVisibility);
      clearTrail();
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

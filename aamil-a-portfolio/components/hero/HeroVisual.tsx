'use client';

import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/lib/hooks/useInView';
import { hasWebGL } from '@/lib/webgl';
import { WebGLBoundary } from '@/components/ui/WebGLBoundary';

const HeroScene = dynamic(() => import('@/components/hero/HeroScene'), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function HeroFallback() {
  return (
    <div className="hero-fallback" aria-hidden="true">
      <span className="hero-fallback__ring hero-fallback__ring--a" />
      <span className="hero-fallback__ring hero-fallback__ring--b" />
      <span className="hero-fallback__ring hero-fallback__ring--c" />
      <span className="hero-fallback__orb" />
      <span className="hero-fallback__dot hero-fallback__dot--a" />
      <span className="hero-fallback__dot hero-fallback__dot--b" />
    </div>
  );
}

export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { rootMargin: '80px' });
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  return (
    <div
      ref={ref}
      className="hero-visual"
    >
      <div className="hero-visual__aura" aria-hidden="true" />
      <div className="hero-visual__frame">
        {webgl ? (
          <WebGLBoundary fallback={<HeroFallback />}>
            <HeroScene active={inView} reduced={reduced} />
          </WebGLBoundary>
        ) : (
          <HeroFallback />
        )}
      </div>

      <div className="hero-visual__tag">
        <span className="status-dot" aria-hidden="true" />
        <span>INK STUDY / 3D</span>
      </div>

      <div className="hero-visual__quote glass">
        <span className="hero-visual__quote-mark" aria-hidden="true">
          “
        </span>
        <p>
          Curiosity drives me.
          <br />
          Obsession defines me.
        </p>
      </div>

      <div className="hero-visual__meta" aria-hidden="true">
        <span>REAL-TIME</span>
        <span className="hero-visual__meta-line" />
        <span>POINTER REACTIVE</span>
      </div>
    </div>
  );
}

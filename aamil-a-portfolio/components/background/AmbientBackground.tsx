'use client';

import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { FlowingCanvas } from '@/components/background/FlowingCanvas';
import { useTheme } from '@/components/theme/ThemeProvider';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { hasWebGL } from '@/lib/webgl';

const FabricScene = dynamic(() => import('@/components/background/FabricScene'), {
  ssr: false,
});

/**
 * Fixed, full-viewport atmosphere. All four systems sit behind the content
 * and never receive pointer events, so text stays clear and readable.
 */
export function AmbientBackground() {
  const { theme } = useTheme();
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const lowPower = useMediaQuery('(max-width: 767px), (pointer: coarse)');
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  return (
    <div className={`ambient ambient--${theme}`} aria-hidden="true">
      <div className="ambient__base" />
      <div className="ambient__glow ambient__glow--one" />
      <div className="ambient__glow ambient__glow--two" />
      <FlowingCanvas theme={theme} reduced={reduced} />
      {webgl && !reduced ? (
        <div className="ambient__fabric">
          <FabricScene lowPower={lowPower} />
        </div>
      ) : null}
      <div className="ambient__grid" />
      <div className="ambient__vignette" />
      <div className="ambient__grain" />
    </div>
  );
}

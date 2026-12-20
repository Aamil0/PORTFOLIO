'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio } from '@/components/audio/AudioProvider';

const SESSION_KEY = 'aamil-intro-seen';

const FULL = { activate: 480, open: 650, fall: 1000, spark: 460, reveal: 1500 };
const REDUCED = { activate: 90, open: 160, fall: 220, spark: 120, reveal: 200 };

// Reveal aperture: the hole starts at the tiny centre dot and grows until it
// passes the farthest viewport corner.
const DOT_RADIUS = 5;
const REVEAL_MARGIN = 8;

type Phase = 'idle' | 'activating' | 'opening' | 'falling' | 'spark' | 'revealing' | 'done';

type Particle = {
  left: string;
  top: string;
  size: number;
  delay: number;
  opacity: number;
};

const PARTICLES: Particle[] = [
  { left: '14%', top: '22%', size: 2, delay: 0, opacity: 0.35 },
  { left: '82%', top: '16%', size: 1.5, delay: 0.7, opacity: 0.28 },
  { left: '28%', top: '74%', size: 2.5, delay: 1.4, opacity: 0.3 },
  { left: '71%', top: '68%', size: 1.8, delay: 0.3, opacity: 0.26 },
  { left: '46%', top: '12%', size: 1.2, delay: 1.9, opacity: 0.24 },
  { left: '90%', top: '44%', size: 2, delay: 0.9, opacity: 0.32 },
  { left: '8%', top: '52%', size: 1.6, delay: 1.2, opacity: 0.25 },
  { left: '58%', top: '86%', size: 2.2, delay: 0.5, opacity: 0.29 },
  { left: '36%', top: '40%', size: 1.4, delay: 1.6, opacity: 0.22 },
  { left: '76%', top: '28%', size: 1.8, delay: 2.1, opacity: 0.27 },
];

const NAME_CHARS = Array.from('AAMIL A');
// Fixed per-letter values so the fall looks natural and stays stable on re-render.
const LETTER_ROT = [-16, 11, -8, 14, -12, 0, 9];
const LETTER_DRIFT = [-18, 10, -7, 15, -11, 0, 8];
const LETTER_DELAY = [0, 38, 16, 52, 26, 0, 44];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function IntroUnlockScreen() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [reduced, setReduced] = useState(false);
  const phaseRef = useRef<Phase>('idle');
  const finishedRef = useRef(false);
  const lockBtnRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { play } = useAudio();

  const timings = reduced ? REDUCED : FULL;

  useEffect(() => {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setReduced(true);
      }
    } catch {
      // Ignore matchMedia errors.
    }
  }, []);

  // Skip handling on mount.
  useEffect(() => {
    const root = document.documentElement;
    let shouldSkip = root.dataset.intro === 'skip';
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') shouldSkip = true;
    } catch {
      // Ignore storage errors.
    }
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('intro') === 'off') shouldSkip = true;
    } catch {
      // Ignore URL errors.
    }

    if (shouldSkip) {
      finishedRef.current = true;
      phaseRef.current = 'done';
      root.classList.remove('intro-active');
      root.dataset.intro = 'seen';
      setPhase('done');
      return;
    }

    root.classList.add('intro-active');

    const targets = document.querySelectorAll('.site-header, #main, footer, .skip-link');
    targets.forEach((el) => {
      (el as HTMLElement).setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    });

    const focusTimer = window.setTimeout(() => {
      lockBtnRef.current?.focus();
    }, 120);

    return () => {
      window.clearTimeout(focusTimer);
      root.classList.remove('intro-active');
      targets.forEach((el) => {
        (el as HTMLElement).removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      });
    };
  }, []);

  // Clean up inert/class when done.
  useEffect(() => {
    if (phase !== 'done') return;
    const root = document.documentElement;
    root.classList.remove('intro-active');
    root.dataset.intro = 'seen';
    document.querySelectorAll('.site-header, #main, footer, .skip-link').forEach((el) => {
      (el as HTMLElement).removeAttribute('inert');
      el.removeAttribute('aria-hidden');
    });
  }, [phase]);

  const isActive = phase !== 'idle';

  const unlock = useCallback(() => {
    if (phaseRef.current !== 'idle') return;
    phaseRef.current = 'activating';
    setPhase('activating');

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Storage may be unavailable; continue anyway.
    }

    play('unlock');

    window.setTimeout(() => {
      if (phaseRef.current !== 'activating') return;
      phaseRef.current = 'opening';
      setPhase('opening');

      window.setTimeout(() => {
        if (phaseRef.current !== 'opening') return;
        phaseRef.current = 'falling';
        setPhase('falling');

        window.setTimeout(() => {
          if (phaseRef.current !== 'falling') return;
          phaseRef.current = 'spark';
          setPhase('spark');

          window.setTimeout(() => {
            if (phaseRef.current !== 'spark') return;
            phaseRef.current = 'revealing';
            setPhase('revealing');
          }, timings.spark);
        }, timings.fall);
      }, timings.open);
    }, timings.activate);
  }, [play, timings]);

  // Circular aperture reveal: a tiny dot at the exact viewport centre opens
  // into a full-screen circle. The mask is applied to the whole intro layer
  // (its own background and every child), so the real Hero page behind it
  // shows through the opening while the outside stays dark.
  useEffect(() => {
    if (phase !== 'revealing') return;
    const layer = rootRef.current;
    if (!layer) return;

    const rect = layer.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    const startR = DOT_RADIUS;
    const endR = Math.hypot(width / 2, height / 2) + REVEAL_MARGIN;
    const duration = Math.max(1, timings.reveal);
    const ease = reduced ? (t: number) => t : easeInOutCubic;

    let raf = 0;
    let finished = false;

    const applyRadius = (radius: number) => {
      layer.style.setProperty('--intro-reveal-r', `${radius.toFixed(2)}px`);
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      applyRadius(endR);
      if (phaseRef.current === 'revealing') {
        phaseRef.current = 'done';
        setPhase('done');
      }
    };

    applyRadius(startR);
    const startedAt = performance.now();

    const tick = (now: number) => {
      if (finished) return;
      const raw = Math.min(1, Math.max(0, (now - startedAt) / duration));
      applyRadius(startR + (endR - startR) * ease(raw));
      if (raw < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        finish();
      }
    };
    raf = window.requestAnimationFrame(tick);

    // Safety net: if animation frames are paused (for example a background
    // tab), finish the reveal on a timer so the overlay can never get stuck.
    const fallback = window.setTimeout(finish, duration + 500);

    return () => {
      finished = true;
      window.clearTimeout(fallback);
      window.cancelAnimationFrame(raf);
      layer.style.removeProperty('--intro-reveal-r');
    };
  }, [phase, reduced, timings.reveal]);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        unlock();
      }
    },
    [unlock],
  );

  if (phase === 'done') return null;

  const lockOpen =
    phase === 'opening' || phase === 'falling' || phase === 'spark' || phase === 'revealing';
  const showDot = phase === 'spark' || phase === 'revealing';

  const fallVars = (rot: string, drift: string, delay: number): React.CSSProperties =>
    ({
      '--fall-dist': '120vh',
      '--fall-rot': reduced ? '0deg' : rot,
      '--fall-drift': reduced ? '0px' : drift,
      '--fall-duration': `${timings.fall}ms`,
      '--fall-delay': reduced ? '0ms' : `${delay}ms`,
    }) as React.CSSProperties;

  return (
    <>
      <div
        ref={rootRef}
        className={`intro-unlock intro-unlock--${phase}`}
        data-phase={phase}
        role="dialog"
        aria-modal="true"
        aria-label="Unlock the portfolio of AAMIL A"
      >
        <div className="intro-unlock__overlay" aria-hidden="true">
        <div className="intro-unlock__ambient" aria-hidden="true" />
        <div className="intro-unlock__particles" aria-hidden="true">
          {PARTICLES.map((p, index) => (
            <span
              key={index}
              className="intro-unlock__particle"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>
        {phase === 'activating' ? <div className="intro-unlock__pulse" aria-hidden="true" /> : null}
      </div>

      <div className="intro-unlock__content">
        <div className="intro-unlock__headline">
          <h1 className="intro-unlock__name" aria-label="AAMIL A">
            {NAME_CHARS.map((char, index) =>
              char === ' ' ? (
                <span key={index} className="intro-unlock__space" aria-hidden="true">
                  &nbsp;
                </span>
              ) : (
                <span
                  key={index}
                  className="intro-unlock__letter"
                  aria-hidden="true"
                  style={fallVars(
                    `${LETTER_ROT[index] ?? 0}deg`,
                    `${LETTER_DRIFT[index] ?? 0}px`,
                    LETTER_DELAY[index] ?? 0,
                  )}
                >
                  {char}
                </span>
              ),
            )}
          </h1>
          <div className="intro-unlock__lock-wrap">
            <button
              ref={lockBtnRef}
              type="button"
              className={`unlock-lock${lockOpen ? ' unlock-lock--open' : ''}`}
              aria-label="Unlock the portfolio"
              aria-describedby="unlock-hint"
              aria-disabled={isActive}
              style={fallVars('10deg', '8px', 20)}
              onClick={unlock}
              onKeyDown={onKeyDown}
            >
              <svg viewBox="0 0 120 150" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="unlock-metal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6b6b6b" />
                    <stop offset="1" stopColor="#2a2a2a" />
                  </linearGradient>
                  <linearGradient id="unlock-body" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1f1f1f" />
                    <stop offset="1" stopColor="#0a0a0a" />
                  </linearGradient>
                  <radialGradient id="unlock-core" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#f04a60" />
                    <stop offset="1" stopColor="#a30f25" />
                  </radialGradient>
                  <linearGradient id="unlock-sheen" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="rgba(255,255,255,0.35)" />
                    <stop offset="1" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>
                <g className="unlock-lock__shackle">
                  <path
                    d="M37 62 V42 a23 23 0 0 1 46 0 V62"
                    fill="none"
                    stroke="url(#unlock-metal)"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                </g>
                <rect
                  x="21"
                  y="57"
                  width="78"
                  height="66"
                  rx="16"
                  fill="url(#unlock-body)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                <rect
                  x="21"
                  y="57"
                  width="78"
                  height="66"
                  rx="16"
                  fill="url(#unlock-sheen)"
                  opacity="0.35"
                />
                <circle
                  cx="60"
                  cy="88"
                  r="17"
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <circle
                  className="unlock-lock__core"
                  cx="60"
                  cy="88"
                  r="10"
                  fill="url(#unlock-core)"
                />
                <circle cx="86" cy="70" r="3" fill="#f04a60" />
                <path d="M60 82 L56 92 H64 Z" fill="#050505" />
                <rect x="57" y="90" width="6" height="10" rx="2" fill="#050505" />
              </svg>
            </button>
            <p id="unlock-hint" className="intro-unlock__hint">
              CLICK TO UNLOCK
            </p>
          </div>
        </div>
        <p className="intro-unlock__subtitle" style={fallVars('-5deg', '-12px', 70)}>
          A MULTIDISCIPLINARY DEVELOPER
        </p>
      </div>

      <div className="intro-unlock__ring" aria-hidden="true" />
      </div>

      {showDot ? (
        <span
          className={`intro-aperture-dot${phase === 'revealing' ? ' is-opening' : ''}`}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
}

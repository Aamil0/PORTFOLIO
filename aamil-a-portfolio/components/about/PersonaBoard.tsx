'use client';

import type { PointerEvent as ReactPointerEvent } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { PROFILE } from '@/lib/profile';

const INTERESTS = ['Curiosity', 'Creativity', 'Design', 'Photography', 'Continuous learning'];

function handleTilt(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width;
  const py = (event.clientY - rect.top) / rect.height;
  el.style.setProperty('--tilt-x', `${((0.5 - py) * 6).toFixed(2)}deg`);
  el.style.setProperty('--tilt-y', `${((px - 0.5) * 6).toFixed(2)}deg`);
  el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
  el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
}

function resetTilt(event: ReactPointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  el.style.setProperty('--tilt-x', '0deg');
  el.style.setProperty('--tilt-y', '0deg');
  el.style.setProperty('--spot-x', '50%');
  el.style.setProperty('--spot-y', '0%');
}

export function PersonaBoard() {
  return (
    <div className="persona-board">
      <div className="persona-grid">
        <Reveal className="persona-cell persona-cell--wide">
          <article
            className="persona-card persona-card--wide"
            onPointerMove={handleTilt}
            onPointerLeave={resetTilt}
          >
            <header className="persona-card__head">
              <span className="persona-card__index">01</span>
              <span className="persona-card__tag">Cultural club · Leader</span>
            </header>

            <div className="persona-art persona-orbit" aria-hidden="true">
              <span className="persona-orbit__ring persona-orbit__ring--one" />
              <span className="persona-orbit__ring persona-orbit__ring--two" />
              <span className="persona-orbit__ring persona-orbit__ring--three" />
              <span className="persona-orbit__core" />
              <span className="persona-orbit__dot persona-orbit__dot--a" />
              <span className="persona-orbit__dot persona-orbit__dot--b" />
              <span className="persona-orbit__dot persona-orbit__dot--c" />
              <span className="persona-orbit__dot persona-orbit__dot--d" />
              <span className="persona-orbit__dot persona-orbit__dot--e" />
            </div>

            <div className="persona-card__copy">
              <h3>Leadership</h3>
              <p>Leading beyond the screen.</p>
            </div>
          </article>
        </Reveal>

        <Reveal className="persona-cell" delay={0.06}>
          <article
            className="persona-card"
            onPointerMove={handleTilt}
            onPointerLeave={resetTilt}
          >
            <header className="persona-card__head">
              <span className="persona-card__index">02</span>
              <span className="persona-card__tag">Team captain</span>
            </header>

            <div className="persona-art persona-pitch" aria-hidden="true">
              <svg viewBox="0 0 240 150" className="persona-pitch__svg">
                <rect x="10" y="12" width="220" height="126" rx="8" className="persona-pitch__line" />
                <line x1="120" y1="12" x2="120" y2="138" className="persona-pitch__line" />
                <circle cx="120" cy="75" r="22" className="persona-pitch__line" />
                <rect x="10" y="40" width="34" height="70" className="persona-pitch__line" />
                <rect x="196" y="40" width="34" height="70" className="persona-pitch__line" />
                <circle cx="44" cy="42" r="5" className="persona-pitch__dot" />
                <circle cx="44" cy="75" r="5" className="persona-pitch__dot" />
                <circle cx="44" cy="108" r="5" className="persona-pitch__dot" />
                <circle cx="88" cy="58" r="5" className="persona-pitch__dot persona-pitch__dot--live" />
                <circle cx="88" cy="92" r="5" className="persona-pitch__dot persona-pitch__dot--live" />
                <circle cx="158" cy="48" r="5" className="persona-pitch__dot persona-pitch__dot--live" />
                <circle cx="158" cy="102" r="5" className="persona-pitch__dot persona-pitch__dot--live" />
                <path
                  d="M88 58 C 122 34, 148 40, 192 68"
                  className="persona-pitch__run"
                />
                <circle r="4" className="persona-pitch__ball">
                  <animateMotion
                    dur="4.2s"
                    repeatCount="indefinite"
                    path="M88 58 C 122 34, 148 40, 192 68"
                  />
                </circle>
              </svg>
            </div>

            <div className="persona-card__copy">
              <h3>Football</h3>
              <p>Strategy. Discipline. Teamwork.</p>
            </div>
          </article>
        </Reveal>

        <Reveal className="persona-cell" delay={0.04}>
          <article
            className="persona-card"
            onPointerMove={handleTilt}
            onPointerLeave={resetTilt}
          >
            <header className="persona-card__head">
              <span className="persona-card__index">03</span>
              <span className="persona-card__tag">On stage</span>
            </header>

            <div className="persona-art persona-stage" aria-hidden="true">
              <span className="persona-stage__mark">“</span>
              <span className="persona-stage__bars">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="persona-card__copy">
              <h3>Public Speaking</h3>
              <p>Confidence in communication.</p>
            </div>
          </article>
        </Reveal>

        <Reveal className="persona-cell persona-cell--wide" delay={0.1}>
          <article
            className="persona-card persona-card--wide"
            onPointerMove={handleTilt}
            onPointerLeave={resetTilt}
          >
            <header className="persona-card__head">
              <span className="persona-card__index">04</span>
              <span className="persona-card__tag">The bridge</span>
            </header>

            <div className="persona-art persona-bridge" aria-hidden="true">
              <svg viewBox="0 0 260 110" className="persona-bridge__svg">
                <path d="M54 55 C 104 14, 156 14, 206 55" className="persona-bridge__arc" />
                <path d="M54 55 C 104 96, 156 96, 206 55" className="persona-bridge__arc persona-bridge__arc--low" />
                <circle cx="48" cy="55" r="13" className="persona-bridge__node" />
                <circle cx="212" cy="55" r="13" className="persona-bridge__node" />
                <circle cx="48" cy="55" r="4" className="persona-bridge__core" />
                <circle cx="212" cy="55" r="4" className="persona-bridge__core" />
                <circle r="3.4" className="persona-bridge__pulse">
                  <animateMotion dur="3.6s" repeatCount="indefinite" path="M54 55 C 104 14, 156 14, 206 55" />
                </circle>
                <circle r="3.4" className="persona-bridge__pulse persona-bridge__pulse--alt">
                  <animateMotion dur="4.4s" repeatCount="indefinite" path="M206 55 C 156 96, 104 96, 54 55" />
                </circle>
              </svg>
            </div>

            <div className="persona-card__copy">
              <h3>Communication</h3>
              <p>Listening first. Explaining simply.</p>
            </div>
          </article>
        </Reveal>
      </div>

      <Reveal delay={0.08}>
        <div className="persona-interests glass">
          <div className="persona-interests__quote">
            <span className="eyebrow">Beyond the screen</span>
            <p>“{PROFILE.philosophy}”</p>
          </div>
          <ul className="persona-interests__tags" aria-label="Interests">
            {INTERESTS.map((item) => (
              <li key={item}>
                <span className="persona-interests__dot" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  );
}

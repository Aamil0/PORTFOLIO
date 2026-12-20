'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { AudioEngine, type SoundName } from '@/lib/audio/engine';

const SOUND_NAMES = new Set<SoundName>([
  'click',
  'hover',
  'navOpen',
  'navClose',
  'projectHover',
  'projectSelect',
  'projectOpen',
  'projectClose',
  'theme',
  'toggleOn',
  'toggleOff',
  'success',
  'error',
  'intro',
  'unlock',
  'section',
]);

type AudioContextValue = {
  play: (name: SoundName) => void;
};

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<AudioEngine | null>(null);

  const getEngine = useCallback((): AudioEngine => {
    if (!engineRef.current) engineRef.current = new AudioEngine();
    return engineRef.current;
  }, []);

  // Ambient music starts on load. If the browser blocks autoplay, the first
  // user interaction unlocks the audio context and the music continues.
  useEffect(() => {
    const engine = getEngine();
    const startAmbient = () => {
      engine.unlock();
      engine.setAmbient(true);
    };

    startAmbient();

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((name) => window.addEventListener(name, startAmbient, { passive: true }));

    const onVisibility = () => {
      if (document.visibilityState === 'visible') startAmbient();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      events.forEach((name) => window.removeEventListener(name, startAmbient));
      document.removeEventListener('visibilitychange', onVisibility);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [getEngine]);

  const play = useCallback(
    (name: SoundName) => {
      getEngine().play(name);
    },
    [getEngine],
  );

  // One delegated listener gives every [data-sound] control a sound without
  // attaching audio logic to each component.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const el = target?.closest?.('[data-sound]');
      if (!el) return;
      const value = el.getAttribute('data-sound');
      if (!value) return;
      if (value === 'tap' || value === 'click') {
        play('click');
      } else if (SOUND_NAMES.has(value as SoundName)) {
        play(value as SoundName);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [play]);

  const value = useMemo<AudioContextValue>(() => ({ play }), [play]);

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio(): AudioContextValue {
  const context = useContext(AudioCtx);
  if (!context) {
    throw new Error('useAudio must be used inside AudioProvider');
  }
  return context;
}

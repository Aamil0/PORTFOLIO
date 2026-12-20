'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio } from '@/components/audio/AudioProvider';
import { FullscreenMenu } from '@/components/navigation/FullscreenMenu';
import { SideRail } from '@/components/navigation/SideRail';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Close, Menu } from '@/components/ui/Icons';
import { NAV_ITEMS } from '@/lib/profile';

const HEADER_TOP_ZONE = 88;
const HEADER_HIDE_AFTER = 36;
const HEADER_SHOW_AFTER = 16;

export function Navigation() {
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const previousActiveRef = useRef('home');
  const lastSectionSoundRef = useRef(0);
  const hiddenRef = useRef(false);
  const anchorYRef = useRef(0);
  const initializedRef = useRef(false);
  const { play } = useAudio();

  // Scroll spy, reading progress and hide-on-scroll-down. rAF throttled and passive.
  useEffect(() => {
    let ticking = false;
    let frame = 0;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / max));

      if (headerRef.current) {
        headerRef.current.style.setProperty('--scroll-progress', progress.toFixed(4));
      }
      setScrolled((previous) => {
        const next = y > 28;
        return previous === next ? previous : next;
      });

      // Hide the header on scroll down and show it again on scroll up.
      if (!initializedRef.current) {
        initializedRef.current = true;
        anchorYRef.current = y;
      }
      let nextHidden = hiddenRef.current;
      if (y <= HEADER_TOP_ZONE) {
        nextHidden = false;
        anchorYRef.current = y;
      } else if (!nextHidden) {
        if (y < anchorYRef.current) {
          anchorYRef.current = y;
        } else if (y - anchorYRef.current >= HEADER_HIDE_AFTER) {
          nextHidden = true;
          anchorYRef.current = y;
        }
      } else if (y > anchorYRef.current) {
        anchorYRef.current = y;
      } else if (anchorYRef.current - y >= HEADER_SHOW_AFTER) {
        nextHidden = false;
        anchorYRef.current = y;
      }
      if (nextHidden !== hiddenRef.current) {
        hiddenRef.current = nextHidden;
        setHidden(nextHidden);
      }

      const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
        (section): section is HTMLElement => Boolean(section),
      );
      if (sections.length === 0) return;

      let current = sections[0].id;
      const marker = y + window.innerHeight * 0.38;
      for (const section of sections) {
        const top = section.getBoundingClientRect().top + y;
        if (top <= marker) current = section.id;
      }
      if (y + window.innerHeight >= doc.scrollHeight - 6) {
        current = sections[sections.length - 1].id;
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Soft, throttled section-transition tone.
  useEffect(() => {
    const previous = previousActiveRef.current;
    if (previous === activeId) return;
    previousActiveRef.current = activeId;
    const now = performance.now();
    if (now - lastSectionSoundRef.current > 1600) {
      lastSectionSoundRef.current = now;
      play('section');
    }
  }, [activeId, play]);

  const openMenu = useCallback(() => {
    play('navOpen');
    setMenuOpen(true);
  }, [play]);

  const closeMenu = useCallback(() => {
    play('navClose');
    setMenuOpen(false);
  }, [play]);

  const navigateFromMenu = useCallback(
    (href: string) => {
      play('navClose');
      setMenuOpen(false);
      const targetId = href.replace('#', '');
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Wait for the overlay's exit transition, then scroll and move focus.
      window.setTimeout(
        () => {
          const target = document.getElementById(targetId);
          if (!target) return;
          target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
          target.setAttribute('tabindex', '-1');
          window.setTimeout(() => target.focus({ preventScroll: true }), prefersReduced ? 0 : 420);
        },
        prefersReduced ? 0 : 260,
      );
    },
    [play],
  );

  const headerHidden = hidden && !menuOpen;

  return (
    <>
      <header
        ref={headerRef}
        className={`site-header${scrolled ? ' is-scrolled' : ''}${headerHidden ? ' is-hidden' : ''}`}
        style={{ '--scroll-progress': 0 } as React.CSSProperties}
        inert={headerHidden ? true : undefined}
      >
        <div className="site-header__inner glass">
          <a
            href="#home"
            className="site-header__brand brand-name"
            aria-label="AAMIL A — back to home"
          >
            AAMIL A
            <span className="site-header__brand-dot" aria-hidden="true" />
          </a>

          <nav className="site-header__nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`site-header__link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  data-sound="tap"
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="site-header__actions">
            <ThemeToggle />
            <button
              type="button"
              className="menu-toggle"
              onClick={menuOpen ? closeMenu : openMenu}
              aria-label={menuOpen ? 'Close menu' : 'Open full-screen menu'}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu"
            >
              <span className="menu-toggle__text" aria-hidden="true">
                {menuOpen ? 'CLOSE' : 'MENU'}
              </span>
              {menuOpen ? <Close width={18} height={18} /> : <Menu width={18} height={18} />}
            </button>
          </div>

          <span className="site-header__progress" aria-hidden="true" />
        </div>
      </header>

      <SideRail activeId={activeId} visible={scrolled} />

      <FullscreenMenu
        open={menuOpen}
        activeId={activeId}
        onClose={closeMenu}
        onNavigate={navigateFromMenu}
      />
    </>
  );
}

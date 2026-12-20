'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { ArrowUpRight, Close, Github, Linkedin, Mail } from '@/components/ui/Icons';
import { NAV_ITEMS, PROFILE } from '@/lib/profile';

type Props = {
  open: boolean;
  activeId: string;
  onClose: () => void;
  onNavigate: (href: string) => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function FullscreenMenu({ open, activeId, onClose, onNavigate }: Props) {
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null || element === document.activeElement,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (event.shiftKey) {
        if (current === first || !panel.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root.classList.add('menu-open');

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      root.classList.remove('menu-open');
      // Restore focus only if no new target took over (for example after navigation).
      if (previousFocus && document.contains(previousFocus) && document.activeElement === document.body) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open, handleKeyDown]);

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    onNavigate(href);
  };

  const itemTransition = (index: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.01 : 0.45, delay: reduced ? 0 : 0.08 + index * 0.035, ease: [0.22, 0.75, 0.25, 1] as const },
  });

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="menu"
          id="fullscreen-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.35, ease: 'easeOut' }}
        >
          <div className="menu__backdrop" aria-hidden="true">
            <span className="menu__orb menu__orb--a" />
            <span className="menu__orb menu__orb--b" />
            <span className="menu__watermark brand-name">AAMIL A</span>
          </div>

          <div className="menu__inner" ref={panelRef}>
            <div className="menu__top">
              <a
                href="#home"
                className="menu__brand brand-name"
                onClick={(event) => handleLink(event, '#home')}
                aria-label="AAMIL A — back to home"
              >
                AAMIL A
              </a>
              <div className="menu__top-actions">
                <span className="menu__top-label">THEME</span>
                <ThemeToggle />
                <button
                  ref={closeRef}
                  type="button"
                  className="menu__close"
                  onClick={onClose}
                  aria-label="Close menu"
                >
                  <span>CLOSE</span>
                  <Close width={18} height={18} />
                </button>
              </div>
            </div>

            <div className="menu__body">
              <nav className="menu__nav" aria-label="Menu">
                <p className="menu__eyebrow">EXPLORE THE PORTFOLIO</p>
                <ul className="menu__list">
                  {NAV_ITEMS.map((item, index) => {
                    const isActive = activeId === item.id;
                    return (
                      <motion.li key={item.id} className="menu__item" {...itemTransition(index)}>
                        <a
                          href={item.href}
                          className={`menu__link${isActive ? ' is-active' : ''}`}
                          onClick={(event) => handleLink(event, item.href)}
                          aria-current={isActive ? 'location' : undefined}
                        >
                          <span className="menu__index">{item.index}</span>
                          <span className="menu__link-label">{item.label}</span>
                          <span className="menu__arrow" aria-hidden="true">
                            <ArrowUpRight />
                          </span>
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              <motion.aside
                className="menu__aside"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0.01 : 0.5, delay: reduced ? 0 : 0.34, ease: [0.22, 0.75, 0.25, 1] }}
              >
                <div className="menu__aside-block">
                  <p className="menu__eyebrow">START A CONVERSATION</p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="menu__email"
                    onClick={(event) => {
                      event.preventDefault();
                      window.location.href = `mailto:${PROFILE.email}`;
                    }}
                  >
                    {PROFILE.email}
                    <ArrowUpRight />
                  </a>
                  <p className="menu__aside-text">
                    Have an idea, a question or a problem worth solving? Send a message.
                  </p>
                </div>

                <div className="menu__aside-block">
                  <p className="menu__eyebrow">FIND ME ONLINE</p>
                  <div className="menu__socials">
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile (opens in a new tab)"
                    >
                      <Github />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile (opens in a new tab)"
                    >
                      <Linkedin />
                      <span>LinkedIn</span>
                    </a>
                    <a href={`mailto:${PROFILE.email}`} aria-label={`Email ${PROFILE.email}`}>
                      <Mail />
                      <span>Email</span>
                    </a>
                  </div>
                </div>

                <div className="menu__aside-foot">
                  <span className="status-dot" aria-hidden="true" />
                  <span>COIMBATORE, INDIA · {PROFILE.philosophy}</span>
                </div>
              </motion.aside>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

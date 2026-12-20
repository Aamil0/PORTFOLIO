'use client';

import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowLeft, ArrowUpRight, Award, Close } from '@/components/ui/Icons';
import type { Certification } from '@/lib/certifications';

const FOCUSABLE =
  'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ViewerProps = {
  certificate: Certification | null;
  index: number;
  total: number;
  onClose: () => void;
};

type ImageStatus = 'loading' | 'loaded' | 'missing';

type Dimensions = {
  width: number;
  height: number;
};

type Fit = {
  width: number;
  height: number;
  frameWidth: number;
  frameHeight: number;
};

function Panel({
  certificate,
  index,
  total,
  onClose,
  reduced,
}: {
  certificate: Certification;
  index: number;
  total: number;
  onClose: () => void;
  reduced: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<ImageStatus>('loading');
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);
  const [fit, setFit] = useState<Fit | null>(null);

  // Lock the page, keep the exact scroll position and manage keyboard focus.
  useEffect(() => {
    const root = document.documentElement;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    root.classList.add('modal-open');

    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus({ preventScroll: true });
    }, 80);

    const onKeyDown = (event: KeyboardEvent) => {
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
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !panel.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      root.classList.remove('modal-open');
      window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' as ScrollBehavior });
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  // Probe the file first so missing images never show a broken-image icon.
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setDimensions(null);
    setFit(null);

    const src = certificate.image?.trim();
    if (!src) {
      setStatus('missing');
      return;
    }

    const probe = new window.Image();
    probe.decoding = 'async';
    probe.onload = () => {
      if (cancelled) return;
      const width = probe.naturalWidth;
      const height = probe.naturalHeight;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
        setStatus('loaded');
      } else {
        setStatus('missing');
      }
    };
    probe.onerror = () => {
      if (!cancelled) setStatus('missing');
    };
    probe.src = src;

    return () => {
      cancelled = true;
      probe.onload = null;
      probe.onerror = null;
    };
  }, [certificate.id, certificate.image]);

  // Scale the image proportionally into the space left inside the frame.
  useEffect(() => {
    if (status !== 'loaded' || !dimensions) {
      setFit(null);
      return;
    }
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;

    const measure = () => {
      const stageStyle = window.getComputedStyle(stage);
      const frameStyle = window.getComputedStyle(frame);
      const number = (value: string) => Number.parseFloat(value) || 0;

      const stagePadX = number(stageStyle.paddingLeft) + number(stageStyle.paddingRight);
      const stagePadY = number(stageStyle.paddingTop) + number(stageStyle.paddingBottom);
      const chromeX =
        number(frameStyle.paddingLeft) +
        number(frameStyle.paddingRight) +
        number(frameStyle.borderLeftWidth) +
        number(frameStyle.borderRightWidth);
      const chromeY =
        number(frameStyle.paddingTop) +
        number(frameStyle.paddingBottom) +
        number(frameStyle.borderTopWidth) +
        number(frameStyle.borderBottomWidth);

      const availableWidth = Math.max(1, stage.clientWidth - stagePadX - chromeX);
      const availableHeight = Math.max(1, stage.clientHeight - stagePadY - chromeY);
      const scale = Math.min(availableWidth / dimensions.width, availableHeight / dimensions.height);
      const width = Math.max(1, Math.floor(dimensions.width * scale));
      const height = Math.max(1, Math.floor(dimensions.height * scale));
      const next: Fit = {
        width,
        height,
        frameWidth: Math.round(width + chromeX),
        frameHeight: Math.round(height + chromeY),
      };

      setFit((previous) =>
        previous &&
        previous.width === next.width &&
        previous.height === next.height &&
        previous.frameWidth === next.frameWidth &&
        previous.frameHeight === next.frameHeight
          ? previous
          : next,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [status, dimensions, certificate.id]);

  const barVariants: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : -10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0.01 : 0.38, ease: [0.22, 0.75, 0.25, 1] },
    },
    exit: { opacity: 0, transition: { duration: reduced ? 0.01 : 0.18, ease: 'easeIn' } },
  };

  const frameVariants: Variants = {
    hidden: { opacity: 0, scale: reduced ? 1 : 0.94, y: reduced ? 0 : 14 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: reduced ? 0.01 : 0.46, ease: [0.22, 0.75, 0.25, 1] },
    },
    exit: {
      opacity: 0,
      scale: reduced ? 1 : 0.96,
      y: reduced ? 0 : 6,
      transition: { duration: reduced ? 0.01 : 0.22, ease: [0.4, 0, 1, 1] },
    },
  };

  const footerVariants: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0.01 : 0.4, delay: reduced ? 0 : 0.05, ease: [0.22, 0.75, 0.25, 1] },
    },
    exit: { opacity: 0, transition: { duration: reduced ? 0.01 : 0.18, ease: 'easeIn' } },
  };

  const frameStyle: CSSProperties | undefined =
    status === 'loaded' && fit
      ? { width: `${fit.frameWidth}px`, height: `${fit.frameHeight}px` }
      : undefined;

  const imageStyle: CSSProperties | undefined =
    status === 'loaded' && fit ? { width: `${fit.width}px`, height: `${fit.height}px` } : undefined;

  const closeOnStageClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <>
      <div className="cert-viewer__backdrop" onClick={onClose} aria-hidden="true" />

      <motion.div
        ref={panelRef}
        className="cert-viewer__shell"
        role="document"
        variants={{ hidden: {}, visible: {}, exit: {} }}
      >
        <motion.header className="cert-viewer__bar" variants={barVariants}>
          <button type="button" className="cert-viewer__back" onClick={onClose}>
            <ArrowLeft width={17} height={17} />
            <span>BACK TO CERTIFICATIONS</span>
          </button>
          <span className="cert-viewer__brand brand-name" aria-hidden="true">
            AAMIL A
          </span>
          <div className="cert-viewer__actions">
            <span className="cert-viewer__counter" aria-hidden="true">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button
              ref={closeRef}
              type="button"
              className="cert-viewer__close"
              onClick={onClose}
              aria-label="Close certificate viewer"
            >
              <Close width={19} height={19} />
            </button>
          </div>
        </motion.header>

        <div
          ref={stageRef}
          className="cert-viewer__stage"
          onClick={closeOnStageClick}
        >
          <span className="cert-viewer__halo" aria-hidden="true" />

          <motion.figure
            ref={frameRef}
            className="cert-viewer__frame"
            data-state={status}
            style={frameStyle}
            variants={frameVariants}
          >
            <div className="cert-viewer__media" aria-live="polite">
              {status === 'loaded' && dimensions ? (
                <motion.img
                  key={certificate.id}
                  className="cert-viewer__image"
                  src={certificate.image}
                  alt={`${certificate.title} certificate`}
                  width={dimensions.width}
                  height={dimensions.height}
                  style={imageStyle}
                  draggable={false}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0.01 : 0.35, delay: reduced ? 0 : 0.06 }}
                  onError={() => setStatus('missing')}
                />
              ) : null}

              {status === 'loading' ? (
                <div className="cert-viewer__state cert-viewer__loading" role="status">
                  <span className="spinner" aria-hidden="true" />
                  <span>Preparing certificate…</span>
                </div>
              ) : null}

              {status === 'missing' ? (
                <div className="cert-viewer__state cert-viewer__missing">
                  <span className="cert-viewer__state-icon" aria-hidden="true">
                    <Award width={24} height={24} />
                  </span>
                  <p className="cert-viewer__state-title">Certificate image coming soon</p>
                  <p className="cert-viewer__state-text">
                    This certificate image has not been uploaded yet. It will appear here as soon as
                    the file is added to the gallery.
                  </p>
                </div>
              ) : null}
            </div>
          </motion.figure>
        </div>

        <motion.footer className="cert-viewer__footer" variants={footerVariants}>
          <div className="cert-viewer__identity">
            <p className="cert-viewer__eyebrow">
              <span className="cert-viewer__dot" aria-hidden="true" />
              {certificate.issuer}
            </p>
            <h2 id="certificate-viewer-title" className="cert-viewer__title">
              {certificate.title}
            </h2>
            <p className="cert-viewer__focus">{certificate.focus}</p>
          </div>

          <div className="cert-viewer__side">
            {status === 'loaded' && dimensions ? (
              <span className="cert-viewer__dimensions">
                {dimensions.width} × {dimensions.height} px
              </span>
            ) : null}
            {certificate.verificationUrl ? (
              <a
                href={certificate.verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cert-viewer__verify"
                data-sound="tap"
              >
                Verify credential
                <ArrowUpRight width={15} height={15} />
              </a>
            ) : (
              <span className="cert-viewer__verify cert-viewer__verify--pending">
                <Award width={15} height={15} />
                Verification link to be added
              </span>
            )}
          </div>
        </motion.footer>
      </motion.div>
    </>
  );
}

/**
 * Full-screen certificate showcase. The parent owns the open certificate so
 * the exit animation can play before the overlay is removed.
 */
export function CertificateViewer({ certificate, index, total, onClose }: ViewerProps) {
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);

  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: reduced ? 0.01 : 0.36, ease: 'easeOut' } },
    exit: { opacity: 0, transition: { duration: reduced ? 0.01 : 0.26, ease: 'easeIn' } },
  };

  return (
    <AnimatePresence>
      {certificate ? (
        <motion.div
          key="certificate-viewer"
          className="cert-viewer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-viewer-title"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <Panel
            certificate={certificate}
            index={index}
            total={total}
            onClose={onClose}
            reduced={reduced}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

'use client';

import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Close,
  ExternalLink,
  Github,
  Layers,
} from '@/components/ui/Icons';
import {
  PROJECTS,
  getAdjacentProject,
  type Project,
  type ProjectId,
} from '@/lib/projects';

const ProjectDiagram = dynamic(
  () => import('@/components/projects/ProjectDiagram').then((module) => module.ProjectDiagram),
  {
    ssr: false,
    loading: () => (
      <div className="project-diagram project-diagram--loading glass">
        <span className="spinner" aria-hidden="true" />
        <span>Preparing the animated diagram…</span>
      </div>
    ),
  },
);

const FOCUSABLE =
  'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ModalProps = {
  project: Project | null;
  onClose: () => void;
  onNavigate: (id: ProjectId) => void;
};

function ModalPanel({
  project,
  onClose,
  onNavigate,
  reduced,
}: {
  project: Project;
  onClose: () => void;
  onNavigate: (id: ProjectId) => void;
  reduced: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  const previous = getAdjacentProject(project.id, -1);
  const next = getAdjacentProject(project.id, 1);

  // Reset the diagram step and scroll position when switching projects.
  useEffect(() => {
    setStep(0);
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = 0;
  }, [project.id]);

  // Scroll lock, initial focus, Escape and focus trap.
  useEffect(() => {
    const root = document.documentElement;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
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
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  return (
    <>
      <div
        className="project-modal__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        ref={panelRef}
        className="project-modal__panel"
        role="document"
        variants={{
          hidden: { opacity: 0, y: reduced ? 0 : 46, scale: reduced ? 1 : 0.98 },
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: reduced ? 0.01 : 0.5, ease: [0.22, 0.75, 0.25, 1] },
          },
          exit: {
            opacity: 0,
            y: reduced ? 0 : 24,
            scale: reduced ? 1 : 0.985,
            transition: { duration: reduced ? 0.01 : 0.28, ease: 'easeIn' },
          },
        }}
      >
        <header className="project-modal__bar">
          <button
            ref={closeRef}
            type="button"
            className="modal-back"
            onClick={onClose}
          >
            <ArrowLeft width={17} height={17} />
            <span>BACK TO WORK</span>
          </button>
          <span className="project-modal__brand brand-name" aria-hidden="true">
            AAMIL A
          </span>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <Close width={19} height={19} />
          </button>
        </header>

        <div className="project-modal__scroll" ref={scrollRef}>
          <div className="project-modal__content">
            <section className="modal-hero">
              <div className="modal-hero__meta">
                <span className="modal-hero__index">
                  PROJECT {project.index} / {String(PROJECTS.length).padStart(2, '0')}
                </span>
                <span className="modal-hero__category">{project.category}</span>
              </div>
              <h2 id="project-modal-title" className="modal-hero__title">
                {project.title}
              </h2>
              <p className="modal-hero__summary">{project.summary}</p>

              <div className="modal-hero__links">
                {project.github ? (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary btn--sm"
                    data-sound="tap"
                  >
                    <Github width={17} height={17} />
                    <span>View on GitHub</span>
                    <ArrowUpRight width={16} height={16} />
                  </a>
                ) : null}
                {project.demo ? (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary btn--sm"
                    data-sound="tap"
                  >
                    <ExternalLink width={16} height={16} />
                    <span>Open live demo</span>
                    <ArrowUpRight width={16} height={16} />
                  </a>
                ) : null}
                {!project.github && !project.demo ? (
                  <span className="modal-hero__link-note">
                    <Layers width={15} height={15} aria-hidden="true" />
                    A public code or demo link is not available for this project.
                  </span>
                ) : null}
              </div>
            </section>

            <div className="modal-layout">
              <div className="modal-main">
                <ProjectDiagram project={project} step={step} onStepChange={setStep} />

                <section className="modal-block">
                  <p className="modal-label">OVERVIEW</p>
                  <p className="modal-text modal-text--lead">{project.description}</p>
                </section>

                <div className="modal-two-col">
                  <section className="modal-block modal-block--card glass">
                    <p className="modal-label">THE PROBLEM</p>
                    <h3>What needed solving</h3>
                    <p>{project.problem}</p>
                  </section>
                  <section className="modal-block modal-block--card glass">
                    <p className="modal-label">THE SOLUTION</p>
                    <h3>How the system answers</h3>
                    <p>{project.solution}</p>
                  </section>
                </div>

                <section className="modal-block">
                  <p className="modal-label">MAIN FEATURES</p>
                  <h3>What it does</h3>
                  <ul className="modal-features">
                    {project.features.map((feature) => (
                      <li key={feature}>
                        <span className="modal-features__icon" aria-hidden="true">
                          <Check width={14} height={14} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </section>

                {project.note ? (
                  <aside className="modal-note">
                    <span className="modal-note__icon" aria-hidden="true">
                      <Alert width={18} height={18} />
                    </span>
                    <p>
                      <strong>Good to know.</strong> {project.note}
                    </p>
                  </aside>
                ) : null}
              </div>

              <aside className="modal-side" aria-label="Project details">
                <section className="modal-side-card glass">
                  <p className="modal-label">TECHNOLOGY STACK</p>
                  <ul className="modal-stack">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="modal-side-card glass">
                  <p className="modal-label">MY CONTRIBUTION</p>
                  <p className="modal-side-text">{project.contribution}</p>
                </section>

                <section className="modal-side-card glass">
                  <p className="modal-label">MORE PROJECTS</p>
                  <div className="modal-side-links">
                    {PROJECTS.filter((item) => item.id !== project.id).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="modal-side-link"
                        onClick={() => onNavigate(item.id)}
                      >
                        <span>{item.index}</span>
                        <strong>{item.shortTitle}</strong>
                        <ArrowUpRight width={15} height={15} />
                      </button>
                    ))}
                  </div>
                </section>
              </aside>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="modal-nav-btn"
                onClick={() => onNavigate(previous.id)}
              >
                <ArrowLeft width={18} height={18} />
                <span>
                  <small>PREVIOUS PROJECT</small>
                  <strong>
                    {previous.index} · {previous.shortTitle}
                  </strong>
                </span>
              </button>
              <button
                type="button"
                className="modal-nav-btn modal-nav-btn--next"
                onClick={() => onNavigate(next.id)}
              >
                <span>
                  <small>NEXT PROJECT</small>
                  <strong>
                    {next.index} · {next.shortTitle}
                  </strong>
                </span>
                <ArrowRight width={18} height={18} />
              </button>
            </footer>
          </div>
        </div>

        <span className="project-modal__progress" aria-hidden="true" />
      </motion.div>
    </>
  );
}

/**
 * Full-screen case-study viewer. The parent owns the open project and keeps
 * this component mounted inside a portal so exit animations can play.
 */
export function ProjectModal({ project, onClose, onNavigate }: ModalProps) {
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: reduced ? 0.01 : 0.35 } },
    exit: { opacity: 0, transition: { duration: reduced ? 0.01 : 0.3 } },
  };

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="project-modal"
          className="project-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <ModalPanel project={project} onClose={onClose} onNavigate={onNavigate} reduced={reduced} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

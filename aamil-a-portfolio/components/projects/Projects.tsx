'use client';

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAudio } from '@/components/audio/AudioProvider';
import { ProjectArtwork } from '@/components/projects/ProjectArtwork';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PROJECTS, parseProjectHash, type Project, type ProjectId } from '@/lib/projects';

const TOTAL = PROJECTS.length;
const SLIDE_MS = 560;

type CardPhase = 'enter' | 'active' | 'leave';

function ProjectCard({
  project,
  phase,
  onOpen,
}: {
  project: Project;
  phase: CardPhase;
  onOpen: (id: ProjectId) => void;
}) {
  const isLive = phase !== 'leave';
  return (
    <article
      className={`project-card glass project-card--${phase}${phase === 'active' ? ' is-active' : ''}`}
      aria-hidden={isLive ? undefined : true}
      aria-roledescription={isLive ? 'slide' : undefined}
      aria-label={isLive ? `${project.title} case study` : undefined}
      onClick={isLive ? () => onOpen(project.id) : undefined}
    >
      <span className="project-card__sheen" aria-hidden="true" />
      <div className="project-card__content">
        <div className="project-card__top">
          <span className="project-card__number">{project.index}</span>
          <span className="project-card__category">{project.categoryShort}</span>
          <span className="project-card__type">CASE STUDY</span>
        </div>

        <div className="project-card__heading">
          <h3 className="project-card__title">{project.title}</h3>
          <p className="project-card__category-full">{project.category}</p>
        </div>

        <p className="project-card__summary">{project.summary}</p>

        <ul className="project-card__stack" aria-label={`${project.shortTitle} technology stack`}>
          {project.stack.slice(0, 5).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="project-card__foot">
          <span className="project-card__meta">
            {project.steps.length} STEPS · UNIQUE 3D DIAGRAM
          </span>
          <button
            type="button"
            className="project-card__cta"
            tabIndex={isLive ? undefined : -1}
            onClick={(event) => {
              event.stopPropagation();
              if (isLive) onOpen(project.id);
            }}
            aria-label={`Open ${project.title} case study`}
          >
            <span>Open case study</span>
            <span className="project-card__cta-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div className="project-card__visual">
        <ProjectArtwork id={project.id} />
        <span className="project-card__visual-tag">
          <span className="status-dot" aria-hidden="true" />
          CASE STUDY / {project.index}
        </span>
      </div>
    </article>
  );
}

export function Projects() {
  const { play } = useAudio();
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduced = prefersReduced;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const [entering, setEntering] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [openId, setOpenId] = useState<ProjectId | null>(null);
  const openIdRef = useRef<ProjectId | null>(null);
  const pushedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lockRef = useRef(false);
  const enterTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(
    () => () => {
      if (enterTimerRef.current) window.clearTimeout(enterTimerRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    },
    [],
  );

  // URL hash + browser Back/Forward support. The gallery state stays mounted,
  // so closing a project restores the exact project that was open.
  useEffect(() => {
    const applyHash = () => {
      const nextId = parseProjectHash(window.location.hash);
      const previous = openIdRef.current;

      if (nextId) {
        const index = PROJECTS.findIndex((project) => project.id === nextId);
        if (index >= 0 && index !== activeRef.current) {
          setDirection(index > activeRef.current ? 1 : -1);
          activeRef.current = index;
          setActiveIndex(index);
        }
      }

      if (previous !== nextId) {
        if (!nextId && previous) play('projectClose');
        if (nextId && !previous) play('projectOpen');
        openIdRef.current = nextId;
        setOpenId(nextId);
      }

      if (!nextId) pushedRef.current = false;
    };

    applyHash();
    window.addEventListener('popstate', applyHash);
    window.addEventListener('hashchange', applyHash);
    return () => {
      window.removeEventListener('popstate', applyHash);
      window.removeEventListener('hashchange', applyHash);
    };
  }, [play]);

  const slideTo = useCallback(
    (index: number, withSound = true) => {
      const safe = Math.max(0, Math.min(TOTAL - 1, index));
      const from = activeRef.current;
      if (lockRef.current || safe === from) return;
      const dir: 1 | -1 = safe > from ? 1 : -1;
      const duration = reduced ? 60 : SLIDE_MS;
      lockRef.current = true;
      activeRef.current = safe;
      setDirection(dir);
      setLeavingIndex(from);
      setActiveIndex(safe);
      setEntering(true);
      if (enterTimerRef.current) window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = window.setTimeout(() => setEntering(false), reduced ? 0 : 30);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = window.setTimeout(
        () => {
          lockRef.current = false;
          setLeavingIndex(null);
        },
        duration + 40,
      );
      if (withSound) play('projectSelect');
    },
    [play, reduced],
  );

  const step = useCallback(
    (delta: 1 | -1) => {
      if (lockRef.current) return;
      slideTo(activeRef.current + delta);
    },
    [slideTo],
  );

  // Keyboard arrow navigation while the Projects section is on screen.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (openIdRef.current) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const visible = rect.top < vh * 0.75 && rect.bottom > vh * 0.25;
      if (!visible) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  const openProject = useCallback(
    (id: ProjectId) => {
      const index = PROJECTS.findIndex((project) => project.id === id);
      if (index >= 0 && index !== activeRef.current) {
        activeRef.current = index;
        setActiveIndex(index);
      }
      openIdRef.current = id;
      setOpenId(id);
      try {
        window.history.pushState(
          { ...(window.history.state ?? {}), projectModal: true },
          '',
          `#project/${id}`,
        );
        pushedRef.current = true;
      } catch {
        pushedRef.current = false;
      }
      play('projectOpen');
    },
    [play],
  );

  const closeProject = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
      return;
    }
    try {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      );
    } catch {
      // The modal still closes if history is unavailable.
    }
    if (openIdRef.current) play('projectClose');
    openIdRef.current = null;
    setOpenId(null);
  }, [play]);

  const navigateProject = useCallback(
    (id: ProjectId) => {
      const index = PROJECTS.findIndex((project) => project.id === id);
      if (index >= 0 && index !== activeRef.current) {
        setDirection(index > activeRef.current ? 1 : -1);
        activeRef.current = index;
        setActiveIndex(index);
      }
      openIdRef.current = id;
      setOpenId(id);
      try {
        window.history.replaceState(
          { ...(window.history.state ?? {}), projectModal: true },
          '',
          `#project/${id}`,
        );
      } catch {
        // Navigation still works without a URL update.
      }
      play('projectSelect');
    },
    [play],
  );

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    step(dx < 0 ? 1 : -1);
  };

  const activeProject = PROJECTS[activeIndex];
  const leavingProject =
    leavingIndex !== null && leavingIndex !== activeIndex ? PROJECTS[leavingIndex] : null;
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === TOTAL - 1;

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="section projects"
      aria-labelledby="projects-title"
    >
      <div className="container">
        <SectionHeading
          index="04"
          eyebrow="SELECTED PROJECTS"
          titleId="projects-title"
          title={
            <>
              FOUR PROJECTS.
              <br />
              FOUR PROBLEMS.
            </>
          }
          description="Four completed projects, each built around a real problem. Step through them one by one, then open any project to explore the full story and its own animated system diagram."
        />

        <div className="projects__toolbar">
          <div className="projects__tabs" role="group" aria-label="Choose a project">
            {PROJECTS.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  className={`project-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => slideTo(index, true)}
                  aria-pressed={isActive}
                >
                  <span className="project-tab__index">{project.index}</span>
                  <span className="project-tab__name">{project.shortTitle}</span>
                </button>
              );
            })}
          </div>

          <div className="projects__arrows" role="group" aria-label="Project navigation">
            <button
              type="button"
              className="projects__arrow"
              onClick={() => step(-1)}
              disabled={isFirst}
              aria-label="Previous project"
            >
              <ChevronLeft width={15} height={15} />
              <span>Prev</span>
            </button>
            <span className="projects__counter" aria-live="polite" aria-atomic="true">
              {String(activeIndex + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="projects__arrow"
              onClick={() => step(1)}
              disabled={isLast}
              aria-label="Next project"
            >
              <span>Next</span>
              <ChevronRight width={15} height={15} />
            </button>
          </div>
        </div>

        <div
          className="project-stage"
          data-direction={direction > 0 ? 'next' : 'prev'}
          role="group"
          aria-roledescription="slideshow"
          aria-label="Selected projects"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {leavingProject ? (
            <ProjectCard
              key={`leave-${leavingProject.id}`}
              project={leavingProject}
              phase="leave"
              onOpen={openProject}
            />
          ) : null}
          <ProjectCard
            key={activeProject.id}
            project={activeProject}
            phase={entering ? 'enter' : 'active'}
            onOpen={openProject}
          />
        </div>

        <div className="projects__below">
          <p className="projects__active-line" aria-live="polite">
            <span className="projects__active-dot" aria-hidden="true" />
            NOW VIEWING <strong>{activeProject.index}</strong> · {activeProject.title}
          </p>
          <p className="projects__hint">
            Open the project to read its case study. Use Prev / Next, the tabs, arrow keys, or swipe on touch screens.
          </p>
        </div>
      </div>

      {mounted
        ? createPortal(
            <ProjectModal
              project={openId ? PROJECTS.find((project) => project.id === openId) ?? null : null}
              onClose={closeProject}
              onNavigate={navigateProject}
            />,
            document.body,
          )
        : null}
    </section>
  );
}

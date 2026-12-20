'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SKILL_CATEGORIES } from '@/lib/skills';

const ORBIT_RADIUS = 36.5;

function nodePosition(index: number, count: number) {
  const angle = (-90 + (360 / count) * index) * (Math.PI / 180);
  return {
    x: 50 + ORBIT_RADIUS * Math.cos(angle),
    y: 50 + ORBIT_RADIUS * Math.sin(angle),
  };
}

export function Skills() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const totalSkills = useMemo(
    () => SKILL_CATEGORIES.reduce((sum, category) => sum + category.skills.length, 0),
    [],
  );
  const positions = useMemo(
    () => SKILL_CATEGORIES.map((_, index) => nodePosition(index, SKILL_CATEGORIES.length)),
    [],
  );
  const active = SKILL_CATEGORIES[activeIndex];

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeading
          index="03"
          eyebrow="TECHNICAL SKILLS"
          titleId="skills-title"
          title={
            <>
              A TOOLKIT BUILT
              <br />
              FOR CURIOSITY.
            </>
          }
          description="I am comfortable working with these technologies. No invented scores or percentages — just the tools I use to explore ideas, experiment and build."
        />

        <div className="skills__grid">
          <div className="skills__orbit-card glass">
            <div className="skills__orbit-head">
              <span>THE CONSTELLATION</span>
              <span>
                {String(SKILL_CATEGORIES.length).padStart(2, '0')} CATEGORIES / {totalSkills} TOOLS
              </span>
            </div>

            <div className="skill-orbit" role="group" aria-label="Skill categories">
              <svg
                className="skill-orbit__svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <circle className="skill-orbit__circle" cx="50" cy="50" r={ORBIT_RADIUS} />
                {positions.map((position, index) => (
                  <line
                    key={SKILL_CATEGORIES[index].id}
                    x1="50"
                    y1="50"
                    x2={position.x}
                    y2={position.y}
                    className={`skill-orbit__line${index === activeIndex ? ' is-active' : ''}`}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>

              <div className="skill-orbit__core" aria-hidden="true">
                <span className="skill-orbit__core-name brand-name">AAMIL A</span>
                <span className="skill-orbit__core-sub">TOOLKIT</span>
                <span className="skill-orbit__core-ring" />
              </div>

              {SKILL_CATEGORIES.map((category, index) => {
                const position = positions[index];
                const isActive = index === activeIndex;
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`skill-orbit__node${isActive ? ' is-active' : ''}`}
                    style={{ left: `${position.x}%`, top: `${position.y}%` }}
                    onClick={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    aria-label={`${category.name}, ${category.skills.length} tools`}
                    data-sound="tap"
                  >
                    <span className="skill-orbit__node-dot" aria-hidden="true" />
                    <span className="skill-orbit__node-label">
                      {category.shortName}
                      <small>{category.skills.length} tools</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="skills__orbit-hint">
              Select a node to explore a category. Hover, click or use Tab and Enter.
            </p>
          </div>

          <div className="skills__panel glass" aria-live="polite">
            <div className="skills__panel-top">
              <span className="skills__panel-index">
                {String(activeIndex + 1).padStart(2, '0')} / {String(SKILL_CATEGORIES.length).padStart(2, '0')}
              </span>
              <span className="skills__panel-category">{active.name}</span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
                transition={{ duration: reduced ? 0.01 : 0.28, ease: 'easeOut' }}
              >
                <h3 className="skills__panel-title">{active.tagline}</h3>
                <p className="skills__panel-summary">{active.summary}</p>

                <ul className="skills__tiles" aria-label={`${active.name} skills`}>
                  {active.skills.map((skill, index) => (
                    <li key={skill.name} className="skill-tile">
                      <span className="skill-tile__mark" aria-hidden="true">
                        {skill.mark}
                      </span>
                      <span className="skill-tile__name">{skill.name}</span>
                      <span className="skill-tile__index" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="skills__panel-foot">
              <span className="status-dot" aria-hidden="true" />
              <span>Comfortable with these tools. Always adding more.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

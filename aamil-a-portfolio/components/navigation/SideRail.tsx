'use client';

import { NAV_ITEMS } from '@/lib/profile';

export function SideRail({ activeId, visible }: { activeId: string; visible: boolean }) {
  return (
    <nav
      className={`side-rail${visible ? ' is-visible' : ''}`}
      aria-label="Section navigation"
      aria-hidden={!visible}
    >
      <span className="side-rail__line" aria-hidden="true" />
      <ul className="side-rail__list">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={item.href}
                className={`side-rail__item${isActive ? ' is-active' : ''}`}
                aria-label={`Go to ${item.label}`}
                aria-current={isActive ? 'location' : undefined}
                tabIndex={visible ? 0 : -1}
                data-sound="tap"
              >
                <span className="side-rail__label">{item.label}</span>
                <span className="side-rail__dot" aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

import type { ReactNode } from 'react';

type SectionHeadingProps = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  titleId: string;
  description?: ReactNode;
  align?: 'split' | 'stack';
  className?: string;
};

export function SectionHeading({
  index,
  eyebrow,
  title,
  titleId,
  description,
  align = 'split',
  className = '',
}: SectionHeadingProps) {
  return (
    <header className={`section-heading section-heading--${align} ${className}`.trim()}>
      <div className="section-heading__meta">
        <span className="section-heading__index">{index}</span>
        <span className="section-heading__line" aria-hidden="true" />
        <span className="section-heading__eyebrow">{eyebrow}</span>
      </div>
      <div className="section-heading__main">
        <h2 id={titleId} className="section-heading__title">
          {title}
        </h2>
        {description ? <p className="section-heading__desc">{description}</p> : null}
      </div>
    </header>
  );
}

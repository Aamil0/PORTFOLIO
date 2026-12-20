import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BEYOND_PILLARS } from '@/lib/content';

export function Beyond() {
  return (
    <section id="beyond" className="section beyond" aria-labelledby="beyond-title">
      <div className="container">
        <SectionHeading
          index="05"
          eyebrow="BEYOND THE CODE"
          titleId="beyond-title"
          title={
            <>
              BEYOND
              <br />
              THE CODE.
            </>
          }
          description="The same curiosity that shapes my code shows up in how I lead, speak and keep going."
        />

        <div className="beyond__grid">
          {BEYOND_PILLARS.map((pillar, index) => (
            <Reveal
              key={pillar.title}
              delay={0.06 + index * 0.05}
              className={`beyond__cell beyond__cell--${pillar.title.toLowerCase()}`}
            >
              <article className="beyond__card glass">
                <div className="beyond__card-top">
                  <span className="beyond__card-index">{pillar.index}</span>
                  <span className="beyond__card-label">{pillar.label}</span>
                </div>
                <h3>{pillar.title}</h3>
                <p className="beyond__card-desc">{pillar.description}</p>
                <ul className="beyond__points">
                  {pillar.points.map((point) => (
                    <li key={point}>
                      <span className="beyond__bullet" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

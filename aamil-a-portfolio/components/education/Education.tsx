import { Reveal } from '@/components/animations/Reveal';
import { GraduationCap } from '@/components/ui/Icons';

export function Education() {
  return (
    <section id="education" className="section education" aria-labelledby="education-title">
      <div className="container">
        <Reveal>
          <div className="education__card glass">
            <div className="education__head">
              <div>
                <p className="eyebrow">
                  <span className="education__eyebrow-index">EDU / 01</span>
                  ACADEMIC BASE
                </p>
                <h2 id="education-title" className="education__title">
                  LEARNING WITH
                  <br />
                  DIRECTION.
                </h2>
              </div>
              <p className="education__intro">
                A formal foundation in artificial intelligence and data science, built alongside
                hands-on projects and constant experimentation.
              </p>
            </div>

            <div className="education__timeline">
              <div className="education__rail" aria-hidden="true">
                <span className="education__rail-dot" />
                <span className="education__rail-line" />
                <span className="education__rail-label">CURRENTLY</span>
              </div>

              <div className="education__entry">
                <span className="education__index">01</span>
                <div className="education__main">
                  <p className="education__kicker">B.TECH · FIRST YEAR</p>
                  <h3 className="education__degree">Artificial Intelligence and Data Science</h3>
                  <p className="education__institution">
                    <strong>KPRIET</strong>
                    <span>Department of Artificial Intelligence and Data Science</span>
                  </p>
                  <div className="education__tags" aria-label="Education details">
                    <span>Artificial Intelligence</span>
                    <span>Data Science</span>
                    <span>First year</span>
                  </div>
                </div>
                <div className="education__status" aria-label="Current academic year: first year">
                  <GraduationCap width={24} height={24} />
                  <span>
                    FIRST YEAR
                    <small>CURRENTLY PURSUING</small>
                  </span>
                </div>
              </div>
            </div>

            <p className="education__note">
              Currently in the first year of the degree. Graduation dates, grades and academic
              achievements are not listed because they are not yet available.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

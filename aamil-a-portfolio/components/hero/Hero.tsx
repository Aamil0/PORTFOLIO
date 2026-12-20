import { HeroVisual } from '@/components/hero/HeroVisual';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from '@/components/ui/Icons';
import { PROFILE } from '@/lib/profile';

export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-name">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="status-dot" aria-hidden="true" />
            <span>COIMBATORE, INDIA</span>
            <span className="hero__eyebrow-rule" aria-hidden="true" />
            <span>PORTFOLIO / 2026</span>
          </p>

          <h1 id="hero-name" className="hero__name brand-name">
            AAMIL A
          </h1>

          <p className="hero__role">A MULTIDISCIPLINARY DEVELOPER</p>

          <p className="hero__tagline">“Obsessed with building things that matter.”</p>

          <p className="hero__lede">{PROFILE.description}</p>

          <div className="hero__actions">
            <a href="#projects" className="btn btn--primary" data-sound="tap">
              <span>Explore projects</span>
              <ArrowDown width={17} height={17} />
            </a>
            <a href="#contact" className="btn btn--ghost" data-sound="tap">
              <span>Get in touch</span>
              <ArrowUpRight width={17} height={17} />
            </a>
          </div>

          <div className="hero__foot">
            <div className="hero__socials" aria-label="Profile links">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-link"
                aria-label="GitHub profile (opens in a new tab)"
                data-sound="tap"
              >
                <Github />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-link"
                aria-label="LinkedIn profile (opens in a new tab)"
                data-sound="tap"
              >
                <Linkedin />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="icon-link"
                aria-label={`Email ${PROFILE.email}`}
                data-sound="tap"
              >
                <Mail />
              </a>
            </div>
            <p className="hero__status">
              <span className="hero__status-key">BASED IN</span>
              <span>Coimbatore, Tamil Nadu, India</span>
            </p>
          </div>
        </div>

        <div className="hero__visual">
          <HeroVisual />
        </div>
      </div>

      <a href="#skills" className="hero__scroll" aria-label="Scroll to the Skills section">
        <span className="hero__scroll-text">SCROLL TO EXPLORE</span>
        <span className="hero__scroll-track" aria-hidden="true">
          <i />
        </span>
      </a>
    </section>
  );
}

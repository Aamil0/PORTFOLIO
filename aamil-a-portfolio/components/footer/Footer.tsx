import { ArrowUpRight, Github, Linkedin, Mail } from '@/components/ui/Icons';
import { NAV_ITEMS, PROFILE } from '@/lib/profile';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand-wrap">
          <a href="#home" className="site-footer__brand brand-name" data-sound="tap">
            AAMIL A
            <span className="site-footer__brand-dot" aria-hidden="true" />
          </a>
          <p>{PROFILE.taglineSentence}</p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={item.href} data-sound="tap">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-footer__socials">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in a new tab)"
            className="icon-link"
            data-sound="tap"
          >
            <Github width={17} height={17} />
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile (opens in a new tab)"
            className="icon-link"
            data-sound="tap"
          >
            <Linkedin width={17} height={17} />
          </a>
          <a href={`mailto:${PROFILE.email}`} aria-label={`Email ${PROFILE.email}`} className="icon-link" data-sound="tap">
            <Mail width={17} height={17} />
          </a>
          <a href="#home" className="site-footer__top" data-sound="tap">
            BACK TO TOP
            <ArrowUpRight width={14} height={14} />
          </a>
        </div>

        <div className="site-footer__bottom">
          <p>© 2026 AAMIL A · Coimbatore, India</p>
          <p>Built with curiosity, care and a lot of iteration.</p>
        </div>
      </div>
    </footer>
  );
}

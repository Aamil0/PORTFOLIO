import { ContactForm } from '@/components/contact/ContactForm';
import { ResumeCard } from '@/components/contact/ResumeCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArrowUpRight, Github, Linkedin, Mail, MapPin } from '@/components/ui/Icons';
import { PROFILE } from '@/lib/profile';

export function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionHeading
          index="07"
          eyebrow="CONTACT"
          titleId="contact-title"
          align="stack"
          title={
            <>
              LET&apos;S BUILD
              <br />
              SOMETHING MEANINGFUL.
            </>
          }
          description="Have an idea, a question or a problem worth solving? I would like to hear about it. Send a message through the form or reach me directly."
        />

        <div className="contact__grid">
          <div className="contact__info">
            <a
              href={`mailto:${PROFILE.email}`}
              className="contact__email"
              data-sound="tap"
            >
              <span className="contact__email-label">EMAIL ME DIRECTLY</span>
              <span className="contact__email-value">
                {PROFILE.email}
                <ArrowUpRight width={26} height={26} />
              </span>
            </a>

            <div className="contact__channels">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-channel glass"
                data-sound="tap"
              >
                <span className="contact-channel__icon" aria-hidden="true">
                  <Linkedin width={18} height={18} />
                </span>
                <span className="contact-channel__copy">
                  <small>LINKEDIN</small>
                  <strong>Aamil A</strong>
                </span>
                <ArrowUpRight width={16} height={16} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-channel glass"
                data-sound="tap"
              >
                <span className="contact-channel__icon" aria-hidden="true">
                  <Github width={18} height={18} />
                </span>
                <span className="contact-channel__copy">
                  <small>GITHUB</small>
                  <strong>@Aamil0</strong>
                </span>
                <ArrowUpRight width={16} height={16} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>

              <div className="contact-channel glass contact-channel--static">
                <span className="contact-channel__icon" aria-hidden="true">
                  <MapPin width={18} height={18} />
                </span>
                <span className="contact-channel__copy">
                  <small>LOCATION</small>
                  <strong>Coimbatore, India</strong>
                </span>
              </div>

              <a href={`mailto:${PROFILE.email}`} className="contact-channel glass" data-sound="tap">
                <span className="contact-channel__icon" aria-hidden="true">
                  <Mail width={18} height={18} />
                </span>
                <span className="contact-channel__copy">
                  <small>EMAIL</small>
                  <strong>{PROFILE.email}</strong>
                </span>
                <ArrowUpRight width={16} height={16} aria-hidden="true" />
              </a>
            </div>

            <ResumeCard />
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  );
}

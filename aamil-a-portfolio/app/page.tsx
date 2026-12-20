import { Beyond } from '@/components/beyond/Beyond';
import { Certifications } from '@/components/certifications/Certifications';
import { Contact } from '@/components/contact/Contact';
import { Education } from '@/components/education/Education';
import { Footer } from '@/components/footer/Footer';
import { GitHubShowcase } from '@/components/github/GitHubShowcase';
import { Hero } from '@/components/hero/Hero';
import { Navigation } from '@/components/navigation/Navigation';
import { Projects } from '@/components/projects/Projects';
import { Skills } from '@/components/skills/Skills';

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Skills />
        <Projects />
        <GitHubShowcase />
        <Beyond />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

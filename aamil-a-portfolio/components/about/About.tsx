import { PersonaBoard } from '@/components/about/PersonaBoard';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading
          index="02"
          eyebrow="ABOUT ME"
          titleId="about-title"
          title={
            <>
              MORE THAN
              <br />
              JUST CODE.
            </>
          }
          description="A developer is more than a list of languages. These are the parts of me that shape the work."
        />
        <PersonaBoard />
      </div>
    </section>
  );
}

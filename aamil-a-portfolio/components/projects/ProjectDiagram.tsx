'use client';

import { useTheme, type Theme } from '@/components/theme/ThemeProvider';
import { CropDocDiagram } from '@/components/projects/diagrams/CropDocDiagram';
import { HerSafeDiagram } from '@/components/projects/diagrams/HerSafeDiagram';
import { PoseCamDiagram } from '@/components/projects/diagrams/PoseCamDiagram';
import { WeatherDiagram } from '@/components/projects/diagrams/WeatherDiagram';
import type { Project, ProjectId } from '@/lib/projects';

function DiagramForProject({
  id,
  step,
  theme,
}: {
  id: ProjectId;
  step: number;
  theme: Theme;
}) {
  switch (id) {
    case 'pose-cam':
      return <PoseCamDiagram step={step} theme={theme} />;
    case 'weather-anomaly':
      return <WeatherDiagram step={step} theme={theme} />;
    case 'hersafe':
      return <HerSafeDiagram step={step} theme={theme} />;
    case 'cropdoc':
      return <CropDocDiagram step={step} theme={theme} />;
    default:
      return null;
  }
}

type Props = {
  project: Project;
  step: number;
  onStepChange: (step: number) => void;
};

export function ProjectDiagram({ project, step, onStepChange }: Props) {
  const { theme } = useTheme();
  const activeStep = Math.min(project.steps.length - 1, Math.max(0, step));
  const current = project.steps[activeStep];

  return (
    <section className="project-diagram glass" aria-label={`${project.title} animated technical diagram`}>
      <div className="project-diagram__head">
        <p className="modal-label">ANIMATED SYSTEM DIAGRAM</p>
        <span className="project-diagram__badge">
          <span className="status-dot" aria-hidden="true" />
          INTERACTIVE · STEP {String(activeStep + 1).padStart(2, '0')} / {String(project.steps.length).padStart(2, '0')}
        </span>
      </div>

      <div className="project-diagram__stage">
        <DiagramForProject id={project.id} step={activeStep} theme={theme} />

        <div className="project-diagram__legend" aria-hidden="true">
          {project.steps.map((item, index) => (
            <span key={item.title} className={index === activeStep ? 'is-active' : ''}>
              <i>{String(index + 1).padStart(2, '0')}</i>
              {item.title}
            </span>
          ))}
        </div>
      </div>

      <div className="project-diagram__steps" role="group" aria-label="Diagram steps">
        {project.steps.map((item, index) => {
          const isActive = index === activeStep;
          return (
            <button
              key={item.title}
              type="button"
              className={`diagram-step${isActive ? ' is-active' : ''}`}
              onClick={() => onStepChange(index)}
              aria-pressed={isActive}
              data-sound="tap"
            >
              <span className="diagram-step__num">{String(index + 1).padStart(2, '0')}</span>
              <span className="diagram-step__label">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="project-diagram__explain" aria-live="polite">
        <span className="diagram-explain__num" aria-hidden="true">
          {String(activeStep + 1).padStart(2, '0')}
        </span>
        <div>
          <h4>{current.title}</h4>
          <p>{current.description}</p>
        </div>
      </div>
    </section>
  );
}

import { Download } from '@/components/ui/Icons';
import { PROFILE } from '@/lib/profile';

/**
 * Resume placeholder. When PROFILE.resumeUrl is set (for example "/resume.pdf"
 * with the PDF placed in /public), this becomes a real download link.
 */
export function ResumeCard() {
  const resumeUrl = PROFILE.resumeUrl;
  const isReady = Boolean(resumeUrl);

  return (
    <div className="resume glass">
      <span className="resume__icon" aria-hidden="true">
        <Download width={20} height={20} />
      </span>
      <div className="resume__copy">
        <p className="eyebrow">RESUME</p>
        <h3>{isReady ? 'Take the resume with you.' : 'Resume coming soon.'}</h3>
        <p>
          {isReady
            ? 'A current PDF with education, skills and selected projects.'
            : 'The resume PDF is still being prepared. The download button will start working here as soon as the file is ready.'}
        </p>
      </div>
      {isReady && resumeUrl ? (
        <a
          href={resumeUrl}
          download
          className="btn btn--primary btn--sm resume__action"
          data-sound="tap"
        >
          <Download width={16} height={16} />
          <span>Download PDF</span>
        </a>
      ) : (
        <button
          type="button"
          className="btn btn--disabled btn--sm resume__action"
          disabled
          aria-disabled="true"
          title="The resume will be available soon"
        >
          <Download width={16} height={16} />
          <span>Coming soon</span>
        </button>
      )}
    </div>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Reveal } from '@/components/animations/Reveal';
import { useAudio } from '@/components/audio/AudioProvider';
import { CertificateViewer } from '@/components/certifications/CertificateViewer';
import { ArrowUpRight, Award } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CERTIFICATIONS, type Certification } from '@/lib/certifications';

function handleTilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType && event.pointerType !== 'mouse') return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  element.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
  element.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`);
  element.style.setProperty('--glow-x', `${((x + 0.5) * 100).toFixed(1)}%`);
  element.style.setProperty('--glow-y', `${((y + 0.5) * 100).toFixed(1)}%`);
}

function resetTilt(event: PointerEvent<HTMLElement>) {
  const element = event.currentTarget;
  element.style.setProperty('--tilt-y', '0deg');
  element.style.setProperty('--tilt-x', '0deg');
}

function CredentialMeta({ certification }: { certification: Certification }) {
  const hasLink = Boolean(certification.verificationUrl);
  const detail =
    certification.credentialId || certification.issueDate
      ? [certification.credentialId ? `ID ${certification.credentialId}` : null, certification.issueDate]
          .filter(Boolean)
          .join(' · ')
      : 'Credential ID and date to be added';

  return (
    <div className="cert-card__foot">
      {hasLink ? (
        <a
          href={certification.verificationUrl ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="cert-card__verify"
          data-sound="tap"
        >
          Verify credential
          <ArrowUpRight width={15} height={15} />
        </a>
      ) : (
        <span className="cert-card__verify cert-card__verify--pending">
          <Award width={15} height={15} />
          Verification link to be added
        </span>
      )}
      <span className="cert-card__meta">{detail}</span>
    </div>
  );
}

export function Certifications() {
  const { play } = useAudio();
  const onMove = useCallback((event: PointerEvent<HTMLElement>) => handleTilt(event), []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const activeIdRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openCertificate = useCallback(
    (id: string) => {
      if (activeIdRef.current) return;
      activeIdRef.current = id;
      setActiveId(id);
      play('projectOpen');
    },
    [play],
  );

  const closeCertificate = useCallback(() => {
    if (!activeIdRef.current) return;
    activeIdRef.current = null;
    setActiveId(null);
    play('projectClose');
  }, [play]);

  const activeIndex = activeId
    ? CERTIFICATIONS.findIndex((certificate) => certificate.id === activeId)
    : -1;
  const activeCertificate = activeIndex >= 0 ? CERTIFICATIONS[activeIndex] : null;

  return (
    <section id="certifications" className="section certifications" aria-labelledby="certs-title">
      <div className="container">
        <SectionHeading
          index="06"
          eyebrow="CERTIFICATIONS"
          titleId="certs-title"
          title={
            <>
              PROOF OF
              <br />
              THE PRACTICE.
            </>
          }
          description="Structured learning that backs up the work. Click any card to view its certificate image. Only confirmed certifications are listed here, and missing details are marked for later."
        />

        <div className="certs__grid">
          {CERTIFICATIONS.map((certification, index) => (
            <Reveal
              key={certification.id}
              delay={index * 0.04}
              className={`certs__cell certs__cell--${certification.size ?? 'md'}`}
            >
              <article
                className={`cert-card glass${certification.pendingDetails ? ' cert-card--pending' : ''}`}
                onPointerMove={onMove}
                onPointerLeave={resetTilt}
              >
                <span className="cert-card__glow" aria-hidden="true" />
                <button
                  type="button"
                  className="cert-card__open"
                  onClick={() => openCertificate(certification.id)}
                  aria-label={`View ${certification.title} certificate image`}
                  data-sound="tap"
                />

                <div className="cert-card__top">
                  <span className="cert-card__index">
                    CERT / {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="cert-card__top-actions">
                    <span className={`cert-card__badge${certification.pendingDetails ? ' is-pending' : ''}`}>
                      {certification.pendingDetails ? 'Details pending' : 'Certification'}
                    </span>
                    <span className="cert-card__open-cue" aria-hidden="true">
                      <ArrowUpRight width={14} height={14} />
                    </span>
                  </span>
                </div>

                <div className="cert-card__body">
                  <span className="cert-card__mark" aria-hidden="true">
                    {certification.mark}
                  </span>
                  <div>
                    <p className="cert-card__issuer">{certification.issuer}</p>
                    <h3 className="cert-card__title">{certification.title}</h3>
                    {certification.pendingDetails && certification.pendingLabel ? (
                      <p className="cert-card__pending">{certification.pendingLabel}</p>
                    ) : null}
                    <p className="cert-card__focus">{certification.focus}</p>
                  </div>
                </div>

                <CredentialMeta certification={certification} />
              </article>
            </Reveal>
          ))}
        </div>

        <p className="certs__note">
          <Award width={15} height={15} aria-hidden="true" />
          Verification links, credential IDs and dates are placeholders until the real details are
          added. No credentials or results are invented.
        </p>
      </div>

      {mounted
        ? createPortal(
            <CertificateViewer
              certificate={activeCertificate}
              index={activeIndex}
              total={CERTIFICATIONS.length}
              onClose={closeCertificate}
            />,
            document.body,
          )
        : null}
    </section>
  );
}

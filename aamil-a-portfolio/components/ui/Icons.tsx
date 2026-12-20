import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const strokeProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: 'false' as const,
};

export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  );
}

export function ArrowLeft(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M20 12H4" />
      <path d="m10 18-6-6 6-6" />
    </svg>
  );
}

export function ArrowDown(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M12 4v16" />
      <path d="m6 14 6 6 6-6" />
    </svg>
  );
}

export function Menu(props: IconProps) {
  return (
    <svg {...strokeProps} width={20} height={20} {...props}>
      <path d="M4 8h16" />
      <path d="M4 16h10" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...strokeProps} width={20} height={20} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function Sun(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function Moon(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M20.5 14.2A8.4 8.4 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function Download(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5 4.5-4.5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function Star(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" width={14} height={14} {...props}>
      <path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9L6.6 20l1-6.1-4.4-4.3 6.1-.9L12 3.2Z" />
    </svg>
  );
}

export function ExternalLink(props: IconProps) {
  return (
    <svg {...strokeProps} width={16} height={16} {...props}>
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m5 12.5 4.2 4.2L19 7" />
    </svg>
  );
}

export function Alert(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M12 4 3.5 19h17L12 4Z" />
      <path d="M12 10v4" />
      <path d="M12 16.8v.2" />
    </svg>
  );
}

export function ChevronLeft(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m14.5 6-6 6 6 6" />
    </svg>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m9.5 6 6 6-6 6" />
    </svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  );
}

export function Layers(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

export function Code(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m8.5 8-4 4 4 4" />
      <path d="m15.5 8 4 4-4 4" />
      <path d="m13.5 5-3 14" />
    </svg>
  );
}

export function MapPin(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function GraduationCap(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m2.5 9 9.5-5 9.5 5-9.5 5L2.5 9Z" />
      <path d="M6.5 11v5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5" />
      <path d="M21.5 9v6" />
    </svg>
  );
}

export function Award(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.5 13.5-1.5 7 5-2.6 5 2.6-1.5-7" />
    </svg>
  );
}

export function Sparkle(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M12 3c.5 5.2 3.8 8.5 9 9-5.2.5-8.5 3.8-9 9-.5-5.2-3.8-8.5-9-9 5.2-.5 8.5-3.8 9-9Z" />
    </svg>
  );
}

export function Refresh(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6.1 8.2A7 7 0 0 1 19.5 11M17.9 15.8A7 7 0 0 1 4.5 13" />
    </svg>
  );
}

export function SkipForward(props: IconProps) {
  return (
    <svg {...strokeProps} width={18} height={18} {...props}>
      <path d="m5 6 9 6-9 6V6Z" />
      <path d="M19 6v12" />
    </svg>
  );
}

export function Github(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" width={18} height={18} {...props}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.53 9.53 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export function Linkedin(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" width={18} height={18} {...props}>
      <path d="M6.94 8.5v11.25H3.4V8.5h3.54ZM5.17 3.1a2.06 2.06 0 1 1 0 4.12 2.06 2.06 0 0 1 0-4.12ZM20.6 13.47v6.28h-3.53v-5.87c0-1.47-.53-2.48-1.85-2.48-1.01 0-1.61.68-1.88 1.34-.1.23-.12.56-.12.89v6.12H9.69s.05-9.93 0-10.96h3.53v1.55c.47-.72 1.3-1.75 3.18-1.75 2.32 0 4.2 1.52 4.2 4.88Z" />
    </svg>
  );
}

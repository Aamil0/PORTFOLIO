export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://your-site-name.netlify.app'
).replace(/\/$/, '');

export const PROFILE = {
  name: 'AAMIL A',
  displayName: 'Aamil A',
  role: 'A MULTIDISCIPLINARY DEVELOPER',
  roleTitle: 'Multidisciplinary Developer',
  location: 'Coimbatore, India',
  tagline: 'OBSESSED WITH BUILDING THINGS THAT MATTER.',
  taglineSentence: 'Obsessed with building things that matter.',
  philosophy: 'Curiosity drives me. Obsession defines me.',
  description:
    "I'm a multidisciplinary developer driven by curiosity, creativity and a passion for building meaningful technology. I enjoy exploring ideas, experimenting with new technologies and transforming problems into practical solutions.",
  email: 'aamil8.ab@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aamil-a-830544431/',
  github: 'https://github.com/Aamil0',
  githubUsername: 'Aamil0',
  /**
   * Resume placeholder.
   * When the real PDF is ready, put it in /public (for example /resume.pdf)
   * and change this value to "/resume.pdf". The download button will switch
   * from "coming soon" to a real download automatically.
   */
  resumeUrl: null as string | null,
} as const;

export type NavItem = {
  id: string;
  label: string;
  href: string;
  index: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home', index: '01' },
  { id: 'skills', label: 'Skills', href: '#skills', index: '02' },
  { id: 'projects', label: 'Projects', href: '#projects', index: '03' },
  { id: 'beyond', label: 'Beyond the Code', href: '#beyond', index: '04' },
  { id: 'certifications', label: 'Certifications', href: '#certifications', index: '05' },
  { id: 'contact', label: 'Contact', href: '#contact', index: '06' },
];

import type { Metadata, Viewport } from 'next';
import { Manrope, Space_Grotesk } from 'next/font/google';
import './globals.css';
import '../styles/base.css';
import '../styles/navigation.css';
import '../styles/sections.css';
import '../styles/content.css';
import '../styles/contact.css';
import '../styles/projects.css';
import '../styles/modal.css';
import '../styles/certifications.css';
import { AmbientBackground } from '@/components/background/AmbientBackground';
import { MinimalCursor } from '@/components/cursor/MinimalCursor';
import { IntroUnlockScreen } from '@/components/intro/IntroUnlockScreen';
import { AppProviders } from '@/components/providers/AppProviders';
import { PROFILE, SITE_URL } from '@/lib/profile';

const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['500', '600', '700'],
  display: 'swap',
});

const bodyFont = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const title = 'AAMIL A | Multidisciplinary Developer';
const description =
  'Explore the portfolio of Aamil A, a multidisciplinary developer from Coimbatore interested in software engineering, artificial intelligence, creative development and building meaningful technology.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: '%s | AAMIL A',
  },
  description,
  applicationName: 'AAMIL A — Portfolio',
  authors: [{ name: 'Aamil A' }],
  creator: 'Aamil A',
  publisher: 'Aamil A',
  category: 'technology',
  keywords: [
    'Aamil A',
    'AAMIL A',
    'Multidisciplinary Developer',
    'Coimbatore',
    'Portfolio',
    'Creative Developer',
    'Artificial Intelligence',
    'Data Science',
    'Web Development',
    'KPRIET',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'AAMIL A',
    title,
    description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AAMIL A — Multidisciplinary Developer. Obsessed with building things that matter.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050505',
  colorScheme: 'dark light',
};

// Runs before first paint: restores theme without a flash and flags whether
// the one-time intro should be skipped (seen this session).
const bootstrapScript = `
(function () {
  try {
    var root = document.documentElement;
    var theme = 'dark';
    try {
      var savedTheme = localStorage.getItem('aamil-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    } catch (error) {}
    root.dataset.theme = theme;

    var skipIntro = false;
    try {
      if (sessionStorage.getItem('aamil-intro-seen') === '1') skipIntro = true;
    } catch (error) {}
    try {
      if (new URLSearchParams(window.location.search).get('intro') === 'off') skipIntro = true;
    } catch (error) {}
    root.dataset.intro = skipIntro ? 'skip' : 'show';
    if (!skipIntro) root.classList.add('intro-active');
  } catch (error) {
    document.documentElement.dataset.intro = 'show';
  }
})();
`;

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.displayName,
  alternateName: PROFILE.name,
  jobTitle: PROFILE.roleTitle,
  description: PROFILE.description,
  email: `mailto:${PROFILE.email}`,
  url: SITE_URL,
  image: `${SITE_URL}/og-image.png`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Coimbatore',
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN',
  },
  sameAs: [PROFILE.linkedin, PROFILE.github],
  knowsAbout: [
    'Software Engineering',
    'Artificial Intelligence',
    'Data Science',
    'Web Development',
    'C',
    'C++',
    'Python',
    'Java',
    'JavaScript',
    'TypeScript',
    'React',
    'Next.js',
    'Tailwind CSS',
    'Node.js',
    'Express.js',
    'REST APIs',
    'MySQL',
    'MongoDB',
    'PostgreSQL',
    'Firebase',
    'Git',
    'GitHub',
    'AWS',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${displayFont.variable} ${bodyFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
        <noscript>
          <style>{`.intro-unlock{display:none!important}html.intro-active{overflow:auto!important}`}</style>
        </noscript>
      </head>
      <body>
        <AppProviders>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <AmbientBackground />
          <IntroUnlockScreen />
          <MinimalCursor />
          {children}
        </AppProviders>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}

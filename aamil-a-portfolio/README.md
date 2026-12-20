# AAMIL A — Personal Portfolio

A cinematic, production-ready portfolio for **Aamil A**, a multidisciplinary developer from Coimbatore, India. Built with Next.js (App Router), TypeScript, React Three Fiber, Framer Motion, Web Audio API and handcrafted CSS.

## Highlights

- **Unlock intro** with a centred name, subtitle and interactive lock; click to unlock reveals the portfolio through a circular opening. Shown once per browser session.
- **Minimal black cursor** with a short, thin crimson trailing line. It follows the pointer closely, fades when the pointer stops or leaves, and stays off on touch screens. The native cursor is hidden only while the custom cursor is active.
- **Four-layer animated background**: pointer-reactive flowing canvas (paths + wind particles), WebGL flowing fabric, floating geometric objects and ambient glass lighting. Paused off-screen.
- **Stacked 3D project gallery** with four original vector artworks, pointer tilt, sheen, keyboard tabs, arrows and swipe. Each project opens a full-screen case study with its own interactive 3D diagram.
- **Sound design** synthesized live with the Web Audio API. Slow ambient music and sound effects play by default. There are no sound controls. If the browser blocks autoplay, sound starts at the first interaction.
- **Dark and light themes** with an independent light palette. Dark is the default; choice persists.
- **Live GitHub section** using the official GitHub REST API with validation, caching, loading, error and empty states that never break the page.
- **Contact form** with client + server validation, honeypot, timestamp check, rate limiting and honest success/error states.
- **Resume placeholder** ready for a real PDF.
- SEO metadata, Open Graph image, JSON-LD, sitemap, robots.txt, favicons and reduced-motion support.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, Turbopack build) |
| Language | TypeScript 5 |
| UI | React 19.3.1 |
| Styling | Handcrafted CSS custom properties + imported Tailwind CSS v4 preflight |
| Animation | Framer Motion 15 |
| 3D | Three.js 0.187 + `@react-three/fiber` 9 |
| Audio | Web Audio API (no audio files) |
| Email | Resend REST API via a server-only route |
| Hosting | Netlify (`@netlify/plugin-nextjs`) |

## Getting started

Requirements: Node.js 22 or later and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Without any environment variables the site works. The contact form shows an explicit “email delivery is not configured” message with a direct email link instead of pretending to send. The GitHub section uses the public API (rate-limited, with a clear error state and retry).

## Environment variables

Copy `.env.example` to `.env.local` (local) or add these in Netlify.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public site origin used for canonical URLs, sitemap, Open Graph and JSON-LD. Example: `https://your-site-name.netlify.app`. |
| `RESEND_API_KEY` | For email | Server-only Resend API key. |
| `CONTACT_FROM_EMAIL` | For email | Verified sender in Resend, e.g. `portfolio@yourdomain.com`. `onboarding@resend.dev` only delivers to the Resend account owner. |
| `CONTACT_TO_EMAIL` | No | Inbox that receives contact messages. Defaults to `aamil8.ab@gmail.com`. |
| `GITHUB_USERNAME` | No | Defaults to `Aamil0`. |
| `GITHUB_TOKEN` | No | Optional server-only token for a higher GitHub API rate limit. A fine-grained read-only public token is enough. |

No secret is exposed to the browser; only `NEXT_PUBLIC_SITE_URL` is public.

### Contact email setup (Resend)

1. Create a Resend account and an API key.
2. Verify a sending domain in Resend, or use `onboarding@resend.dev` for testing (it can only send to the account owner's email).
3. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` locally and in Netlify.
4. Submit the form. The route returns success only after Resend accepts the message. Validation and delivery failures return clear error codes; the UI never shows a fake success state.

`POST /api/contact` checks same-origin requests, a 16 KB body limit, field lengths, email format, a hidden honeypot field, a minimum fill time of 1.8 seconds, and allows 5 submissions per 10 minutes per IP (in-memory, best-effort on serverless).

## Netlify deployment

`netlify.toml` is included:

- Build command: `npm run build`
- Publish directory: `.next`
- Plugin: `@netlify/plugin-nextjs`
- Node version: 22
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`)

Steps:

1. Push the project to a Git repository.
2. In Netlify, choose **Add new site → Import an existing project** and select the repository.
3. Keep the detected build settings from `netlify.toml`.
4. Add environment variables (at minimum `NEXT_PUBLIC_SITE_URL`, plus Resend keys for a working form and optionally `GITHUB_TOKEN`).
5. Deploy, then set `NEXT_PUBLIC_SITE_URL` to the final URL and redeploy if it changed.
6. Verify `/api/contact` in production after adding the Resend keys.

Do not use Netlify Forms; the contact form posts to the Next.js route.

## Updating content

- **Resume**: put the PDF at `public/resume.pdf`, then set `resumeUrl: '/resume.pdf'` in `lib/profile.ts`. The placeholder card becomes a real download automatically.
- **Certifications**: edit `lib/certifications.ts`. Each entry has an `image` path such as `/images/certifications/aws-cloud-practitioner.jpg`. Put the matching image file in `public/images/certifications/` with the same name, or change the `image` path in that one file. Missing files show a clean "Certificate image coming soon" message in the viewer. Extra images can go in `public/images/certifications/additional-certificates/`. Missing credential IDs, dates and verification URLs are intentionally shown as pending. Add a verification URL only when it is genuine.
- **Project stacks and notes**: edit `lib/projects.ts`. Only CROPDOC's public repository exists, so only CROPDOC shows a GitHub link. Add `demo` URLs only when a live demo is available.
- **Site URL**: `NEXT_PUBLIC_SITE_URL` in `.env.local` / Netlify. `lib/profile.ts` falls back to a placeholder.
- **Contact links**: `lib/profile.ts`.

## Scripts

```bash
npm run dev        # local dev server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # TypeScript check (tsc --noEmit)
```

## Project structure

```
app/                 layout, page, API routes, metadata, sitemap, robots
components/
  audio/             Web Audio engine provider
  background/        canvas paths, WebGL fabric, ambient layers
  cursor/            minimal black dot cursor with crimson trail
  hero/              hero copy + 3D visual
  intro/             unlock intro
  navigation/        floating header, side rail, full-screen menu
  projects/          slideshow, modal, vector art, 4 unique diagrams
  certifications/    certification cards and full-screen certificate viewer
  ...
lib/                 profile, projects, skills, content, certifications, github, audio, hooks
public/              favicon data lives in app/, og-image.png, images/certifications/
styles/              base, navigation, sections, content, contact, projects, modal, certifications
```

## Notes and limits

- Contact delivery needs real Resend credentials. Without them the API responds `503 EMAIL_NOT_CONFIGURED`.
- GitHub contribution history needs the GraphQL API with a token; it is not fabricated. The section shows public profile stats, featured and discovered repositories, and recent public events when the API supplies them.
- Synthesized sound effects and ambient music are generated in the browser and start on page load. If autoplay is blocked, they start at the first user gesture.
- No model accuracy figures, awards, grades, credential IDs or dates have been invented for any project or certification.

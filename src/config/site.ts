/**
 * Central site configuration.
 *
 * Every personal / site-specific value (name, domain, usernames, share URLs)
 * lives here so the rest of the code never hard-codes them. It is imported by
 * the app code and by `vite.config.ts`, which injects the values into
 * `index.html` at build time (`%SITE_*%` placeholders).
 */
export const siteConfig = {
  name: 'Ilham Ramadhan',
  title: 'Ilham Ramadhan | Web Developer & Portfolio',
  jobTitle: 'Web Developer',
  url: 'https://ilramdhan.dev',
  defaultLocale: 'en',
  locales: ['en', 'id'],
  description:
    "Ilham Ramadhan's personal portfolio — showcasing projects, skills, certifications, and blog posts on web development, design, and technology.",
  /** Fallback description used by `useDocumentMeta` when a page provides none. */
  metaDescription:
    "Ilham Ramadhan's personal portfolio website showcasing projects, skills, and blog posts.",
  ogDescription:
    'Showcasing projects, skills, certifications, and blog posts on web development, design, and technology.',
  /** No-JS fallback Open Graph image in index.html: 1200x630 (scripts/generate-og.mjs). Pages use ogImageUrl. */
  ogDefaultImage: '/og.png',
  githubUsername: 'ilramdhan',
  /** Source repository; the footer version links to its GitHub Releases. */
  repoUrl: 'https://github.com/ilramdhan/ilramdhan.dev',
  /** Public WakaTime share JSON endpoints (Share -> Embeddable Charts). */
  wakatime: {
    languagesUrl:
      'https://wakatime.com/share/@ilramadhan/e5668821-74bc-46bf-8dc6-40ab8a343531.json',
    activityUrl: 'https://wakatime.com/share/@ilramadhan/3f350fd7-49e3-461a-a309-d820c7e93717.json',
  },
  /** Profile URLs used for JSON-LD `sameAs` (to be verified in T-38). */
  social: {
    github: 'https://github.com/ilramadhan',
    linkedin: 'https://linkedin.com/in/ilramadhan',
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Absolute URL for a site-relative path. */
export const absoluteUrl = (path = '/') => new URL(path, siteConfig.url).toString();

/** Per-page 1200x630 PNG from api/og.ts; the params are the content, so the URL is cache-safe. */
export const ogImageUrl = (p: { title: string; eyebrow: string }) =>
  absoluteUrl(`/api/og?${new URLSearchParams(p)}`);

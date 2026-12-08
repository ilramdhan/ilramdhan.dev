// Relative on purpose: also bundled into the Vercel function (api/), which ignores tsconfig paths.
import { absoluteUrl, ogImageUrl, siteConfig } from '../../config/site';
import { alternatesFor, OG_LOCALE, splitLocale } from '../../i18n/locale';

export type JsonLdNode = Record<string, unknown>;

export interface SeoProps {
  /** Page title; rendered as `<title> | <site name>`. Omit for the site default title. */
  title?: string;
  description?: string;
  /** Site-relative path used for the canonical URL. Defaults to the current location. */
  path?: string;
  /**
   * Small label above the title on the generated og image (api/og.ts), e.g. "Blog". When set,
   * the image shows `title`; otherwise it shows the page title as eyebrow over the description.
   */
  eyebrow?: string;
  /** Open Graph type. */
  type?: 'website' | 'article';
  /** Adds `noindex` and drops the canonical (login, admin, 404). */
  noindex?: boolean;
  /** Structured data (schema.org) for the page; built by `json-ld.ts`. */
  jsonLd?: JsonLdNode[];
}

/**
 * Everything `<Seo>` writes to `<head>`, as plain data. Later tasks extend this single
 * description (OG image variants in T-36, JSON-LD in T-38) instead of adding new tags
 * from individual pages.
 */
export interface HeadDescriptor {
  title: string;
  /** `[attribute, key, content]`, e.g. `['name', 'description', '...']`. */
  meta: Array<['name' | 'property', string, string]>;
  /** Canonical URL, or `null` for no canonical. */
  canonical: string | null;
  /** `<link rel="alternate" hreflang>` targets (every language version + x-default). */
  alternates: Array<{ hreflang: string; href: string }>;
  /** `<html lang>`. */
  lang: string;
  /** `<script type="application/ld+json">` payloads. */
  jsonLd: JsonLdNode[];
}

export function buildHead(props: SeoProps, pathname: string): HeadDescriptor {
  const title = props.title ? `${props.title} | ${siteConfig.name}` : siteConfig.title;
  const description = props.description || siteConfig.metaDescription;
  const canonical = props.noindex ? null : absoluteUrl(props.path ?? pathname);
  const image = ogImageUrl(
    props.eyebrow
      ? { eyebrow: props.eyebrow, title: props.title || siteConfig.name }
      : props.title
        ? { eyebrow: props.title, title: description }
        : { eyebrow: siteConfig.jobTitle, title: siteConfig.name },
  );
  const meta: HeadDescriptor['meta'] = [
    ['name', 'robots', props.noindex ? 'noindex, nofollow' : 'index, follow'],
    ['name', 'description', description],
    ['name', 'title', title],
    ['property', 'og:type', props.type ?? 'website'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', image],
    ['property', 'og:image:secure_url', image],
    ['property', 'og:site_name', siteConfig.name],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ];
  const { locale } = splitLocale(pathname);
  meta.push(['property', 'og:locale', OG_LOCALE[locale]]);
  for (const other of ['en', 'id'] as const) {
    if (other !== locale) meta.push(['property', 'og:locale:alternate', OG_LOCALE[other]]);
  }
  if (canonical) {
    meta.push(['property', 'og:url', canonical], ['name', 'twitter:url', canonical]);
  }
  const alternates = props.noindex
    ? []
    : alternatesFor(props.path ?? pathname).map((a) => ({
        hreflang: a.hreflang,
        href: absoluteUrl(a.path),
      }));
  return {
    title,
    meta,
    canonical,
    alternates,
    lang: locale,
    // Pages pass jsonLd only under import.meta.env.SSR, so the builders stay out of client JS.
    // No env check here: this also runs in the Vercel function (api/), where import.meta.env is undefined.
    jsonLd: props.jsonLd ?? [],
  };
}

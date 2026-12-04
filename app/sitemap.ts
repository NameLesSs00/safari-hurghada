import type { MetadataRoute } from "next";
import { getApiUrl, getLanguageHeaders } from "@/src/shared/config/api";
import { defaultLocale, locales, type AppLocale } from "@/src/i18n/locales";
import { generateTripSlug, generateSlug } from "@/src/features/tours/utils/slugify";

export const revalidate = 3600;

const BASE_URL = "https://safarihurghada.net";
const PAGE_SIZE = 100;
const MAX_PAGES = 50;

function buildLocalizedUrl(path: string, locale: AppLocale): string {
  const normalizedPath = path === "/" ? "" : path;
  if (locale === defaultLocale) {
    return `${BASE_URL}${normalizedPath}` || BASE_URL;
  }
  return `${BASE_URL}/${locale}${normalizedPath}`;
}

function buildAlternates(path: string): MetadataRoute.Sitemap[number]["alternates"] | undefined {
  if (locales.length <= 1) return undefined;
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = buildLocalizedUrl(path, locale);
  }
  return { languages };
}

async function fetchAllPaginated<T>(
  endpoint: string,
  locale: AppLocale,
): Promise<T[]> {
  const allItems: T[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    try {
      const params = new URLSearchParams({
        PageNumber: page.toString(),
        PageSize: PAGE_SIZE.toString(),
      });
      const res = await fetch(getApiUrl(`${endpoint}?${params}`), {
        headers: getLanguageHeaders(locale),
        next: { revalidate: 3600 },
      });

      if (!res.ok) break;

      const json = await res.json();
      const items = json?.data;
      if (!Array.isArray(items) || items.length === 0) break;

      allItems.push(...items);

      if (items.length < PAGE_SIZE) break;
    } catch {
      // Fallback if API is offline during build or request
      break;
    }
  }

  return allItems;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPaths: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/trips", changeFrequency: "daily", priority: 0.9 },
    { path: "/destinations", changeFrequency: "weekly", priority: 0.8 },
    { path: "/blogs", changeFrequency: "daily", priority: 0.8 },
    { path: "/gallery", changeFrequency: "weekly", priority: 0.7 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact-us", changeFrequency: "monthly", priority: 0.7 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.6 },
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.flatMap(
    ({ path, changeFrequency, priority }) =>
      locales.map((locale) => ({
        url: buildLocalizedUrl(path, locale),
        lastModified: now,
        changeFrequency,
        priority,
        alternates: buildAlternates(path),
      })),
  );

  const trips = await fetchAllPaginated<{
    id: number;
    name: string;
    isActive?: boolean;
    createdAt?: string;
  }>("/api/Trips", defaultLocale);

  const tripRoutes: MetadataRoute.Sitemap = trips
    .filter((trip) => trip.isActive !== false && trip.id && trip.name)
    .flatMap((trip) => {
      const path = `/trips/${generateTripSlug(trip.id, trip.name)}`;
      const lastModified = trip.createdAt ? new Date(trip.createdAt) : now;
      return locales.map((locale) => ({
        url: buildLocalizedUrl(path, locale),
        lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        alternates: buildAlternates(path),
      }));
    });

  const blogs = await fetchAllPaginated<{
    id: number;
    title: string;
    createdAt?: string;
  }>("/api/Blogs", defaultLocale);

  const blogRoutes: MetadataRoute.Sitemap = blogs
    .filter((blog) => blog.id && blog.title)
    .flatMap((blog) => {
      const path = `/blogs/${generateSlug(blog.id, blog.title)}`;
      const lastModified = blog.createdAt ? new Date(blog.createdAt) : now;
      return locales.map((locale) => ({
        url: buildLocalizedUrl(path, locale),
        lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        alternates: buildAlternates(path),
      }));
    });

  return [...staticRoutes, ...tripRoutes, ...blogRoutes];
}


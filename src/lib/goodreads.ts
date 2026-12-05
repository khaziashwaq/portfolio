/*
 * Goodreads now requires sign-in for shelf lists and shelf RSS feeds
 * (/review/list_rss/... returns 404 for every account). The public profile
 * page is still readable and exposes shelf counts plus the "favorite books"
 * grid, so we read those instead. Cached for 6 hours.
 */
const USER_ID = "162685763";
export const PROFILE_URL = `https://www.goodreads.com/user/show/${USER_ID}`;

export interface Book {
  title: string;
  author: string;
  cover: string;
  link: string;
}

function decodeEntities(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function parseCounts(html: string) {
  const counts: Record<string, number> = {};
  const re = /userShowPageShelfListItem"[^>]*href="[^"]*shelf=([\w-]+)"[^>]*>\s*[^(<]*\((\d+)\)/g;
  for (const m of html.matchAll(re)) counts[m[1]] = Number(m[2]);
  return {
    currentlyReading: counts["currently-reading"] ?? 0,
    read: counts["read"] ?? 0,
    toRead: counts["to-read"] ?? 0,
  };
}

function parseFavorites(html: string): Book[] {
  const start = html.indexOf('id="featured_shelf"');
  if (start === -1) return [];
  const block = html.slice(start, start + 20_000);
  const re = /<a href="(\/book\/show\/[^"]+)"[^>]*>\s*<img alt="([^"]+)"[^>]*src="([^"]+)"/g;

  return [...block.matchAll(re)].map(([, href, alt, src]) => {
    const text = decodeEntities(alt);
    const split = text.lastIndexOf(" by ");
    return {
      title: split > 0 ? text.slice(0, split) : text,
      author: split > 0 ? text.slice(split + 4) : "",
      // Thumbnails carry a size suffix like `._SY75_`; strip it for the full cover.
      cover: src.replace(/\._S[XY]\d+_(?=\.\w+$)/, ""),
      link: `https://www.goodreads.com${href}`,
    };
  });
}

export interface Library {
  counts: ReturnType<typeof parseCounts>;
  favorites: Book[];
}

export async function getLibrary(): Promise<Library | null> {
  try {
    const res = await fetch(PROFILE_URL, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-site/1.0)" },
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const favorites = parseFavorites(html);
    const counts = parseCounts(html);
    if (!favorites.length && !counts.read) return null;
    return { counts, favorites };
  } catch {
    return null;
  }
}

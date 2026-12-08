/**
 * A repository's languages, as GitHub's sidebar shows them. Fetched on the
 * server: once at build time for the static page (fresh on every deploy), and
 * remembered for an hour in dev so reloads don't spend the API's rate limit.
 * Any failure returns null and the page simply leaves the bar out.
 */

/** GitHub's own colours for these languages (github-linguist, languages.yml). */
const COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  CSS: "#663399",
  HTML: "#e34c26",
  SCSS: "#c6538c",
  Shell: "#89e051",
  PLpgSQL: "#336790",
  Java: "#b07219",
  Go: "#00ADD8",
  Dockerfile: "#384d54",
};

export type Language = { name: string; share: number; color: string | null };

const HOUR = 60 * 60 * 1000;
const memo = new Map<string, { at: number; value: Language[] | null }>();

export async function repoLanguages(repoUrl: string): Promise<Language[] | null> {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)\/?$/.exec(repoUrl);
  if (!match) return null;
  const repo = `${match[1]}/${match[2]}`;
  const hit = memo.get(repo);
  if (hit && Date.now() - hit.at < HOUR) return hit.value;

  let value: Language[] | null = null;
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/repos/${repo}/languages`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const bytes = (await res.json()) as Record<string, number>;
      const total = Object.values(bytes).reduce((sum, n) => sum + n, 0);
      if (total > 0) {
        value = Object.entries(bytes)
          .sort((a, b) => b[1] - a[1])
          .map(([name, n]) => ({ name, share: n / total, color: COLORS[name] ?? null }));
      }
    }
  } catch {
    // Offline, rate-limited or slow: no bar.
  }
  memo.set(repo, { at: Date.now(), value });
  return value;
}

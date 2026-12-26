import { execSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Facts about this build, read once on the server when the page is rendered
 * (at build time for the static homepage). Nothing here is made up: if the
 * commit can't be read, it is left out.
 */

/** Short commit hash: Vercel's build variable, else the local git HEAD. */
export function buildCommit(): string | null {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromVercel) return fromVercel.slice(0, 7);
  try {
    const sha = execSync("git rev-parse --short=7 HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    return /^[0-9a-f]{7}$/.test(sha) ? sha : null;
  } catch {
    return null;
  }
}

/** Branch being built: Vercel's build variable, else the local git branch. */
export function buildBranch(): string | null {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_REF;
  if (fromVercel) return fromVercel;
  try {
    const ref = execSync("git rev-parse --abbrev-ref HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    // "HEAD" means a detached checkout: there is no branch to name.
    return ref && ref !== "HEAD" ? ref : null;
  } catch {
    return null;
  }
}

/** Size of a file in public/, the way Postman shows a response: "89.7 KB". */
export function publicFileSize(path: string): string | null {
  try {
    const bytes = statSync(join(process.cwd(), "public", path)).size;
    return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
  } catch {
    return null;
  }
}

/** URL of a file in public/, or null when it isn't there (yet). */
export function publicFileUrl(path: string): string | null {
  return existsSync(join(process.cwd(), "public", path)) ? `/${path}` : null;
}

/** The build date in Pune, e.g. "8 Dec 2026". */
export function buildDate(): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

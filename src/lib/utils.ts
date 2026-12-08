import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** A link's address without the scheme, "www." or a trailing slash, as people write it. */
export function shortUrl(href: string) {
  const u = new URL(href)
  return (u.host.replace(/^www\./, "") + u.pathname).replace(/\/$/, "")
}

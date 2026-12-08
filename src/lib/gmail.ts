/** Gmail's web app. Its compose screen takes the draft as query parameters. */
export const GMAIL = "https://mail.google.com/mail/";

/**
 * A link that opens a new Gmail message to `to`, with the subject and body
 * filled in when given. The parameters keep the order a form would send them
 * in (view, fs, to, su, body), so a link and a submitted form match exactly.
 */
export function gmailCompose(to: string, draft: { su?: string; body?: string } = {}) {
  const params = new URLSearchParams({ view: "cm", fs: "1", to });
  if (draft.su !== undefined) params.set("su", draft.su);
  if (draft.body !== undefined) params.set("body", draft.body);
  return `${GMAIL}?${params}`;
}

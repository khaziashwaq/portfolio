"use client";

import { useId, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { GMAIL, gmailCompose } from "@/lib/gmail";

/**
 * A Postman-style request builder that drafts an email to me in Gmail.
 *
 * It is a plain GET form: Gmail's compose URL takes the draft as query
 * parameters (view=cm, fs=1, to, su, body), so Send opens Gmail in a new tab
 * with the address, subject and message already filled in, with or without
 * JavaScript. The URL bar shows exactly what will be requested: it is built
 * from the same fields, in the same order, with the same encoding as the form.
 *
 * It is drawn as the main pane of the contact window (an address bar, then a
 * params table), not as a card of its own.
 */
export function EmailComposer({ to }: { to: string }) {
  const id = useId();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  // Forms submit line breaks as CRLF, so the preview does too.
  const url = gmailCompose(to, { su: subject, body: body.replace(/\r?\n/g, "\r\n") });

  const cols = "grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 px-3 sm:grid-cols-[3.25rem_minmax(0,1fr)_7rem]";
  const key = "py-2.5 font-mono text-xs font-semibold";
  const desc = "hidden py-2.5 font-mono text-xs text-ink-3 sm:block";
  const field =
    "w-full min-w-0 rounded-[3px] bg-transparent px-2 py-2 text-base outline-none placeholder:text-ink-3 focus-visible:bg-paper focus-visible:ring-2 focus-visible:ring-select";

  return (
    <form
      action={GMAIL}
      method="get"
      target="_blank"
      aria-labelledby={`${id}-title`}
      className="mt-8 max-w-2xl"
    >
      <h3 id={`${id}-title`} className="sr-only">
        Write me an email (opens Gmail in a new tab)
      </h3>
      {/* Fixed parameters first: the form sends fields in document order. */}
      <input type="hidden" name="view" value="cm" />
      <input type="hidden" name="fs" value="1" />
      <input type="hidden" name="to" value={to} />

      {/* Address bar: method, URL, Send */}
      <div className="flex items-stretch gap-2">
        <div
          aria-hidden="true"
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[4px] border-[1.5px] border-ink/30 bg-paper px-3 font-mono text-xs"
        >
          <span className="font-semibold text-run">GET</span>
          <span className="h-4 w-px shrink-0 bg-ink/20" />
          <span className="truncate text-ink-2" data-request-url>
            {url}
          </span>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] bg-select px-4 font-semibold text-on-select transition-opacity hover:opacity-90"
        >
          Send
          <SendHorizontal className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Params table */}
      <p
        aria-hidden="true"
        className="mt-6 w-fit border-b-2 border-signal pb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]"
      >
        Params
      </p>
      <div className="overflow-hidden rounded-[4px] border-[1.5px] border-ink/20">
        <div
          aria-hidden="true"
          className={`${cols} bg-paper py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3`}
        >
          <span>Key</span>
          <span className="px-2">Value</span>
          <span className="hidden sm:block">Description</span>
        </div>

        <div className={`${cols} items-start border-t border-ink/15`}>
          <span className={key}>
            to<span className="sr-only"> (recipient):</span>
          </span>
          <span className="min-w-0 break-all px-2 py-2.5 font-mono text-sm font-semibold">{to}</span>
          <span aria-hidden="true" className={desc}>
            Recipient
          </span>
        </div>

        <div className={`${cols} items-start border-t border-ink/15`}>
          <label htmlFor={`${id}-su`} className={key}>
            su<span className="sr-only"> (subject)</span>
          </label>
          <input
            id={`${id}-su`}
            name="su"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            autoComplete="off"
            className={field}
          />
          <span aria-hidden="true" className={desc}>
            Subject
          </span>
        </div>

        <div className={`${cols} items-start border-t border-ink/15`}>
          <label htmlFor={`${id}-body`} className={key}>
            body<span className="sr-only"> (message)</span>
          </label>
          <textarea
            id={`${id}-body`}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Hi Ashwaq, …"
            rows={4}
            className={`${field} resize-y`}
          />
          <span aria-hidden="true" className={desc}>
            Message
          </span>
        </div>
      </div>
    </form>
  );
}

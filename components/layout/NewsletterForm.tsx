"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity() || busy) return;
    setBusy(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Newsletter signup is unavailable.");
      setEmail(""); setConsent(false); setNotice("You’re subscribed to SOOSHII emails.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Newsletter signup is unavailable."); }
    finally { setBusy(false); }
  }

  return <><form onSubmit={submit} className="mt-4 max-w-lg">
    <div className="flex items-stretch gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Email address for newsletter</span><input type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => { setEmail(event.target.value); setNotice(""); }} placeholder="you@domain.com" inputMode="email" className="min-h-11 w-full rounded-none border border-white bg-white px-4 py-2 font-body text-body-md text-ink-black focus:outline-none" /></label><button type="submit" disabled={busy} className="min-h-11 rounded-full bg-acid-lime px-5 py-2 text-label-lg uppercase text-ink-black transition-colors hover:bg-hot-pink disabled:opacity-60">{busy ? "Joining…" : "Join"}</button></div>
    <label className="mt-3 flex items-start gap-2 text-body-md text-white/70"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} required className="mt-1 accent-acid-lime" /><span>I agree to receive marketing emails from SOOSHII.</span></label>
    <p className="mt-2 text-body-md text-white/70">You can unsubscribe at any time. Read our <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-acid-lime">Privacy Policy</Link>.</p>
  </form>{error && <p role="alert" className="mt-2 text-body-md text-hot-pink">{error}</p>}{notice && <p role="status" className="mt-2 text-body-md text-acid-lime">{notice}</p>}</>;
}

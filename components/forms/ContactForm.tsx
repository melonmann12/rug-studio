"use client";

import { useState, type FormEvent } from "react";

const field = "w-full border border-light-outline-variant bg-white px-3 py-3 font-body text-body-md focus:border-electric-blue focus:outline-none";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || busy) return;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Message delivery is unavailable. Please try again.");
      form.reset();
      setNotice("Thanks for reaching out. Your message has been sent.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Message delivery is unavailable. Please try again."); }
    finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="space-y-5 max-w-[700px]">
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="font-body text-label-lg uppercase block">Full name<input name="name" required minLength={2} maxLength={100} className={`${field} mt-2`} autoComplete="name" /></label>
      <label className="font-body text-label-lg uppercase block">Email address<input name="email" type="email" required maxLength={254} className={`${field} mt-2`} autoComplete="email" /></label>
    </div>
    <label className="font-body text-label-lg uppercase block">Inquiry subject<select name="subject" required defaultValue="" className={`${field} mt-2`}><option value="" disabled>Choose a subject</option><option>Product question</option><option>Order question</option><option>Custom rugs</option><option>Other</option></select></label>
    <label className="font-body text-label-lg uppercase block">Message<textarea name="message" required minLength={10} maxLength={5000} rows={6} className={`${field} mt-2`} /></label>
    <div className="absolute -left-[10000px]" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    {error && <p role="alert" className="font-body text-body-md text-light-tertiary">{error}</p>}
    <button type="submit" disabled={busy} className="bg-acid-lime text-ink-black border border-ink-black px-6 py-3 font-body text-label-lg uppercase disabled:opacity-60">{busy ? "Sending…" : "Send message"}</button>
    {notice && <p role="status" className="font-body text-body-md border-l-4 border-acid-lime pl-3">{notice}</p>}
  </form>;
}

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity() || !email.trim()) return;
    setNotice("Development preview: your address was not subscribed or saved. Newsletter service is not connected.");
  }

  return <>
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-gutter-sm mt-gutter-lg max-w-md">
      <label className="flex-1 min-w-0"><span className="sr-only">Email address for newsletter</span>
        <input type="email" required autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setNotice(""); }} placeholder="Enter your email" inputMode="email" className="w-full bg-dark-surface-container text-warm-cream placeholder-dark-on-surface-variant border border-dark-outline-variant px-4 py-2.5 rounded-none font-body text-body-md focus:border-warm-cream focus:outline-none" />
      </label>
      <button type="submit" className="bg-warm-cream text-soft-black px-5 py-2.5 rounded-none uppercase font-body text-label-lg hover:bg-butter-yellow shrink-0">JOIN</button>
    </form>
    <p className="font-body text-body-md text-dark-on-surface-variant mt-3 max-w-md">By joining, you agree to receive marketing emails from RUG STUDIO. You can unsubscribe at any time. Read our <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-warm-cream">Privacy Policy</Link>.</p>
    {notice && <p role="status" className="font-body text-body-md text-soft-lime mt-2">{notice}</p>}
  </>;
}

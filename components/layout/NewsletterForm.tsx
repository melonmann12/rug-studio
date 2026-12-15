"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  function handleSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!event.currentTarget.reportValidity() || !email.trim()) return; setNotice("Development preview: your address was not subscribed or saved. Newsletter service is not connected."); }
  return <><form onSubmit={handleSubmit} className="mt-4 flex max-w-lg items-stretch gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Email address for newsletter</span><input type="email" required autoComplete="email" value={email} onChange={event => { setEmail(event.target.value); setNotice(""); }} placeholder="you@domain.com" inputMode="email" className="min-h-11 w-full rounded-none border border-white bg-white px-4 py-2 font-body text-body-md text-ink-black focus:outline-none" /></label><button type="submit" className="min-h-11 rounded-full bg-acid-lime px-5 py-2 text-label-lg uppercase text-ink-black transition-colors hover:bg-hot-pink">Join</button></form><p className="mt-3 max-w-lg text-body-md text-white/70">By joining, you agree to receive marketing emails from SOOSHII. You can unsubscribe at any time. Read our <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-acid-lime">Privacy Policy</Link>.</p>{notice && <p role="status" className="mt-2 text-body-md text-acid-lime">{notice}</p>}</>;
}

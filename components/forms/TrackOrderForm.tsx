"use client";

import { useState, type FormEvent } from "react";

/** Future tracking providers can implement this contract without changing the form. */
export interface TrackingService { lookup(trackingNumber: string): Promise<{ url: string } | null> }

export function TrackOrderForm() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = trackingNumber.trim();
    if (!value) { setError("Enter a tracking number."); setNotice(""); return; }
    setError("");
    setNotice("Development preview: order tracking is not connected yet. No tracking lookup was performed.");
  }

  return <form onSubmit={handleSubmit} noValidate className="mt-6">
    <label htmlFor="tracking-number" className="block font-body text-label-lg uppercase mb-2">Tracking number</label>
    <div className="flex flex-col sm:flex-row gap-2"><input id="tracking-number" name="tracking-number" value={trackingNumber} onChange={(event) => { setTrackingNumber(event.target.value); setError(""); setNotice(""); }} placeholder="Tracking number" autoComplete="off" aria-invalid={!!error} aria-describedby={error ? "tracking-error" : undefined} className="border border-light-outline px-4 py-3 bg-white font-body text-body-md flex-1 min-w-0" /><button type="submit" className="bg-acid-lime text-ink-black border border-ink-black px-7 py-3 font-body text-label-lg uppercase">TRACK</button></div>
    {error && <p id="tracking-error" role="alert" className="font-body text-body-md text-light-tertiary mt-2">{error}</p>}
    {notice && <p role="status" className="font-body text-body-md mt-2">{notice}</p>}
  </form>;
}

"use client";

import Script from "next/script";
import { useRef, useState, type FormEvent } from "react";

type TrackingWidget = {
  trackSingle(options: { YQ_ContainerId: string; YQ_Height: number; YQ_Fc: string; YQ_Lang: string; YQ_Num: string }): void;
};

declare global {
  interface Window { YQV5?: TrackingWidget }
}

export function TrackOrderForm() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [scriptRequested, setScriptRequested] = useState(false);
  const [hasTracked, setHasTracked] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pendingNumber = useRef("");

  function showTracking(number: string) {
    if (!window.YQV5?.trackSingle) {
      setNotice("");
      setError("Tracking service is currently unavailable. Please try again later.");
      return;
    }
    try {
      window.YQV5.trackSingle({ YQ_ContainerId: "YQContainer", YQ_Height: 600, YQ_Fc: "0", YQ_Lang: "en", YQ_Num: number });
      setHasTracked(true);
      setNotice("");
      setError("");
    } catch {
      setNotice("");
      setError("Tracking service is currently unavailable. Please try again later.");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = trackingNumber.trim().replace(/\s+/g, "");
    if (!number) {
      setError("Enter a tracking number.");
      setNotice("");
      return;
    }
    if (number.length < 5 || number.length > 50 || !/^[A-Za-z0-9-]+$/.test(number)) {
      setError("Please check your tracking number and try again.");
      setNotice("");
      return;
    }
    pendingNumber.current = number;
    setError("");
    if (window.YQV5?.trackSingle) showTracking(number);
    else {
      setScriptRequested(true);
      setNotice("Loading tracking service…");
    }
  }

  return <>
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      <label htmlFor="tracking-number" className="block font-body text-label-lg uppercase mb-2">Tracking number</label>
      <div className="flex flex-col sm:flex-row gap-2"><input id="tracking-number" name="tracking-number" value={trackingNumber} onChange={(event) => { setTrackingNumber(event.target.value); setError(""); }} required minLength={5} maxLength={50} placeholder="Tracking number" autoComplete="off" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "tracking-error" : undefined} className="border border-light-outline px-4 py-3 bg-white font-body text-body-md flex-1 min-w-0" /><button type="submit" className="bg-acid-lime text-ink-black border border-ink-black px-7 py-3 font-body text-label-lg uppercase">TRACK</button></div>
      {error && <p id="tracking-error" role="alert" className="font-body text-body-md text-light-tertiary mt-2">{error}</p>}
      {notice && <p role="status" className="font-body text-body-md mt-2">{notice}</p>}
    </form>
    {scriptRequested && <>
      <Script src="https://www.17track.net/externalcall.js" strategy="afterInteractive" onReady={() => showTracking(pendingNumber.current)} onError={() => { setNotice(""); setError("Tracking service is currently unavailable. Please try again later."); }} />
      <section aria-label="Tracking results" className={`mt-8 w-full min-w-0 overflow-x-auto text-left ${hasTracked ? "" : "min-h-10"}`}><div id="YQContainer" className="w-full min-w-0" /></section>
    </>}
  </>;
}

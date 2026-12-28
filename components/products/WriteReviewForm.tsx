"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Star, X, ImagePlus } from "lucide-react";
import { shopifyProductNumber } from "@/lib/commerce/judgeme/browser";

type SelectedImage = { file: File; preview: string };
type UploadedImage = { url: string; expires: number; proof: string };

export function WriteReviewForm({ productId, onSubmitted }: { productId: string; onSubmitted: () => void }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const imagesRef = useRef(images);
  const [status, setStatus] = useState<"idle" | "uploading" | "submitting" | "success">("idle");
  const [error, setError] = useState("");
  const [uploadIndex, setUploadIndex] = useState(0);
  useEffect(() => { imagesRef.current = images; }, [images]);
  useEffect(() => () => { imagesRef.current.forEach(({ preview }) => URL.revokeObjectURL(preview)); }, []);
  const busy = status === "uploading" || status === "submitting";
  const numericId = shopifyProductNumber(productId);

  function addImages(files: FileList | null) {
    if (!files) return;
    const candidates = Array.from(files);
    const selected = candidates.slice(0, Math.max(0, 5 - images.length));
    if (candidates.length > selected.length) setError("Attach no more than 5 photos.");
    else setError("");
    const valid = selected.filter((file) => {
      if (!["image/jpeg", "image/png"].includes(file.type) || file.size < 1 || file.size > 5 * 1024 * 1024) { setError("Choose JPG or PNG photos under 5 MB each."); return false; }
      return true;
    });
    setImages((current) => [...current, ...valid.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !numericId) return;
    setError("");
    try {
      const uploaded: UploadedImage[] = [];
      if (images.length) setStatus("uploading");
      for (let index = 0; index < images.length; index++) {
        setUploadIndex(index + 1);
        const form = new FormData();
        form.set("productId", numericId);
        form.set("file", images[index].file);
        const response = await fetch("/api/reviews/upload", { method: "POST", body: form, signal: AbortSignal.timeout(30000) });
        const result = await response.json() as UploadedImage & { error?: string };
        if (!response.ok) throw new Error(result.error || "Photo upload failed.");
        uploaded.push({ url: result.url, expires: result.expires, proof: result.proof });
      }
      setStatus("submitting");
      const response = await fetch("/api/reviews/submit", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ productId: numericId, name, email, rating, title, body, website, images: uploaded }),
      });
      const result = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || "Review submission failed.");
      setStatus("success");
      images.forEach(({ preview }) => URL.revokeObjectURL(preview));
      setImages([]);
      onSubmitted();
    } catch (cause) {
      setStatus("idle");
      setError(cause instanceof Error && cause.name === "TimeoutError" ? "The request timed out. Please try again." : cause instanceof Error ? cause.message : "Please try again.");
    }
  }

  return <>
    <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="write-review-form" className="inline-flex min-h-10 items-center border border-ink-black bg-acid-lime px-4 py-2 font-body text-label-lg uppercase hover:bg-white">Write a review</button>
    {open && <div id="write-review-form" className="mb-6 w-full flex-none border border-ink-black bg-neutral-surface p-5 md:p-7">
      <div className="mb-5 flex items-start justify-between gap-4"><div><h3 className="font-headline text-headline-lg uppercase">Write a review.</h3><p className="mt-1 font-body text-body-md text-light-on-surface-variant">Share your experience with this piece.</p></div><button type="button" onClick={() => setOpen(false)} disabled={busy} aria-label="Close review form" className="inline-flex h-9 w-9 items-center justify-center disabled:opacity-50"><X size={20} /></button></div>
      {status === "success" ? <p role="status" className="font-body text-body-lg">Thank you. Your review was submitted and may take time to appear.</p> : <form onSubmit={(event) => void submit(event)} className="grid gap-4 font-body text-body-md">
        <div className="absolute -left-[10000px]" aria-hidden="true"><label htmlFor="review-website">Website</label><input id="review-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></div>
        <fieldset><legend className="mb-2 font-body text-label-lg uppercase">Rating</legend><div className="flex gap-1">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" aria-label={`${value} out of 5 stars`} aria-pressed={rating === value} onClick={() => setRating(value)} className="flex h-10 w-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-soft-black"><Star size={24} fill={value <= rating ? "currentColor" : "none"} /></button>)}</div></fieldset>
        <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1">Name <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="min-h-11 border border-ink-black bg-white px-3" /></label><label className="grid gap-1">Email <input required type="email" maxLength={200} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="min-h-11 border border-ink-black bg-white px-3" /></label></div>
        <label className="grid gap-1">Review title <input maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} className="min-h-11 border border-ink-black bg-white px-3" /></label>
        <label className="grid gap-1">Your review <textarea required minLength={1} maxLength={5000} rows={4} value={body} onChange={(event) => setBody(event.target.value)} className="min-h-28 border border-ink-black bg-white p-3" /></label>
        <div><label htmlFor="review-photos" className="mb-2 block">Photos (optional, up to 5)</label><label htmlFor="review-photos" className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ink-black bg-white px-4 py-2 text-label-lg uppercase"><ImagePlus size={18} />Add photos</label><input id="review-photos" type="file" accept="image/jpeg,image/png" multiple disabled={busy || images.length >= 5} onChange={(event) => { addImages(event.target.files); event.target.value = ""; }} className="sr-only" /><div className="mt-3 flex flex-wrap gap-2">{images.map((image, index) => <div key={image.preview} className="relative"><Image src={image.preview} alt={`Selected photo ${index + 1}`} width={88} height={88} unoptimized className="h-22 w-22 border border-light-outline-variant object-cover" /><button type="button" disabled={busy} onClick={() => { URL.revokeObjectURL(image.preview); setImages((current) => current.filter((_, item) => item !== index)); }} aria-label={`Remove photo ${index + 1}`} className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center bg-ink-black text-white"><X size={16} /></button></div>)}</div></div>
        {error && <p role="alert" className="text-light-secondary">{error}</p>}
        <button type="submit" disabled={busy} className="min-h-11 justify-self-start border border-ink-black bg-electric-blue px-6 py-2 font-headline text-[16px] uppercase text-white disabled:opacity-60">{status === "uploading" ? `Uploading photo ${uploadIndex} of ${images.length}…` : status === "submitting" ? "Submitting…" : "Submit review"}</button>
      </form>}
    </div>}
  </>;
}

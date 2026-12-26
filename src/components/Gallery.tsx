"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import type { Photo } from "@/lib/content";

const kinds = [["real", "Our Work"], ["concept", "Concept Visuals"], ["stock", "Stock Photos"]] as const;

export default function Gallery({ photos, categories }: { photos: Photo[]; categories: { slug: string; name: string }[] }) {
  const [kind, setKind] = useState<Photo["kind"]>(() => kinds.find(([k]) => photos.some((p) => p.kind === k))?.[0] ?? "real");
  const [cat, setCat] = useState("all");
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const startX = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const ofKind = photos.filter((p) => p.kind === kind);
  const shown = ofKind.filter((p) => cat === "all" || p.category === cat);
  const current = index === null ? null : shown[index];

  const step = (d: number) => {
    setZoom(false);
    setIndex((i) => (i === null ? i : (i + d + shown.length) % shown.length));
  };

  useEffect(() => {
    const d = dialog.current;
    if (index !== null && d && !d.open) d.showModal();
    if (index === null && d?.open) d.close();
  }, [index]);

  const chip = (on: boolean) => `btn !min-h-10 !py-2 ${on ? "btn-gold" : "btn-line"}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Photo type">
        {kinds.filter(([k]) => photos.some((p) => p.kind === k)).map(([k, label]) => (
          <button key={k} className={chip(kind === k)} aria-pressed={kind === k} onClick={() => { setKind(k); setCat("all"); }}>{label}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Category">
        {[{ slug: "all", name: "All" }, ...categories.filter((c) => ofKind.some((p) => p.category === c.slug))].map((c) => (
          <button key={c.slug} onClick={() => setCat(c.slug)} aria-pressed={cat === c.slug}
            className={`rounded-full border px-3 py-1.5 text-sm ${cat === c.slug ? "border-neon text-neon" : "border-white/15 text-white/70"}`}>{c.name}</button>
        ))}
      </div>
      {kind === "concept" && <p className="mt-4 text-sm text-white/60">Concept visuals show design ideas. They are not completed customer projects.</p>}
      {shown.length === 0 && <p className="mt-8 text-white/70">No photos here yet.</p>}

      <motion.ul layout className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
        <AnimatePresence>
          {shown.map((p, i) => (
            <motion.li layout key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mb-4 break-inside-avoid">
              <button className="tilt glass block w-full overflow-hidden rounded-2xl" onClick={() => { setIndex(i); setZoom(false); }} aria-label={`Open photo: ${p.alt}`}>
                <Image src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="h-auto w-full" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <dialog ref={dialog} onClose={() => setIndex(null)} aria-label="Photo viewer"
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black">
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex justify-end gap-2 p-3">
              <button className="btn btn-line" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>{zoom ? "Zoom out" : "Zoom in"}</button>
              <button className="btn btn-gold" onClick={() => setIndex(null)}>Close</button>
            </div>
            <div className={`relative min-h-0 flex-1 ${zoom ? "overflow-auto" : "overflow-hidden"}`}
              onPointerDown={(e) => { startX.current = e.clientX; }}
              onPointerUp={(e) => { const dx = e.clientX - startX.current; if (!zoom && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}
              style={{ touchAction: zoom ? "auto" : "pan-y" }}>
              <div className="relative" style={{ width: zoom ? "220%" : "100%", height: zoom ? "220%" : "100%" }}>
                <Image key={current.id} src={current.src} alt={current.alt} fill sizes={zoom ? "220vw" : "100vw"} draggable={false}
                  className="page-in object-contain" onDoubleClick={() => setZoom(!zoom)} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 p-3">
              <button className="btn btn-line" onClick={() => step(-1)} aria-label="Previous photo">←</button>
              <p className="text-center text-sm text-white/75">{current.alt} ({index! + 1}/{shown.length})</p>
              <button className="btn btn-line" onClick={() => step(1)} aria-label="Next photo">→</button>
            </div>
          </div>
        )}
      </dialog>
    </MotionConfig>
  );
}

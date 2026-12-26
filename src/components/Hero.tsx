"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Logo from "./Logo";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Hero({ headline, description, image }: { headline: string; description: string; image: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const [use3d, setUse3d] = useState(false);
  // Load three.js only where it pays off: wide screen, WebGL, motion allowed, no data saver.
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const ok = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches
      && !nav.connection?.saveData && !!document.createElement("canvas").getContext("webgl2");
    const t = setTimeout(() => setUse3d(ok), 200);
    return () => clearTimeout(t);
  }, []);

  // Split after the first sentence so the second can be highlighted.
  const cut = headline.indexOf(". ");
  const [first, rest] = cut > 0 ? [headline.slice(0, cut + 1), headline.slice(cut + 2)] : [headline, ""];

  return (
    <section ref={ref} className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden">
      <div aria-hidden="true" className={`hero-backdrop absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat transition duration-1000 ${use3d ? "scale-105 opacity-35 blur-md" : "opacity-55 lg:opacity-60"}`}
        style={{ backgroundImage: `url("${image}")` }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/70 to-black/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-black to-transparent" />

      <div className="wrap grid items-center gap-6 py-12 lg:grid-cols-2">
        <motion.div initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
          <Logo size={96} />
          <h1 className="text-depth mt-3 text-4xl font-bold uppercase sm:text-5xl xl:text-6xl">
            {first} <span className="gold-text font-script block pt-2 text-6xl font-normal normal-case sm:text-7xl">{rest}</span>
          </h1>
          <p className="mt-4 max-w-md text-white/85">{description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/services" className="btn btn-gold">Explore Our Services</Link>
            <Link href="/book" className="btn btn-line">Book Your Event</Link>
            <Link href="/gallery" className="btn btn-line">View Our Gallery</Link>
          </div>
        </motion.div>
        <div className="hidden h-[34rem] lg:block">
          {use3d && <Scene animate={inView && !reduced} />}
        </div>
      </div>
      <p className="absolute bottom-3 left-4 text-[11px] text-white/60">Background: concept visual, not a completed project</p>
    </section>
  );
}

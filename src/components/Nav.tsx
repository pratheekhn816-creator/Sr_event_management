"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";

const links = [["/", "Home"], ["/about", "About"], ["/services", "Services"], ["/rentals", "Rentals"], ["/gallery", "Gallery"], ["/contact", "Contact"]];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const item = (href: string, label: string) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
        className={`relative px-3 py-2 text-sm transition-colors hover:text-gold ${active ? "text-gold" : "text-white/85"}`}>
        {label}
        {active && <motion.span layoutId="nav" className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-neon to-rose" />}
      </Link>
    );
  };
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <nav className="wrap flex h-16 items-center justify-between" aria-label="Main">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Logo size={44} />
          <span className="leading-tight"><b className="font-display gold-text block text-lg">SR EVENTS</b>
            <span className="block text-[10px] tracking-[.3em] text-white/70">SHREE RAMA</span></span>
        </Link>
        <div className="hidden items-center md:flex">{links.map(([h, l]) => item(h, l))}
          <Link href="/book" className="btn btn-gold ml-3">Book Your Event</Link>
        </div>
        <button className="btn btn-line md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div id="menu" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden md:hidden">
            <div className="wrap flex flex-col gap-1 pb-4">{links.map(([h, l]) => item(h, l))}
              <Link href="/book" onClick={() => setOpen(false)} className="btn btn-gold mt-2">Book Your Event</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

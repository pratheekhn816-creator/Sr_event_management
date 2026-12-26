import Image from "next/image";
import Link from "next/link";
import type { Photo, Service } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import Reveal from "./Reveal";

export function PageHead({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-char via-black to-char">
      <div className="absolute -left-24 top-0 size-72 rounded-full bg-rose/20 blur-3xl" />
      <div className="absolute -right-24 bottom-0 size-72 rounded-full bg-neon/20 blur-3xl" />
      <svg className="absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
        <path className="ribbon" d="M0 60C250 0 450 90 700 40S1050 10 1200 50" fill="none" stroke="#D4AF37" strokeOpacity=".6" strokeWidth="1.5" />
      </svg>
      <div className="wrap relative py-16">
        <p className="font-script text-3xl text-gold">{kicker}</p>
        <h1 className="mt-1 text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-white/80">{text}</p>
      </div>
    </div>
  );
}

export function ServiceCards({ services, photos }: { services: Service[]; photos: Photo[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s, i) => {
        const photo = photos.find((p) => p.category === s.slug);
        return (
          <li key={s.slug}>
            <Reveal delay={(i % 3) * 0.08} className="h-full">
              <Link href={`/services/${s.slug}`} className="glass tilt group block h-full overflow-hidden rounded-2xl hover:[transform:perspective(900px)_rotateX(4deg)_translateY(-6px)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-rose/25 via-char to-neon/25">
                  {photo
                    ? <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    : <span className="font-script gold-text absolute inset-0 grid place-items-center px-4 text-center text-4xl">{s.name.replace(" Decoration", "")}</span>}
                  {photo?.kind !== "real" && photo && <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-0.5 text-[11px]">{photo.kind === "concept" ? "Concept visual" : "Stock photo"}</span>}
                </div>
                <div className="p-5">
                  <h3 className="text-xl">{s.name}</h3>
                  <p className="mt-2 text-sm text-white/70">{s.summary}</p>
                  <span className="mt-3 inline-block text-sm font-semibold text-gold">View details →</span>
                </div>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

export function Cta({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="wrap my-20">
      <div className="glass rounded-3xl p-8 text-center sm:p-12">
        <h2 className="text-3xl">Planning a celebration?</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/75">Share your date, venue and idea. Sending an enquiry does not confirm a booking; our team will contact you first.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/book" className="btn btn-gold">Send an enquiry</Link>
          <a href={whatsapp} className="btn btn-line" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </div>
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so content cannot close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const meta = (title: string, description: string, path: string) => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title, description, url: `${SITE_URL}${path}`, siteName: "SR Events", locale: "en_IN", type: "website" as const,
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "SR Events decoration concept" }] },
});

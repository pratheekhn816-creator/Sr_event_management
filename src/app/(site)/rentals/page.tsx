import Image from "next/image";
import Link from "next/link";
import Gallery from "@/components/Gallery";
import { Cta, JsonLd, meta, PageHead, ServiceCards } from "@/components/ui";
import { getCategories, getPhotos, getRentals, getServices, getSettings } from "@/lib/data";
import { rentalPage } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { serviceMessage, waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const metadata = meta("Event Rental Materials in Chikkamagaluru", "Ask about renting décor props, pedestals, illuminated letters and backdrops from SR Events, Chikkamagaluru.", "/rentals");
const label = { available: "Available", unavailable: "Unavailable", on_request: "Ask for availability" };

export default async function Rentals() {
  const [s, items, services, photos, categories] = await Promise.all([getSettings(), getRentals(), getServices(), getPhotos(), getCategories()]);
  const real = photos.filter((p) => p.kind === "real");
  const wa = waLink(s.whatsapp, serviceMessage(rentalPage.name));
  return (
    <>
      <PageHead kicker="For your own setup" title={rentalPage.name} text={rentalPage.description} />
      <div className="wrap py-14">
        <div className="flex flex-wrap gap-3"><Link href="/book?service=rentals" className="btn btn-gold">Enquire now</Link><a href={wa} className="btn btn-line" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></div>
        {items.length > 0 ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => (
              <li key={r.id} className="glass tilt overflow-hidden rounded-2xl">
                {r.image_url && <div className="relative aspect-[4/3]"><Image src={r.image_url} alt={r.name} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /></div>}
                <div className="p-5">
                  <h2 className="text-xl">{r.name}</h2><p className="mt-1 text-sm text-white/70">{r.description}</p>
                  <p className="mt-3 text-gold">{r.price === null ? "Ask for price" : `₹${Number(r.price).toLocaleString("en-IN")}${r.price_unit ? ` / ${r.price_unit}` : ""}`}</p>
                  <p className="text-sm text-neon">{label[r.availability]}</p>
                  <a className="btn btn-line mt-4" href={waLink(s.whatsapp, `Hello SR Events, I would like to rent: ${r.name}.`)} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{rentalPage.options.map((o) => <li key={o} className="glass tilt rounded-2xl p-5">{o}<p className="mt-2 text-sm text-neon">Ask for availability</p></li>)}</ul>
        )}
        {real.length > 0 && <><h2 className="mb-5 mt-14 text-3xl">Props in our setups</h2><Gallery photos={real} categories={categories} /></>}
        <h2 className="mb-5 mt-14 text-3xl">Related services</h2>
        <ServiceCards services={services.slice(0, 3)} photos={photos} />
      </div>
      <Cta whatsapp={wa} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: rentalPage.name, url: `${SITE_URL}/rentals`, areaServed: "Chikkamagaluru", provider: { "@id": `${SITE_URL}/#business` } }} />
    </>
  );
}

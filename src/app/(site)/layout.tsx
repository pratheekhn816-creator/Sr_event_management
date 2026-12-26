import Link from "next/link";
import Nav from "@/components/Nav";
import { JsonLd } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { waLink } from "@/lib/whatsapp";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const wa = waLink(s.whatsapp, "Hello SR Events, I would like to know more about your services.");
  const tel = (p: string) => `tel:${p.replace(/\s/g, "")}`;
  return (
    <>
      <a href="#main" className="btn btn-gold absolute -top-20 left-2 z-50 focus:top-2">Skip to content</a>
      <Nav />
      <main id="main" className="page-in">{children}</main>
      <footer className="border-t border-gold/30 bg-char pb-24 pt-12 text-sm text-white/75">
        <div className="wrap grid gap-8 sm:grid-cols-3">
          <div><p className="font-display gold-text text-2xl">SR Events · Shree Rama</p><p className="font-script mt-2 text-2xl text-white">We create moments. You remember forever.</p></div>
          <address className="not-italic">{s.address}<br />
            <a className="hover:text-gold" href={tel(s.phonePrimary)}>{s.phonePrimary}</a> · <a className="hover:text-gold" href={tel(s.phoneSecondary)}>{s.phoneSecondary}</a>
            {s.email && <><br /><a className="hover:text-gold" href={`mailto:${s.email}`}>{s.email}</a></>}
          </address>
          <ul className="space-y-1">
            <li><a className="hover:text-gold" href={`https://instagram.com/${s.instagram}`} target="_blank" rel="noopener noreferrer">Instagram @{s.instagram}</a></li>
            <li><a className="hover:text-gold" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><Link className="hover:text-gold" href="/services">Services</Link></li>
            <li><Link className="hover:text-gold" href="/book">Book your event</Link></li>
          </ul>
        </div>
      </footer>
      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with SR Events on WhatsApp"
        className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-black shadow-xl transition hover:scale-110">
        <svg viewBox="0 0 24 24" className="size-8" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-5.9-1.7-.8c-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.300-2.900c-.1-.2 0-.4.1-.5l.5-.6.1-.5-.7-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200c0 1.300.9 2.500 1.100 2.700a10 10 0 0 0 3.900 3.400c1.400.6 2 .6 2.700.5.4-.1 1.400-.6 1.600-1.100.2-.6.2-1 .1-1.100Z" /></svg>
      </a>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`,
        name: "SR Events", alternateName: "Shree Rama", url: SITE_URL, image: `${SITE_URL}/images/og.jpg`,
        telephone: ["+91" + s.phonePrimary.replace(/\D/g, "").slice(-10), s.phoneSecondary.replace(/\s/g, "")],
        address: { "@type": "PostalAddress", streetAddress: "Ambedkar Bhavan Road, Near Vijaya Coffee", addressLocality: "Chikkamagaluru", addressRegion: "Karnataka", postalCode: "577101", addressCountry: "IN" },
        areaServed: "Chikkamagaluru", sameAs: [`https://instagram.com/${s.instagram}`],
      }} />
    </>
  );
}

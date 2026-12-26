import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import { Cta, JsonLd, meta, PageHead, ServiceCards } from "@/components/ui";
import { getCategories, getPhotos, getServices, getSettings } from "@/lib/data";
import { defaultServices } from "@/lib/content";
import { SITE_URL } from "@/lib/env";
import { serviceMessage, waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const generateStaticParams = () => defaultServices.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = (await getServices()).find((s) => s.slug === slug);
  return service ? meta(`${service.name} in Chikkamagaluru`, `${service.summary} SR Events, Chikkamagaluru.`, `/services/${slug}`) : {};
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [settings, services, photos, categories] = await Promise.all([getSettings(), getServices(), getPhotos(), getCategories()]);
  const i = services.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  const service = services[i];
  const own = photos.filter((p) => p.category === slug);
  const related = [1, 2, 3].map((n) => services[(i + n) % services.length]).filter((s) => s.slug !== slug);
  const wa = waLink(settings.whatsapp, serviceMessage(service.name));
  return (
    <>
      <PageHead kicker="SR Events" title={service.name} text={service.description} />
      <div className="wrap py-14">
        <div className="flex flex-wrap gap-3">
          <Link href={`/book?service=${slug}`} className="btn btn-gold">Enquire now</Link>
          <a href={wa} className="btn btn-line" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
        <h2 className="mb-5 mt-12 text-3xl">Decoration options</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {service.options.map((o) => <li key={o} className="glass tilt rounded-2xl p-5 hover:[transform:perspective(700px)_rotateX(7deg)_translateY(-4px)]"><span className="text-gold" aria-hidden="true">✦</span><p className="mt-2">{o}</p></li>)}
        </ul>
        <h2 className="mb-5 mt-14 text-3xl">Gallery</h2>
        {own.length
          ? <Gallery key={slug} photos={own} categories={categories} />
          : <p className="glass rounded-2xl p-6 text-white/75">Photos for this service are being added. <a className="text-gold underline" href={wa} target="_blank" rel="noopener noreferrer">Ask us for examples on WhatsApp.</a></p>}
        <h2 className="mb-5 mt-14 text-3xl">Related services</h2>
        <ServiceCards services={related} photos={photos} />
      </div>
      <Cta whatsapp={wa} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: service.name, description: service.description,
        url: `${SITE_URL}/services/${slug}`, areaServed: "Chikkamagaluru", provider: { "@id": `${SITE_URL}/#business` } }} />
    </>
  );
}

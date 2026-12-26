import Link from "next/link";
import { Cta, meta, PageHead, ServiceCards } from "@/components/ui";
import { getPhotos, getServices, getSettings } from "@/lib/data";
import { rentalPage } from "@/lib/content";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const metadata = meta("Decoration Services", "Birthday, wedding, haldi, naming ceremony, flower, baby shower, room and balloon decoration in Chikkamagaluru.", "/services");

export default async function Services() {
  const [s, services, photos] = await Promise.all([getSettings(), getServices(), getPhotos()]);
  return (
    <>
      <PageHead kicker="Our craft" title="Services" text="Choose your occasion to see decoration options and enquire." />
      <section className="wrap py-14">
        <ServiceCards services={services} photos={photos} />
        <Link href="/rentals" className="glass tilt mt-5 block rounded-2xl p-6"><h2 className="text-2xl">{rentalPage.name} →</h2><p className="mt-2 text-white/70">{rentalPage.summary}</p></Link>
      </section>
      <Cta whatsapp={waLink(s.whatsapp, "Hello SR Events, please tell me about your services.")} />
    </>
  );
}

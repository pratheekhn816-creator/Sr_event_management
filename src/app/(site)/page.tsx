import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import { Cta, meta, ServiceCards } from "@/components/ui";
import { getPhotos, getServices, getSettings } from "@/lib/data";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const metadata = meta("Event, Wedding & Birthday Decorators in Chikkamagaluru", "SR Events (Shree Rama): wedding, birthday, haldi, baby shower and balloon decoration and event rentals in Chikkamagaluru.", "/");

export default async function Home() {
  const [s, services, photos] = await Promise.all([getSettings(), getServices(), getPhotos()]);
  const real = photos.filter((p) => p.kind === "real").slice(0, 3);
  return (
    <>
      <Hero headline={s.headline} description={s.description} image={s.heroImage} />
      <section className="wrap py-20">
        <p className="font-script text-3xl text-gold">What we do</p>
        <h2 className="mb-8 text-3xl sm:text-4xl">Decoration for every occasion</h2>
        <ServiceCards services={services} photos={photos} />
      </section>
      {real.length > 0 && (
        <section className="border-y border-white/10 bg-char py-20">
          <div className="wrap grid items-center gap-10 md:grid-cols-2">
            <Reveal>
              <p className="font-script text-3xl text-gold">Our work</p>
              <h2 className="text-3xl sm:text-4xl">Real setups by our team</h2>
              <p className="mt-4 text-white/75">Themes, names and numbers made personal. Browse the gallery and tell us what you have in mind.</p>
              <Link href="/gallery" className="btn btn-gold mt-6">View Our Gallery</Link>
            </Reveal>
            <div className={`grid gap-4 ${real.length > 1 ? "grid-cols-2" : ""}`}>
              {real.map((p) => (
                <Reveal key={p.id}><div className="tilt glass overflow-hidden rounded-2xl p-2 hover:[transform:perspective(900px)_rotateY(-6deg)]">
                  <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width:768px) 50vw, 100vw" className="h-auto w-full rounded-xl" />
                </div></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <Cta whatsapp={waLink(s.whatsapp, "Hello SR Events, I am planning a celebration and would like your help.")} />
    </>
  );
}

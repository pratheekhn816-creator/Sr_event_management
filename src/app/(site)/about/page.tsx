import { Cta, meta, PageHead } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const metadata = meta("About Us", "About SR Events (Shree Rama), event management, decoration and rental services in Chikkamagaluru.", "/about");

export default async function About() {
  const s = await getSettings();
  const steps = [["Share your idea", "Send your date, venue, theme and budget."], ["Plan together", "We talk through options and confirm what is possible."], ["We set it up", "Our team decorates the venue for your celebration."]];
  return (
    <>
      <PageHead kicker="Shree Rama" title="About SR Events" text={s.about} />
      <section className="wrap py-16">
        <h2 className="mb-6 text-3xl">How it works</h2>
        <ol className="grid gap-5 sm:grid-cols-3">
          {steps.map(([t, d], i) => <li key={t} className="glass rounded-2xl p-6"><span className="gold-text font-display text-4xl">{i + 1}</span><h3 className="mt-2 text-xl">{t}</h3><p className="mt-2 text-white/70">{d}</p></li>)}
        </ol>
      </section>
      <Cta whatsapp={waLink(s.whatsapp, "Hello SR Events, I would like to discuss an event.")} />
    </>
  );
}

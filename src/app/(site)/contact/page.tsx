import { meta, PageHead } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export const metadata = meta("Contact Us", "Call, WhatsApp or visit SR Events on Ambedkar Bhavan Road, Chikkamagaluru.", "/contact");

export default async function Contact() {
  const s = await getSettings();
  const cards = [
    ["Call", s.phonePrimary, `tel:${s.phonePrimary.replace(/\s/g, "")}`],
    ["Call (second line)", s.phoneSecondary, `tel:${s.phoneSecondary.replace(/\s/g, "")}`],
    ["WhatsApp", "Start a chat", waLink(s.whatsapp, "Hello SR Events, I have a question.")],
    ...(s.email ? [["Email", s.email, `mailto:${s.email}?subject=${encodeURIComponent("Event enquiry")}`]] : []),
    ["Instagram", `@${s.instagram}`, `https://instagram.com/${s.instagram}`],
    ["Visit", s.address, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`],
  ];
  return (
    <>
      <PageHead kicker="Say hello" title="Contact" text="Tell us about your celebration." />
      <ul className="wrap grid gap-5 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([t, v, href]) => <li key={t}><a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="glass tilt block h-full rounded-2xl p-6"><h2 className="text-xl text-gold">{t}</h2><p className="mt-2 break-words">{v}</p></a></li>)}
      </ul>
    </>
  );
}

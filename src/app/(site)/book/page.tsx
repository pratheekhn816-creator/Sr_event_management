import EnquiryForm from "@/components/EnquiryForm";
import { meta, PageHead } from "@/components/ui";
import { getServices, getSettings } from "@/lib/data";

export const metadata = meta("Book Your Event", "Send SR Events your event date, preferred time, location and decoration requirements.", "/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [{ service }, services, settings] = await Promise.all([searchParams, getServices(), getSettings()]);
  return (
    <>
      <PageHead kicker="Let's plan" title="Book Your Event" text="Choose your preferred date and time, and tell us what you are planning. We will confirm availability with you." />
      <div className="wrap max-w-3xl py-12"><EnquiryForm key={service} initial={service ?? ""} whatsapp={settings.whatsapp} services={services.map(({ slug, name }) => ({ slug, name }))} /></div>
    </>
  );
}

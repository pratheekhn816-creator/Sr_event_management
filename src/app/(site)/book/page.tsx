import EnquiryForm from "@/components/EnquiryForm";
import { meta, PageHead } from "@/components/ui";
import { getServices, getSettings } from "@/lib/data";

export const metadata = meta("Book Your Event", "Send SR Events your event date, location and decoration requirements.", "/book");

export default async function Book({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [{ service }, services, settings] = await Promise.all([searchParams, getServices(), getSettings()]);
  return (
    <>
      <PageHead kicker="Let's plan" title="Book Your Event" text="Send an enquiry and our team will contact you. A booking is confirmed only after we agree the details with you." />
      <div className="wrap max-w-3xl py-12"><EnquiryForm key={service} initial={service ?? ""} whatsapp={settings.whatsapp} services={services.map(({ slug, name }) => ({ slug, name }))} /></div>
    </>
  );
}

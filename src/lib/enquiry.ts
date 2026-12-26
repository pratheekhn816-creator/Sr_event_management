import { z } from "zod";
import { budgetRanges } from "./content";

const todayIST = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const currentTimeIST = () => {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  now.setUTCMinutes(Math.ceil(now.getUTCMinutes() / 15) * 15, 0, 0);
  return now.toISOString().slice(11, 16);
};

// The same schema runs in the browser and on the server.
export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().transform((v) => v.replace(/[\s\-()]/g, ""))
    .pipe(z.string().regex(/^(\+?91)?[6-9]\d{9}$|^\+[1-9]\d{9,14}$/, "Enter a valid phone number"))
    .transform((v) => (/^[6-9]\d{9}$/.test(v) ? `+91${v}` : v.startsWith("+") ? v : `+${v}`)),
  email: z.union([z.literal(""), z.email("Enter a valid email").max(120)]),
  service_slug: z.string().max(60),
  category: z.string().trim().min(2, "Choose an event category").max(100),
  event_date: z.iso.date("Choose the event date").refine((d) => d >= todayIST(), "Choose today or a later date"),
  event_time: z.string().regex(/^(?:[01]\d|2[0-3]):(?:00|15|30|45)$/, "Choose a time in 15-minute increments"),
  location: z.string().trim().min(2, "Enter the event location").max(200),
  requirements: z.string().trim().min(5, "Tell us a little about the decoration").max(2000),
  budget_range: z.enum(budgetRanges, "Choose a budget range"),
  message: z.string().trim().max(2000),
  website: z.string().max(0),               // honeypot: humans never see this field
  elapsed_ms: z.number().min(2500, "Please wait a moment and try again"),
}).refine(({ event_date, event_time }) => event_date !== todayIST() || event_time >= currentTimeIST(), {
  path: ["event_time"], message: "Choose a future time",
});
export type EnquiryInput = z.input<typeof enquirySchema>;
export { currentTimeIST, todayIST };

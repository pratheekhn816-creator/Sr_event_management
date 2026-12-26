import type { Metadata, Viewport } from "next";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/great-vibes/400.css";
import "./globals.css";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "SR Events – Shree Rama | Event Decorators in Chikkamagaluru", template: "%s | SR Events Chikkamagaluru" },
  description: "Event decorators in Chikkamagaluru for wedding, birthday, haldi, baby shower and balloon decoration, plus event rentals.",
};
export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" data-scroll-behavior="smooth"><body>{children}</body></html>;
}

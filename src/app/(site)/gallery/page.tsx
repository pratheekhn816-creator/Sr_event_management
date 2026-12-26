import Gallery from "@/components/Gallery";
import { meta, PageHead } from "@/components/ui";
import { getCategories, getPhotos } from "@/lib/data";

export const revalidate = 60;
export const metadata = meta("Decoration Gallery", "Photos of event, birthday and balloon decoration by SR Events, Chikkamagaluru.", "/gallery");

export default async function GalleryPage() {
  const [photos, categories] = await Promise.all([getPhotos(), getCategories()]);
  return (<><PageHead kicker="Moments" title="Gallery" text="Our own work is kept separate from concept visuals and stock photography." /><div className="wrap py-14"><Gallery photos={photos} categories={categories} /></div></>);
}

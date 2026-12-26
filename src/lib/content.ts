// Default content. Used to seed the database and as a fallback before Supabase is connected.

export type Service = {
  slug: string; name: string; summary: string; description: string; options: string[];
};
export type Photo = {
  id: string; src: string; alt: string; kind: "real" | "stock" | "concept";
  category: string | null; width: number; height: number;
};
export type Rental = {
  id: string; name: string; description: string; price: number | null; price_unit: string | null;
  availability: "available" | "unavailable" | "on_request"; image_url: string | null;
};
export type Settings = {
  headline: string; description: string; about: string;
  phonePrimary: string; phoneSecondary: string; whatsapp: string; email: string;
  instagram: string; address: string; heroImage: string;
};

export const BRAND = "SR Events – Shree Rama";
export const TAGLINE = "We Create Moments. You Remember Forever.";

export const defaultSettings: Settings = {
  headline: "We Create Moments. You Remember Forever.",
  description:
    "Transforming your celebrations into extraordinary experiences with creative event decoration, elegant designs and unforgettable details.",
  about:
    "SR Events (Shree Rama) is an event management, decoration and rental service based in Chikkamagaluru, Karnataka. We plan and set up birthdays, weddings, haldi ceremonies, naming ceremonies, baby showers and more, around your venue, theme and budget.",
  phonePrimary: "7019857294",
  phoneSecondary: "+91 9886024192",
  whatsapp: "917019857294",
  email: "pratheek2552@gmail.com",
  instagram: "srevent_management",
  address:
    "Ambedkar Bhavan Road, Near Vijaya Coffee, Chikkamagaluru, Karnataka – 577101, India",
  heroImage: "/images/anniversary-concept.webp",
};

const s = (slug: string, name: string, summary: string, description: string, options: string[]): Service =>
  ({ slug, name, summary, description, options });

export const defaultServices: Service[] = [
  s("birthday", "Birthday Decoration", "Themed backdrops, balloon arches, name letters and dessert tables.",
    "From a first birthday to a milestone year, we build a setup around your theme: backdrop, balloon work, pedestals, illuminated numbers and name letters.",
    ["Theme backdrop and balloon ring", "Illuminated age number and name letters", "Pedestal and cake table styling", "Character or theme cut-outs"]),
  s("wedding", "Wedding Decoration", "Stage, mandap, entrance and hall styling for your wedding.",
    "We design the wedding venue as one story, from the entrance to the stage, with drapes, florals and warm lighting matched to your colours.",
    ["Stage and mandap styling", "Entrance arch and walkway", "Drapes and warm lighting", "Reception backdrop"]),
  s("haldi", "Haldi Decoration", "Bright marigold-toned setups for a joyful haldi ceremony.",
    "A cheerful haldi setting with yellow and orange palettes, floral strings, seating for the couple and photo-friendly corners.",
    ["Marigold strings and backdrop", "Decorated seating or swing", "Traditional props and urlis", "Photo corner"]),
  s("naming-ceremony", "Naming Ceremony", "Gentle, elegant décor for welcoming your little one.",
    "Soft colours, a decorated cradle area and a name reveal to make the naming ceremony feel calm and special.",
    ["Cradle decoration", "Name reveal board or letters", "Floral and balloon backdrop", "Family photo area"]),
  s("flower-decoration", "Marriage Flower Decoration", "Floral work for mandaps, stages, entrances and vehicles.",
    "Flower decoration for marriage functions, planned around the blooms in season and the look you prefer.",
    ["Mandap and stage florals", "Entrance toran and arches", "Table and pillar arrangements", "Wedding car decoration"]),
  s("baby-shower", "Baby Shower Decoration", "Seemantha and baby shower setups with a warm, soft look.",
    "A comfortable, pretty setting for the mother-to-be, for a traditional seemantha or a modern baby shower.",
    ["Decorated seating for the mother-to-be", "Pastel balloon garland", "Traditional floral backdrop", "Welcome board"]),
  s("room-decoration", "Room Decoration", "Surprise room setups for anniversaries, birthdays and welcomes.",
    "Turn a room into a surprise with balloons, lights and personal touches for anniversaries, proposals, birthdays or a baby's homecoming.",
    ["Ceiling balloons and ribbons", "Fairy lights and candles-style lamps", "Neon-style message sign", "Flower and heart accents"]),
  s("balloon-decoration", "Balloon Decoration", "Arches, rings, garlands and heart shapes in your colours.",
    "Organic garlands, rings, heart arches and columns, using matte, pastel or chrome balloons to match your theme.",
    ["Ring and heart arches", "Organic balloon garlands", "Chrome and matte colour mixes", "Entrance columns"]),
];

export const rentalPage: Service = s("rentals", "Event Rental Materials",
  "Props, pedestals, illuminated letters and more for your own setup.",
  "Ask about renting décor materials for your event. Availability and price are confirmed by our team for your date.",
  ["Pedestals and cake tables", "Illuminated letters and numbers", "Backdrop frames and drapes", "Lamps, cages and table props"]);

export const defaultPhotos: Photo[] = [
  { id: "p1", src: "/images/birthday-panda-theme.webp", kind: "real", category: "birthday", width: 1080, height: 1080,
    alt: "Panda theme fifth birthday decoration with a black, white and silver balloon ring" },
  { id: "p2", src: "/images/anniversary-concept.webp", kind: "concept", category: "balloon-decoration", width: 1072, height: 941,
    alt: "25th anniversary decoration concept with a pink and blue heart balloon arch" },
];

export const budgetRanges = ["Under ₹10,000", "₹10,000 – ₹25,000", "₹25,000 – ₹50,000", "₹50,000 – ₹1,00,000", "Above ₹1,00,000", "Not sure yet"] as const;

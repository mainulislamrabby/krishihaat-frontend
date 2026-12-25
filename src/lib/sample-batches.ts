/**
 * Static demonstration data for the homepage showcase.
 *
 * This is NOT live data — there are no API requests or database reads behind
 * it. The shape mirrors the future backend `batches` collection so the array
 * can be replaced with an API response later without touching the UI.
 */

export type BatchStatus = "pre-order-open" | "coming-soon" | "almost-filled";

export type CropCategory = "Fruits" | "Grains" | "Honey" | "Vegetables" | "Root Crops";

export type SampleBatch = {
  /** Stable, clearly-static id used for the /batches/[id] demo link. */
  id: string;
  title: string;
  crop: string;
  /** Crop category used by the listing page filters. */
  category: CropCategory;
  district: string;
  /** ISO date (yyyy-mm-dd) — formatted for display by formatHarvestDate(). */
  harvestDate: string;
  /** Price per kilogram in BDT. */
  pricePerKg: number;
  /** Per-order delivery charge in BDT (live batches: real server value). */
  deliveryCharge: number;
  /** Available quantity in kilograms. */
  availableKg: number;
  /**
   * ---- Showcase-only fields added for the batch details page ----
   * All values below are clearly-static sample content (no API/DB behind them).
   */
  /** Total harvest quantity in kilograms (showcase value, >= availableKg). */
  totalKg: number;
  /** Minimum order quantity in kilograms (showcase value). */
  minOrderKg: number;
  /** Short showcase description of the batch. */
  description: string;
  /** Showcase delivery information. */
  delivery: string;
  /** Farmer/operator name (showcase value). */
  farmer: string;
  /** Short farmer/operator description (showcase value). */
  farmerBio: string;
  farm: string;
  status: BatchStatus;
  image: string;
  imageAlt: string;
};

export const SAMPLE_BATCHES: SampleBatch[] = [
  {
    id: "sample-mango-himsagar",
    title: "Rajshahi Himsagar Mango",
    crop: "Himsagar Mango",
    category: "Fruits",
    district: "Rajshahi",
    harvestDate: "2027-06-05",
    pricePerKg: 120,
    deliveryCharge: 60,
    availableKg: 1500,
    totalKg: 2000,
    minOrderKg: 5,
    description:
      "Tree-ripened Himsagar mangoes picked at peak sweetness from the Shaheb Bagan orchards, sorted and packed the same day they are harvested.",
    delivery: "Nationwide home delivery within 2–3 days of harvest",
    farmer: "Abdul Karim Sheikh",
    farmerBio:
      "Third-generation mango grower tending 400 trees in the Shaheb Bagan orchards of Rajshahi.",
    farm: "Shaheb Bagan Mango Garden",
    status: "pre-order-open",
    image: "/images/batch-mango.jpg",
    imageAlt: "Ripe Himsagar mangoes arranged on a woven bamboo tray",
  },
  {
    id: "sample-litchi-dinajpur",
    title: "Dinajpur Litchi",
    crop: "Litchi",
    category: "Fruits",
    district: "Dinajpur",
    harvestDate: "2027-06-15",
    pricePerKg: 220,
    deliveryCharge: 70,
    availableKg: 800,
    totalKg: 1000,
    minOrderKg: 2,
    description:
      "Sweet red litchi from mature trees near Dinajpur town, harvested early in the morning and shipped in chilled packaging to keep the fruit firm.",
    delivery: "Nationwide delivery within 2 days of harvest with chilled packaging",
    farmer: "Indira Rani",
    farmerBio:
      "Grows litchi across 15 acres of family orchard land on the outskirts of Dinajpur.",
    farm: "Indira Orchard",
    status: "pre-order-open",
    image: "/images/batch-litchi.jpg",
    imageAlt: "Fresh red-pink litchi bunches with green leaves",
  },
  {
    id: "sample-rice-chinigura",
    title: "Bogura Chinigura Rice",
    crop: "Chinigura Rice",
    category: "Grains",
    district: "Bogura",
    harvestDate: "2027-01-20",
    pricePerKg: 135,
    deliveryCharge: 90,
    availableKg: 2000,
    totalKg: 2500,
    minOrderKg: 10,
    description:
      "Aromatic Chinigura paddy grown without chemical ripeners, sun-dried and milled to order so the rice reaches buyers freshly processed.",
    delivery: "Nationwide delivery within 7 days of milling",
    farmer: "Rezaul Islam",
    farmerBio:
      "Cultivates aromatic Chinigura paddy using traditional seed-saving methods in Sherpur, Bogura.",
    farm: "Sherpur Chinigura Farm",
    status: "coming-soon",
    image: "/images/batch-rice.jpg",
    imageAlt: "Unpolished Chinigura rice grains spilling from a burlap sack",
  },
  {
    id: "sample-honey-sundarbans",
    title: "Sundarbans Natural Honey",
    crop: "Natural Honey",
    category: "Honey",
    district: "Bagerhat",
    harvestDate: "2027-04-28",
    pricePerKg: 950,
    deliveryCharge: 50,
    availableKg: 120,
    totalKg: 150,
    minOrderKg: 1,
    description:
      "Raw multiflora honey gathered from hives along the Sundarbans mangrove edge, strained once and bottled without heating or additives.",
    delivery: "Ships nationwide within 5 days of harvest",
    farmer: "Mizanur Rahman",
    farmerBio:
      "Coordinates a team of 20 traditional honey collectors at the Sundarban Wild Honey Co-op.",
    farm: "Sundarban Wild Honey Co-op",
    status: "almost-filled",
    image: "/images/batch-honey.jpg",
    imageAlt: "Jar of raw golden honey with dripping honeycomb",
  },
  {
    id: "sample-vegetables-jessore",
    title: "Jessore Fresh Vegetables",
    crop: "Mixed Vegetables",
    category: "Vegetables",
    district: "Jashore",
    harvestDate: "2027-01-10",
    pricePerKg: 55,
    deliveryCharge: 40,
    availableKg: 600,
    totalKg: 800,
    minOrderKg: 2,
    description:
      "Mixed seasonal vegetables — okra, eggplant, tomatoes, greens and more — picked to order from Jhikargachha fields and packed the same morning.",
    delivery: "Next-day delivery in Jashore; nationwide within 3 days",
    farmer: "Nusrat Jahan",
    farmerBio:
      "Runs a modern vegetable farm supplying fresh produce to Jessore markets year-round.",
    farm: "Jhikargachha Modern Farm",
    status: "pre-order-open",
    image: "/images/batch-vegetables.jpg",
    imageAlt: "Wooden crate overflowing with fresh mixed vegetables",
  },
  {
    id: "sample-potato-rangpur",
    title: "Rangpur Seasonal Potato",
    crop: "Potato",
    category: "Root Crops",
    district: "Rangpur",
    harvestDate: "2027-03-05",
    pricePerKg: 32,
    deliveryCharge: 80,
    availableKg: 5000,
    totalKg: 6000,
    minOrderKg: 20,
    description:
      "Firm, light-skinned potatoes lifted from irrigated Mithapukur fields, field-cured and graded before being packed into 25 kg sacks.",
    delivery: "Nationwide delivery within 5 days of harvest",
    farmer: "Rafiqul Haque",
    farmerBio:
      "Potato farmer in Mithapukur cultivating 60 bighas of irrigated land each season.",
    farm: "Mithapukur Harvest Farm",
    status: "coming-soon",
    image: "/images/batch-potato.jpg",
    imageAlt: "Freshly harvested potatoes piled in a woven basket",
  },
];

export const STATUS_LABEL: Record<BatchStatus, string> = {
  "pre-order-open": "Pre-order Open",
  "coming-soon": "Coming Soon",
  "almost-filled": "Almost Filled",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Formats "2027-06-05" as "05 Jun 2027" without timezone drift. */
export function formatHarvestDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return `${String(day).padStart(2, "0")} ${MONTHS[month - 1]} ${year}`;
}

/** Formats a BDT amount with thousands separators (e.g. 1,500). */
export function formatPrice(amount: number): string {
  return amount.toLocaleString("en-US");
}

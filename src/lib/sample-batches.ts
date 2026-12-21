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
  /** Available quantity in kilograms. */
  availableKg: number;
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
    availableKg: 1500,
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
    availableKg: 800,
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
    availableKg: 2000,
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
    availableKg: 120,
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
    availableKg: 600,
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
    availableKg: 5000,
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

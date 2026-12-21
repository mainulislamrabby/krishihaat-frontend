import type { ReactNode } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Sprout } from "lucide-react";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "About", href: "/about" },
  { label: "AI Assistant", href: "/assistant" },
] as const;

const CROP_CATEGORIES = [
  "Fruits",
  "Vegetables",
  "Rice & Grains",
  "Fish",
  "Honey & Dairy",
  "Spices",
] as const;

// Placeholder contact details — intentionally not real information.
const CONTACT = {
  email: "hello@example.com",
  phone: "+00 00000 00000",
  address: "[Full postal address placeholder]",
} as const;

const SOCIAL_LINKS = [
  { label: "Facebook", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
  { label: "X", href: "#" },
] as const;

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/** Current X logo (formerly Twitter) — lucide-react ships no brand icons. */
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  LinkedIn: LinkedInIcon,
  X: XIcon,
};

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
      {children}
    </h2>
  );
}

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        {/* Brand */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sprout className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-primary">
              KrishiHaat
            </span>
          </div>
          <p className="mt-3 text-sm font-medium text-foreground">
            Fresh from the farm, straight to your home.
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            KrishiHaat is a farm-to-home pre-order marketplace where buyers
            reserve harvest batches before they reach the market — reducing
            waste and giving farmers fairer prices.
          </p>
        </div>

        {/* Quick Links */}
        <nav aria-label="Footer" className="lg:col-span-2">
          <FooterHeading>Quick Links</FooterHeading>
          <ul className="mt-4 space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-foreground/75 transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Crop Categories */}
        <div className="lg:col-span-3">
          <FooterHeading>Crop Categories</FooterHeading>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {CROP_CATEGORIES.map((category) => (
              <li
                key={category}
                className="text-sm text-foreground/75 transition-colors hover:text-primary"
              >
                {category}
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <address className="not-italic lg:col-span-3">
          <FooterHeading>Contact</FooterHeading>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-foreground/75">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{CONTACT.email}</span>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-foreground/75">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{CONTACT.phone}</span>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-foreground/75">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{CONTACT.address}</span>
            </li>
          </ul>

          {/* Social links — hrefs are placeholders until real profiles exist. */}
          <ul className="mt-5 flex items-center gap-2.5">
            {SOCIAL_LINKS.map(({ label, href }) => {
              const Icon = SOCIAL_ICONS[label];
              return (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    title={label}
                    className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground/70 transition-colors hover:border-primary hover:text-primary"
                  >
                    <Icon />
                  </a>
                </li>
              );
            })}
          </ul>
        </address>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>
            © {year} KrishiHaat. All rights reserved.
          </p>
          <p>Harvest pre-orders · Farm to home · Fair prices for farmers</p>
        </div>
      </div>
    </footer>
  );
}

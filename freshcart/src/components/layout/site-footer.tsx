import Link from "next/link";
import { FreshCartLogo } from "@/components/shared/freshcart-logo";
import { Icon } from "@/components/shared/icon";
import { getCategoriesData } from "@/lib/home-data";

type FooterLink = {
  href?: string;
  label: string;
};

const categoryLinkOrder = [
  "Electronics",
  "Men's Fashion",
  "Women's Fashion",
];

const accountLinks: FooterLink[] = [
  { label: "My Account" },
  { href: "/profile/orders", label: "Order History" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Shopping Cart" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

const supportLinks: FooterLink[] = [
  { href: "/contact", label: "Contact Us" },
  { href: "/help", label: "Help Center" },
  { href: "/shipping", label: "Shipping Info" },
  { href: "/returns", label: "Returns & Refunds" },
  { href: "/track-order", label: "Track Order" },
];

const legalLinks: FooterLink[] = [
  { label: "Privacy Policy" },
  { label: "Terms of Service" },
  { label: "Cookie Policy" },
];

const socialPlatforms = ["facebook", "x", "instagram", "youtube"] as const;
export type SocialPlatform =
  | (typeof socialPlatforms)[number]
  | "twitter"
  | "linkedin";

export function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "facebook") {
    return (
      <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V10H7v3h2.8v8h3.7Z" />
      </svg>
    );
  }

  if (platform === "x") {
    return (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.5 4.1 22H1l7.3-8.4L.8 2h6.5l4.4 6.5L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
      </svg>
    );
  }

  if (platform === "instagram") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <rect height="18" rx="5" width="18" x="3" y="3" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" fill="currentColor" r="1" stroke="none" />
      </svg>
    );
  }

  if (platform === "twitter") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M23 3a10.9 10.9 0 0 1-3.1 1.5 4.5 4.5 0 0 0-7.8 3.1c0 .4 0 .7.1 1.1A12.8 12.8 0 0 1 3 4.2a4.5 4.5 0 0 0 1.4 6 4.4 4.4 0 0 1-2-.6v.1a4.5 4.5 0 0 0 3.6 4.4 4.5 4.5 0 0 1-2 .1 4.5 4.5 0 0 0 4.2 3.1A9 9 0 0 1 2 19.2 12.7 12.7 0 0 0 8.9 21c8.3 0 12.8-6.9 12.8-12.8v-.6A9.2 9.2 0 0 0 24 5a9 9 0 0 1-2.6.7A4.5 4.5 0 0 0 23 3Z" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2ZM8 19H5V9h3ZM6.5 7.6a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6ZM19 19h-3v-4.9c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6V19h-3V9h2.9v1.4h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.7 2 3.7 4.6Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.7V8.3l6.3 3.7-6.3 3.7Z" />
    </svg>
  );
}

function FooterLinkGroup({
  links,
  title,
}: {
  links: FooterLink[];
  title: string;
}) {
  return (
    <div className="lg:col-span-2">
      <h2 className="mb-4 text-base font-semibold text-white">{title}</h2>
      <ul className="grid gap-3">
        {links.map(({ href, label }) => (
          <li key={label}>
            {href ? (
              <Link
                className="text-sm text-gray-400 transition-colors hover:text-brand-400"
                href={href}
              >
                {label}
              </Link>
            ) : (
              <span className="text-sm text-gray-400">{label}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function SiteFooter() {
  const categories = await getCategoriesData();
  const categoriesByName = new Map(
    categories.map((category) => [category.name, category]),
  );
  const categoryLinks = categoryLinkOrder.flatMap((name) => {
    const category = categoriesByName.get(name);
    return category
      ? [
          {
            href: `/products?category=${encodeURIComponent(category.id)}`,
            label: category.name,
          },
        ]
      : [];
  });
  const shopLinks: FooterLink[] = [
    { href: "/products", label: "All Products" },
    { href: "/categories", label: "Categories" },
    { href: "/brands", label: "Brands" },
    ...categoryLinks,
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="inline-flex rounded-md bg-white px-2 py-1">
              <FreshCartLogo
                className="!gap-1"
                iconClassName="!h-5 !w-6"
                textClassName="!text-base !text-gray-900"
              />
            </div>
            <p className="mb-6 mt-4 max-w-sm text-sm leading-relaxed text-gray-400">
              FreshCart is your one-stop destination for quality products. From
              fashion to electronics, we bring you the best brands at
              competitive prices with a seamless shopping experience.
            </p>

            <div className="grid gap-3">
              <a
                className="flex items-center gap-3 text-sm text-gray-400 transition-colors hover:text-brand-400"
                href="tel:+18001234567"
              >
                <Icon className="h-4 w-4 text-brand-500" name="phone" />
                +1 (800) 123-4567
              </a>
              <a
                className="flex items-center gap-3 text-sm text-gray-400 transition-colors hover:text-brand-400"
                href="mailto:support@freshcart.com"
              >
                <Icon className="h-4 w-4 text-brand-500" name="mail" />
                support@freshcart.com
              </a>
              <p className="flex items-start gap-3 text-sm text-gray-400">
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                  name="map-pin"
                />
                <span>123 Commerce Street, New York, NY 10001</span>
              </p>
            </div>

            <div aria-label="Social media" className="mt-6 flex items-center gap-3">
              {socialPlatforms.map((platform) => (
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-800 text-gray-300 transition-colors hover:bg-brand-600 hover:text-white"
                  key={platform}
                >
                  <SocialIcon platform={platform} />
                </span>
              ))}
            </div>
          </div>

          <FooterLinkGroup links={shopLinks} title="Shop" />
          <FooterLinkGroup links={accountLinks} title="Account" />
          <FooterLinkGroup links={supportLinks} title="Support" />
          <FooterLinkGroup links={legalLinks} title="Legal" />
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-gray-400 md:flex-row md:items-center md:justify-between">
          <p>© 2026 FreshCart. All rights reserved.</p>
          <div
            aria-label="Available payment methods"
            className="flex items-center gap-2"
          >
            <span className="rounded bg-white px-2 py-1 text-[10px] font-bold text-blue-900">
              Visa
            </span>
            <span className="rounded bg-white px-2 py-1 text-[10px] font-bold text-gray-800">
              Mastercard
            </span>
            <span className="rounded bg-white px-2 py-1 text-[10px] font-bold text-blue-700">
              PayPal
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

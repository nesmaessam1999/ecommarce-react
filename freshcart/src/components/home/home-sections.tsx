import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import type { HomeCategory } from "@/lib/home-data";
import { NewsletterRequestForm } from "@/components/home/newsletter-request-form";

const benefits: {
  description: string;
  icon: IconName;
  title: string;
}[] = [
  {
    description: "On orders over 500 EGP",
    icon: "truck",
    title: "Free Shipping",
  },
  {
    description: "100% secure transactions",
    icon: "shield",
    title: "Secure Payment",
  },
  {
    description: "14-day return policy",
    icon: "return",
    title: "Easy Returns",
  },
  {
    description: "Dedicated support team",
    icon: "headset",
    title: "24/7 Support",
  },
];

const footerBenefits: typeof benefits = [
  {
    description: "On orders over 500 EGP",
    icon: "truck",
    title: "Free Shipping",
  },
  {
    description: "14-day return policy",
    icon: "return",
    title: "Easy Returns",
  },
  {
    description: "100% secure checkout",
    icon: "shield",
    title: "Secure Payment",
  },
  {
    description: "Contact us anytime",
    icon: "headset",
    title: "24/7 Support",
  },
];

const benefitColors = [
  "bg-sky-50 text-sky-600",
  "bg-brand-50 text-brand-700",
  "bg-orange-50 text-orange-600",
  "bg-violet-50 text-violet-600",
];

export function BenefitsSection({
  placement = "home",
}: {
  placement?: "home" | "footer";
}) {
  const isFooter = placement === "footer";
  const currentBenefits = isFooter ? footerBenefits : benefits;

  return (
    <section
      aria-label={isFooter ? "More store benefits" : "Store benefits"}
      className={isFooter ? "bg-white" : "bg-slate-50 py-8 sm:py-10"}
      id={isFooter ? undefined : "store-benefits"}
    >
      <Container className={isFooter ? "py-6" : undefined}>
        <ul
          className={
            isFooter
              ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          }
        >
          {currentBenefits.map((benefit, index) => (
            <li
              className={
                isFooter
                  ? "flex items-center gap-3"
                  : "flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm"
              }
              key={benefit.title}
            >
              <span
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${benefitColors[index]}`}
              >
                <Icon className="h-6 w-6" name={benefit.icon} />
              </span>
              <span className="grid gap-1">
                <span className="text-sm font-semibold text-navy-900">
                  {benefit.title}
                </span>
                <span className="text-xs leading-5 text-slate-500">
                  {benefit.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function CategorySection({
  categories,
}: {
  categories: HomeCategory[];
}) {
  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="py-10"
      id="shop-by-category"
    >
      <Container>
        <div className="md:-mx-[7px] lg:-mx-4">
          <div className="mb-8 flex flex-col justify-between sm:flex-row sm:items-center">
            <div className="my-8 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-8 w-1.5 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-700"
              />
              <h2
                className="text-2xl font-bold text-gray-800 md:text-3xl"
                id="shop-by-category-heading"
              >
                Shop By <span className="text-emerald-600">Category</span>
              </h2>
            </div>
            <Link
              className="flex cursor-pointer items-center self-end font-medium text-brand-600 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:self-auto"
              href="/categories"
            >
              View All Categories
              <Icon className="ml-2 h-4 w-4" name="arrow-right" />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  className="group block cursor-pointer rounded-lg bg-white p-4 text-center shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  href={`/products?category=${encodeURIComponent(category.id)}`}
                >
                  <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-brand-100 transition group-hover:bg-green-200">
                    <Image
                      alt={category.name}
                      className="h-full w-full object-cover"
                      height={300}
                      sizes="80px"
                      src={category.image}
                      width={300}
                    />
                  </div>
                  <h3 className="font-medium text-gray-800">{category.name}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

export function PromotionalBanners() {
  return (
    <section aria-label="FreshCart promotions" className="pb-14 sm:pb-16">
      <Container>
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-500 px-6 py-8 text-white sm:px-8 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border-[28px] border-white/10" />
            <p className="text-sm font-semibold tracking-[0.14em] text-white/85">
              Deal of the Day
            </p>
            <h2 className="mt-3 max-w-md text-2xl font-bold leading-tight sm:text-3xl">
              Fresh Organic Fruits
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/90 sm:text-base">
              Get up to 40% off on selected organic fruits
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold">
                40% OFF
              </span>
              <span className="text-sm font-medium text-white/90">
                Use code: ORGANIC40
              </span>
            </div>
            <Link
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-600"
              href="/products"
            >
              Shop Now
              <Icon className="h-4 w-4" name="arrow-right" />
            </Link>
            <span
              aria-hidden="true"
              className="absolute bottom-5 right-8 opacity-20"
            >
              <Icon className="h-16 w-16" name="leaf" />
            </span>
          </article>

          <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 px-6 py-8 text-white sm:px-8 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border-[28px] border-white/10" />
            <p className="text-sm font-semibold tracking-[0.14em] text-white/85">
              New Arrivals
            </p>
            <h2 className="mt-3 max-w-md text-2xl font-bold leading-tight sm:text-3xl">
              Exotic Vegetables
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/90 sm:text-base">
              Discover our latest collection of premium vegetables
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold">
                25% OFF
              </span>
              <span className="text-sm font-medium text-white/90">
                Use code: FRESH25
              </span>
            </div>
            <Link
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-orange-700 transition-colors hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-orange-600"
              href="/products"
            >
              Explore Now
              <Icon className="h-4 w-4" name="arrow-right" />
            </Link>
            <span
              aria-hidden="true"
              className="absolute bottom-5 right-8 opacity-20"
            >
              <Icon className="h-16 w-16" name="sparkles" />
            </span>
          </article>
        </div>
      </Container>
    </section>
  );
}

export function CommunitySection() {
  return (
    <section
      aria-label="FreshCart community and mobile shopping"
      className="bg-white py-8 sm:py-12 lg:py-16"
    >
      <Container width="wide" className="!max-w-[95rem] lg:!px-0">
        <div className="grid items-center gap-8 rounded-[2rem] border border-emerald-100/80 bg-gradient-to-br from-emerald-50 via-[#f9fffc] to-[#f0fcf7] p-6 shadow-[0_24px_70px_rgba(16,185,129,0.08)] sm:p-10 lg:grid-cols-[minmax(0,1.65fr)_1px_minmax(0,1fr)] lg:gap-10 lg:rounded-[3rem] lg:px-[4.375rem] lg:py-[4.5rem]">
          <div className="min-w-0">
            <div className="flex items-center gap-5">
              <span
                aria-hidden="true"
                className="inline-flex h-[4.375rem] w-[4.375rem] shrink-0 items-center justify-center rounded-[1.25rem] bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
              >
                <Icon className="h-7 w-7" name="mail" strokeWidth={2.2} />
              </span>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-600">
                  NEWSLETTER
                </h3>
                <p className="text-xs text-slate-500">50,000+ subscribers</p>
              </div>
            </div>
            <h2 className="mt-9 max-w-[42rem] text-[2rem] font-bold leading-[1.18] tracking-tight text-navy-950 sm:text-[2.5rem] xl:text-[2.875rem]">
              <span className="block">Get the Freshest Updates</span>
              <span className="block text-emerald-600">Delivered Free</span>
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Weekly recipes, seasonal offers &amp; exclusive member perks.
            </p>
            <ul className="mt-8 flex flex-wrap gap-3">
              <li className="inline-flex min-h-[3.875rem] items-center gap-3 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm text-slate-700 shadow-[0_2px_5px_rgba(16,185,129,0.12)] sm:px-5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                  <Icon className="h-4 w-4" name="leaf" />
                </span>
                Fresh Picks Weekly
              </li>
              <li className="inline-flex min-h-[3.875rem] items-center gap-3 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm text-slate-700 shadow-[0_2px_5px_rgba(16,185,129,0.12)] sm:px-5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                  <Icon className="h-4 w-4" name="truck" />
                </span>
                Free Delivery Codes
              </li>
              <li className="inline-flex min-h-[3.875rem] items-center gap-3 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm text-slate-700 shadow-[0_2px_5px_rgba(16,185,129,0.12)] sm:px-5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20.6 13.4 11 3.8A2 2 0 0 0 9.6 3H4a1 1 0 0 0-1 1v5.6A2 2 0 0 0 3.6 11l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.6Z" />
                    <circle cx="7.5" cy="7.5" r=".75" />
                  </svg>
                </span>
                Members-Only Deals
              </li>
            </ul>
            <NewsletterRequestForm />
          </div>

          <div
            aria-hidden="true"
            className="h-px w-full bg-emerald-200/80 lg:h-full lg:w-px"
          />

          <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-[#142231] to-slate-800 p-6 text-white shadow-[0_20px_45px_rgba(15,23,42,0.18)] sm:p-8 lg:min-h-[30.625rem] lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-400">
                📱 MOBILE APP
              </span>
              <h2 className="mt-6 text-2xl font-bold leading-tight text-white sm:text-3xl">
                Shop Faster on Our App
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-300">
                Get app-exclusive deals &amp; 15% off your first order.
              </p>
              <div className="mt-8 grid gap-4">
                <Link
                  className="flex min-h-[4.625rem] items-center gap-5 rounded-2xl border border-white/10 bg-white/10 px-5 text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  href="#"
                >
                  <svg
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0 fill-current"
                    viewBox="0 0 24 24"
                  >
                    <path d="M16.4 3.2c-.9.1-2 .7-2.6 1.4-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3.6-.7 1-1.8.9-2.8ZM20.9 17.1c-.6 1.4-.9 2-1.7 3.2-1.1 1.6-2.6 3.7-4.4 3.7-1.6 0-2-1-4.2-1s-2.7 1-4.3 1c-1.8 0-3.2-1.9-4.2-3.5-2.9-4.5-3.2-9.7-1.4-12.5 1.3-2 3.3-3.2 5.2-3.2 1.9 0 3.1 1 4.7 1s2.5-1 4.8-1c1.7 0 3.5.9 4.8 2.4-4.2 2.3-3.5 8.3.8 9.9Z" />
                  </svg>
                  <span className="grid gap-0.5">
                    <span className="text-xs leading-4 text-slate-400">
                      DOWNLOAD ON
                    </span>
                    <span className="text-lg font-semibold leading-5">
                      App Store
                    </span>
                  </span>
                </Link>
                <Link
                  className="flex min-h-[4.625rem] items-center gap-5 rounded-2xl border border-white/10 bg-white/10 px-5 text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  href="#"
                >
                  <svg
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0 fill-current"
                    viewBox="0 0 24 24"
                  >
                    <path d="M3.3 2.7c-.2.2-.3.5-.3.9v17c0 .4.1.7.3.9l9.8-9.4-9.8-9.4Zm10.6 10.2 2.4 2.3 3.4-1.9c.7-.4.7-1 0-1.4l-3.4-1.9-2.4 2.3Zm-.9-.8L4.2 2.1l9.8 5.6 2.3 2.1-3.3 2.3Zm0 1.8 3.3 2.3-2.3 2.1-9.8 5.6 8.8-10Z" />
                  </svg>
                  <span className="grid gap-0.5">
                    <span className="text-xs leading-4 text-slate-400">
                      GET IT ON
                    </span>
                    <span className="text-lg font-semibold leading-5">
                      Google Play
                    </span>
                  </span>
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
                <span className="tracking-tight text-amber-400">★★★★★</span>
                <span className="text-slate-300">
                  4.9 • 100K+ downloads
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

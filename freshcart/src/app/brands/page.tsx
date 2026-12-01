import Link from "next/link";
import { BrandCard } from "@/components/brands/brand-card";
import { getBrandsPageData } from "@/lib/brands-data";

function TagsIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-8 w-8"
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M20 13 11 22 2 13V4h9l9 9Z" />
      <circle cx="7" cy="8" r="1" />
      <path d="m13 3 8 8" />
    </svg>
  );
}

export default async function BrandsPage() {
  const brands = await getBrandsPageData();

  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-gradient-to-br from-violet-600 via-violet-500 to-purple-400 text-white">
        <div className="container mx-auto px-4 py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-sm text-white/70"
          >
            <Link className="transition-colors hover:text-white" href="/">
              Home
            </Link>
            <span aria-hidden="true" className="text-white/40">
              /
            </span>
            <span className="font-medium text-white">Brands</span>
          </nav>

          <div className="flex items-center gap-5">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm"
            >
              <TagsIcon />
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Top Brands
              </h1>
              <p className="mt-1 text-white/80">
                Shop from your favorite brands
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((brand) => (
            <li key={brand.id}>
              <BrandCard brand={brand} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

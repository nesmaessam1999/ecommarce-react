import Link from "next/link";
import { CategoryCard } from "@/components/categories/category-card";
import { getHomePageData } from "@/lib/home-data";

function CategoryLayersIcon() {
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
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </svg>
  );
}

export default async function CategoriesPage() {
  const { categories } = await getHomePageData();

  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-gradient-to-br from-brand-600 via-brand-500 to-green-400 text-white">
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
            <span className="font-medium text-white">Categories</span>
          </nav>

          <div className="flex items-center gap-5">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm"
            >
              <CategoryLayersIcon />
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                All Categories
              </h1>
              <p className="mt-1 text-white/80">
                Browse our wide range of product categories
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((category, index) => (
            <li key={category.id}>
              <CategoryCard category={category} preloadImage={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

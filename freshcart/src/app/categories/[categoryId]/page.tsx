import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/shared/icon";
import { Loading } from "@/components/ui/loading";
import {
  getCategoriesData,
  getSubcategoriesByCategoryData,
  type HomeSubcategory,
} from "@/lib/home-data";

type CategoryDetailPageProps = {
  params: Promise<{ categoryId: string }>;
};

function SubcategoryCard({ subcategory }: { subcategory: HomeSubcategory }) {
  return (
    <Link
      className="group block h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      href={`/products?subcategory=${encodeURIComponent(subcategory.id)}`}
    >
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-100">
        <svg
          aria-hidden="true"
          className="h-7 w-7"
          fill="none"
          focusable="false"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v1H9a3 3 0 0 0-2.85 2.05L4 18.5V7Z" />
          <path d="m6 19 2.1-6.3A2.5 2.5 0 0 1 10.47 11H21l-2.1 6.3a2.5 2.5 0 0 1-2.37 1.7H6Z" />
        </svg>
      </span>
      <h2 className="mb-2 text-lg font-bold text-gray-900 transition-colors group-hover:text-brand-600">
        {subcategory.name}
      </h2>
      <span className="flex items-center gap-2 text-sm text-brand-600 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
        Browse Products
        <Icon className="h-3 w-3" name="arrow-right" />
      </span>
    </Link>
  );
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  return (
    <Suspense fallback={<CategoryDetailFallback />}>
      <CategoryDetailContent params={params} />
    </Suspense>
  );
}

function CategoryDetailFallback() {
  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-gradient-to-br from-brand-600 via-brand-500 to-green-400 text-white">
        <Container>
          <div className="py-10 sm:py-14">
            <p className="mb-6 text-sm text-white/70">Home / Categories /</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Loading...
            </h1>
            <p className="mt-1 text-white/80">
              Choose a subcategory to browse products
            </p>
          </div>
        </Container>
      </section>
      <Container className="py-8">
        <Loading label="Loading subcategories..." />
      </Container>
    </main>
  );
}

async function CategoryDetailContent({ params }: CategoryDetailPageProps) {
  const { categoryId } = await params;
  const categories = await getCategoriesData();
  const category = categories.find((item) => item.id === categoryId);

  if (!category) {
    notFound();
  }

  const subcategories = await getSubcategoriesByCategoryData(category.id);

  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-gradient-to-br from-brand-600 via-brand-500 to-green-400 text-white">
        <Container>
          <div className="py-10 sm:py-14">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-2 text-sm text-white/70"
            >
              <Link className="transition-colors hover:text-white" href="/">
                Home
              </Link>
              <span aria-hidden="true" className="text-white/40">
                /
              </span>
              <Link
                className="transition-colors hover:text-white"
                href="/categories"
              >
                Categories
              </Link>
              <span aria-hidden="true" className="text-white/40">
                /
              </span>
              <span className="font-medium text-white">{category.name}</span>
            </nav>

            <div className="flex items-center gap-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
                <Image
                  alt={category.name}
                  className="h-full w-full object-cover"
                  height={64}
                  src={category.image}
                  width={64}
                />
              </span>
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {category.name}
                </h1>
                <p className="mt-1 text-white/80">
                  Choose a subcategory to browse products
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition-colors hover:text-brand-800"
          href="/categories"
        >
          <Icon className="h-4 w-4" name="arrow-left" />
          Back to Categories
        </Link>

        <h2 className="mb-6 text-lg font-bold text-gray-900">
          {subcategories.length} Subcategories in {category.name}
        </h2>

        {subcategories.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {subcategories.map((subcategory) => (
              <li className="h-full" key={subcategory.id}>
                <SubcategoryCard subcategory={subcategory} />
              </li>
            ))}
          </ul>
        ) : (
          <p
            aria-live="polite"
            className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center text-sm text-gray-500"
            role="status"
          >
            No subcategories found in {category.name}.
          </p>
        )}
      </Container>
    </main>
  );
}

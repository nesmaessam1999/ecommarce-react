import { Suspense } from "react";
import Link from "next/link";
import { ShopProductCard } from "@/components/products/shop-product-card";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import { Loading } from "@/components/ui/loading";
import {
  getSubcategoryByIdData,
  getCategoriesData,
  getHomePageData,
  getProductsByCategoryData,
  getProductsBySubcategoryData,
  type HomeCategory,
  type HomeSubcategory,
} from "@/lib/home-data";

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    subcategory?: string | string[];
    keyword?: string | string[];
  }>;
};

type ProductListingProps = {
  searchParams: ProductsPageProps["searchParams"];
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function ProductsHero({
  category,
  subcategory,
  invalidCategory = false,
  invalidSubcategory = false,
}: {
  category?: HomeCategory;
  subcategory?: HomeSubcategory;
  invalidCategory?: boolean;
  invalidSubcategory?: boolean;
}) {
  const heading = invalidSubcategory
    ? "Subcategory not found"
    : invalidCategory
      ? "Category not found"
      : subcategory?.name ?? category?.name ?? "All Products";
  const description = invalidSubcategory
    ? "The selected subcategory could not be found."
    : invalidCategory
      ? "The selected category could not be found."
      : subcategory
        ? `Browse ${subcategory.name} products`
        : category
          ? `Browse products in ${category.name}`
          : "Explore our complete product collection";

  return (
    <section className="bg-gradient-to-br from-brand-600 via-brand-500 to-green-400 text-white">
      <Container>
        <div className="py-10 md:-mx-[7px] sm:py-14 lg:-mx-4">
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
            {subcategory ? (
              <>
                <Link
                  className="transition-colors hover:text-white"
                  href="/categories"
                >
                  Categories
                </Link>
                <span aria-hidden="true" className="text-white/40">
                  /
                </span>
              </>
            ) : null}
            <span className="font-medium text-white">{heading}</span>
          </nav>

          <div className="flex items-center gap-5">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm"
            >
              <svg
                className="h-8 w-8"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                <path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21" />
              </svg>
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {heading}
              </h1>
              <p className="mt-1 text-white/80">{description}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProductListingFallback() {
  return (
    <>
      <ProductsHero />
      <Container className="py-8">
        <Loading label="Loading products..." />
      </Container>
    </>
  );
}

async function ProductListing({
  searchParams,
}: ProductListingProps) {
  const params = await searchParams;
  const rawCategoryId = firstParam(params.category);
  const rawSubcategoryId = firstParam(params.subcategory);
  const hasCategoryFilter = rawCategoryId !== undefined;
  const hasSubcategoryFilter = rawSubcategoryId !== undefined;
  const categoryId = rawCategoryId?.trim() ?? "";
  const subcategoryId = rawSubcategoryId?.trim() ?? "";
  const keyword = firstParam(params.keyword)?.trim().toLowerCase() ?? "";
  const categories = hasCategoryFilter ? await getCategoriesData() : [];
  const category = categories.find((item) => item.id === categoryId);
  const subcategory = hasSubcategoryFilter
    ? await getSubcategoryByIdData(subcategoryId)
    : null;
  const invalidCategory = hasCategoryFilter && !category;
  const invalidSubcategory = hasSubcategoryFilter && !subcategory;
  const allProducts = subcategory
    ? await getProductsBySubcategoryData(subcategory.id)
    : category
      ? await getProductsByCategoryData(category.id)
      : hasCategoryFilter || hasSubcategoryFilter
        ? []
        : (await getHomePageData()).products;
  const products = allProducts
    .filter((product) => !category || product.categoryId === category.id)
    .filter((product) =>
      keyword
        ? `${product.title} ${product.categoryName}`
            .toLowerCase()
            .includes(keyword)
        : true,
    );
  const emptyHref =
    keyword && subcategory
      ? `/products?subcategory=${encodeURIComponent(subcategory.id)}`
      : keyword && category
        ? `/products?category=${encodeURIComponent(category.id)}`
        : "/products";

  return (
    <>
      <ProductsHero
        category={category}
        invalidCategory={invalidCategory}
        invalidSubcategory={invalidSubcategory}
        subcategory={subcategory ?? undefined}
      />
      <Container className="py-8">
        <div className="md:-mx-[7px] lg:-mx-4">
          {subcategory ? (
            <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <span className="font-medium">Active Filters:</span>
              <Link
                className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-brand-700 shadow-sm transition-colors hover:bg-brand-50"
                href="/products"
              >
                {subcategory.name}
                <Icon className="h-3 w-3" name="close" />
              </Link>
              <Link
                className="ml-auto font-medium text-brand-700 transition-colors hover:text-brand-800"
                href="/products"
              >
                Clear all
              </Link>
            </div>
          ) : null}

          <p className="mb-6 text-sm text-gray-500">
            Showing {products.length} products
          </p>

          {invalidCategory || invalidSubcategory ? (
            <div
              aria-live="polite"
              className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center"
              role="status"
            >
              <h2 className="text-xl font-semibold text-gray-800">
                {invalidSubcategory
                  ? "Subcategory not found"
                  : "Category not found"}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Choose a category to see its available products.
              </p>
              <Link
                className="mt-5 inline-flex font-medium text-brand-700 hover:text-brand-800"
                href="/categories"
              >
                Browse categories
              </Link>
            </div>
          ) : products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
              {products.map((product) => (
                <li className="h-full" key={product.id}>
                  <ShopProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div
              aria-live="polite"
              className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center"
              role="status"
            >
              <h2 className="text-xl font-semibold text-gray-800">
                {subcategory
                  ? `No products found in ${subcategory.name}`
                  : category
                  ? `No products found in ${category.name}`
                  : "No products found"}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                {keyword
                  ? "Try another search term to find a product."
                  : "There are no products available in this category yet."}
              </p>
              <Link
                className="mt-5 inline-flex font-medium text-brand-700 hover:text-brand-800"
                href={emptyHref}
              >
                {(category || subcategory) && keyword
                  ? "Clear search"
                  : "Browse all products"}
              </Link>
            </div>
          )}
        </div>
      </Container>
    </>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <Suspense fallback={<ProductListingFallback />}>
        <ProductListing searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

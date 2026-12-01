import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopProductCard } from "@/components/products/shop-product-card";
import { Icon } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";
import { Loading } from "@/components/ui/loading";
import {
  getBrandByIdData,
  type Brand,
} from "@/lib/brands-data";
import {
  getProductsByBrandData,
  type HomeProduct,
} from "@/lib/home-data";

type BrandProductsPageProps = {
  params: Promise<{ brandId: string }>;
};

function BrandProductsFallback() {
  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-gradient-to-br from-brand-600 via-brand-500 to-green-400 text-white">
        <Container>
          <div className="py-10 sm:py-14">
            <p className="mb-6 text-sm text-white/70">Home / Brands /</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Loading brand...
            </h1>
          </div>
        </Container>
      </section>
      <Container className="py-8">
        <Loading label="Loading brand products..." />
      </Container>
    </main>
  );
}

function BrandProductsError({
  brandId,
  brand,
}: {
  brandId: string;
  brand?: Brand;
}) {
  return (
    <Container className="py-10 sm:py-14">
      <div
        aria-live="polite"
        className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center shadow-sm"
        role="alert"
      >
        <h1 className="text-xl font-bold text-gray-900">
          Could not load {brand ? `${brand.name} products` : "brand products"}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Please try again. Your selected brand filter has not been changed.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-4">
          <Link
            className="font-medium text-brand-700 hover:text-brand-800"
            href={`/brands/${encodeURIComponent(brandId)}`}
          >
            Try again
          </Link>
          <Link
            className="font-medium text-brand-700 hover:text-brand-800"
            href="/brands"
          >
            Browse brands
          </Link>
        </div>
      </div>
    </Container>
  );
}

function BrandProductsContent({
  brand,
  products,
}: {
  brand: Brand;
  products: HomeProduct[];
}) {
  return (
    <>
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
                href="/brands"
              >
                Brands
              </Link>
              <span aria-hidden="true" className="text-white/40">
                /
              </span>
              <span className="font-medium text-white">{brand.name}</span>
            </nav>

            <div className="flex items-center gap-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/20 p-2 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
                <Image
                  alt={brand.name}
                  className="h-full w-full object-contain"
                  height={64}
                  src={brand.image}
                  width={64}
                />
              </span>
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {brand.name}
                </h1>
                <p className="mt-1 text-white/80">
                  Browse products from {brand.name}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-brand-700 transition-colors hover:text-brand-800"
          href="/brands"
        >
          <Icon className="h-4 w-4" name="arrow-left" />
          Back to Brands
        </Link>

        <p className="mb-6 text-sm text-gray-500">
          Showing {products.length}{" "}
          {products.length === 1 ? "product" : "products"} from {brand.name}
        </p>

        {products.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
            {products.map((product) => (
              <li className="h-full" key={product.id}>
                <ShopProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <p
            aria-live="polite"
            className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center text-sm text-gray-500"
            role="status"
          >
            No products are currently available from {brand.name}.
          </p>
        )}
      </Container>
    </>
  );
}

async function BrandProductsPageContent({
  params,
}: BrandProductsPageProps) {
  const { brandId } = await params;
  if (!/^[\da-f]{24}$/i.test(brandId)) {
    notFound();
  }

  let brand: Brand | null;
  try {
    brand = await getBrandByIdData(brandId);
  } catch (error) {
    console.error(`Could not load brand ${brandId}.`, error);
    return <BrandProductsError brandId={brandId} />;
  }

  if (!brand) {
    notFound();
  }

  let products: HomeProduct[];
  try {
    products = await getProductsByBrandData(brand.id);
  } catch (error) {
    console.error(`Could not load products for brand ${brand.id}.`, error);
    return <BrandProductsError brandId={brand.id} brand={brand} />;
  }

  return <BrandProductsContent brand={brand} products={products} />;
}

export default function BrandProductsPage({ params }: BrandProductsPageProps) {
  return (
    <Suspense fallback={<BrandProductsFallback />}>
      <main className="min-h-screen flex-1 bg-gray-50/50">
        <BrandProductsPageContent params={params} />
      </main>
    </Suspense>
  );
}

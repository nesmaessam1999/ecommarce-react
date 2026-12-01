import { HeroCarousel } from "@/components/home/hero-carousel";
import {
  CategorySection,
  CommunitySection,
  PromotionalBanners,
} from "@/components/home/home-sections";
import { ProductCard } from "@/components/home/product-card";
import { Container } from "@/components/ui/container";
import { getHomePageData } from "@/lib/home-data";

export default async function Home() {
  const { categories, products } = await getHomePageData();

  return (
    <main className="flex-1 bg-white">
      <HeroCarousel />
      <CategorySection categories={categories} />
      <PromotionalBanners />

      <section
        aria-labelledby="featured-products-heading"
        className="bg-white py-14 sm:py-16"
        id="featured-products"
      >
        <Container className="max-w-[100rem]" width="wide">
          <div className="mb-8 flex items-center gap-4 sm:mb-10">
            <span
              aria-hidden="true"
              className="h-10 w-1.5 shrink-0 rounded-full bg-brand-600"
            />
            <h2
              className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl"
              id="featured-products-heading"
            >
              Featured <span className="text-brand-600">Products</span>
            </h2>
          </div>

          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5 xl:gap-8">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CommunitySection />
    </main>
  );
}

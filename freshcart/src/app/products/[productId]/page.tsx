import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetailsClient } from "@/components/products/product-details-client";
import { Container } from "@/components/ui/container";
import { Loading } from "@/components/ui/loading";
import {
  getProductByIdData,
  getProductsByCategoryData,
} from "@/lib/home-data";

type ProductDetailsPageProps = {
  params: Promise<{ productId: string }>;
};

function ProductDetailsFallback() {
  return (
    <main className="flex-1 bg-gray-50/50 py-16">
      <Container>
        <Loading label="Loading product details..." />
      </Container>
    </main>
  );
}

async function ProductDetails({
  params,
}: ProductDetailsPageProps) {
  const { productId } = await params;
  const product = await getProductByIdData(productId);

  if (!product) {
    notFound();
  }

  const relatedProducts = (await getProductsByCategoryData(product.categoryId))
    .filter((relatedProduct) => relatedProduct.id !== product.id)
    .slice(0, 9);

  return (
    <ProductDetailsClient
      key={product.id}
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<ProductDetailsFallback />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

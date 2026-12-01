import { cacheLife } from "next/cache";
import { ROUTE_API_BASE_URL } from "@/lib/route-api";

export type HomeCategory = {
  id: string;
  image: string;
  name: string;
};

export type HomeSubcategory = {
  categoryId: string;
  id: string;
  name: string;
};

export type ProductReview = {
  createdAt?: string;
  id: string;
  rating: number;
  review?: string;
  userName?: string;
};

export type HomeProduct = {
  brandId?: string;
  brandName?: string;
  categoryId: string;
  categoryName: string;
  description?: string;
  id: string;
  imageCover: string;
  images?: string[];
  price: number;
  priceAfterDiscount?: number;
  quantity?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  reviews?: ProductReview[];
  sold?: number;
  subcategoryId?: string;
  subcategoryName?: string;
  title: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getId(record: Record<string, unknown>, context: string): string {
  const id = typeof record._id === "string" ? record._id : record.id;

  if (typeof id !== "string" || id.length === 0) {
    throw new Error(`The catalog returned an item without an id (${context}).`);
  }

  return id;
}

async function fetchCollection(resource: string): Promise<unknown[]> {
  const response = await fetch(`${ROUTE_API_BASE_URL}/${resource}`);

  if (!response.ok) {
    throw new Error(
      `The catalog request for ${resource} failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error(`The catalog response for ${resource} has an invalid shape.`);
  }

  return payload.data;
}

function parseCategories(values: unknown[]): HomeCategory[] {
  return values.map((value, index) => {
    if (
      !isRecord(value) ||
      typeof value.name !== "string" ||
      typeof value.image !== "string"
    ) {
      throw new Error(`The catalog returned an invalid category at index ${index}.`);
    }

    return {
      id: getId(value, `category ${index}`),
      image: value.image,
      name: value.name,
    };
  });
}

function parseSubcategories(values: unknown[]): HomeSubcategory[] {
  return values.map((value, index) => {
    if (
      !isRecord(value) ||
      typeof value.name !== "string" ||
      typeof value.category !== "string"
    ) {
      throw new Error(
        `The catalog returned an invalid subcategory at index ${index}.`,
      );
    }

    return {
      categoryId: value.category,
      id: getId(value, `subcategory ${index}`),
      name: value.name,
    };
  });
}

export async function getCategoriesData(): Promise<HomeCategory[]> {
  "use cache";
  cacheLife("hours");

  return parseCategories(
    await fetchCollection("categories?limit=10"),
  ).slice(0, 10);
}

export async function getSubcategoriesByCategoryData(
  categoryId: string,
): Promise<HomeSubcategory[]> {
  "use cache";
  cacheLife("hours");

  return parseSubcategories(
    await fetchCollection(
      `categories/${encodeURIComponent(categoryId)}/subcategories`,
    ),
  ).filter((subcategory) => subcategory.categoryId === categoryId);
}

export function parseProducts(values: unknown[]): HomeProduct[] {
  return values.map((value, index) => {
    if (
      !isRecord(value) ||
      typeof value.title !== "string" ||
      typeof value.imageCover !== "string" ||
      typeof value.price !== "number" ||
      typeof value.ratingsAverage !== "number" ||
      typeof value.ratingsQuantity !== "number" ||
      !isRecord(value.category) ||
      typeof value.category.name !== "string"
    ) {
      throw new Error(`The catalog returned an invalid product at index ${index}.`);
    }

    const priceAfterDiscount = value.priceAfterDiscount;
    if (
      priceAfterDiscount !== undefined &&
      priceAfterDiscount !== null &&
      typeof priceAfterDiscount !== "number"
    ) {
      throw new Error(
        `The catalog returned an invalid discount for product ${index}.`,
      );
    }

    const brandName =
      isRecord(value.brand) && typeof value.brand.name === "string"
        ? value.brand.name
        : undefined;
    const brandId = isRecord(value.brand)
      ? typeof value.brand._id === "string"
        ? value.brand._id
        : typeof value.brand.id === "string"
          ? value.brand.id
          : undefined
      : typeof value.brand === "string"
        ? value.brand
        : undefined;
    const subcategoryValue = Array.isArray(value.subcategory)
      ? value.subcategory[0]
      : value.subcategory;
    const subcategory = isRecord(subcategoryValue)
      ? subcategoryValue
      : undefined;
    const subcategoryName =
      subcategory && typeof subcategory.name === "string"
        ? subcategory.name
        : undefined;
    const subcategoryId = subcategory
      ? getId(subcategory, `product subcategory ${index}`)
      : undefined;

    return {
      ...(brandId ? { brandId } : {}),
      ...(brandName ? { brandName } : {}),
      categoryId: getId(value.category, `product category ${index}`),
      categoryName: value.category.name,
      ...(typeof value.description === "string"
        ? { description: value.description }
        : {}),
      id: getId(value, `product ${index}`),
      imageCover: value.imageCover,
      price: value.price,
      ...(typeof priceAfterDiscount === "number"
        ? { priceAfterDiscount }
        : {}),
      ...(typeof value.quantity === "number" ? { quantity: value.quantity } : {}),
      ratingsAverage: value.ratingsAverage,
      ratingsQuantity: value.ratingsQuantity,
      ...(subcategoryId ? { subcategoryId } : {}),
      ...(subcategoryName ? { subcategoryName } : {}),
      title: value.title,
    };
  });
}

function parseProductImages(value: unknown, imageCover: string): string[] {
  if (value === undefined || value === null) {
    return [imageCover];
  }

  if (!Array.isArray(value) || !value.every((image) => typeof image === "string")) {
    throw new Error("The catalog returned invalid product images.");
  }

  return value.length > 0 ? value : [imageCover];
}

function parseProductReviews(
  value: unknown,
  productId: string,
): ProductReview[] {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error(`The catalog returned invalid reviews for product ${productId}.`);
  }

  return value.map((review, index) => {
    if (
      !isRecord(review) ||
      typeof review.rating !== "number" ||
      !Number.isFinite(review.rating) ||
      review.rating < 1 ||
      review.rating > 5
    ) {
      throw new Error(
        `The catalog returned an invalid review for product ${productId} at index ${index}.`,
      );
    }

    const userName =
      isRecord(review.user) && typeof review.user.name === "string"
        ? review.user.name
        : undefined;

    return {
      ...(typeof review.createdAt === "string"
        ? { createdAt: review.createdAt }
        : {}),
      id: getId(review, `product ${productId} review ${index}`),
      rating: review.rating,
      ...(typeof review.review === "string" ? { review: review.review } : {}),
      ...(userName ? { userName } : {}),
    };
  });
}

export async function getProductByIdData(
  productId: string,
): Promise<HomeProduct | null> {
  "use cache";
  cacheLife("hours");

  const response = await fetch(
    `${ROUTE_API_BASE_URL}/products/${encodeURIComponent(productId)}`,
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `The catalog request for product ${productId} failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error(
      `The catalog response for product ${productId} has an invalid shape.`,
    );
  }

  const product = parseProducts([payload.data])[0];
  const sold = payload.data.sold;

  if (sold !== undefined && sold !== null && typeof sold !== "number") {
    throw new Error(
      `The catalog returned an invalid sold count for product ${productId}.`,
    );
  }

  return {
    ...product,
    images: parseProductImages(payload.data.images, product.imageCover),
    reviews: parseProductReviews(payload.data.reviews, product.id),
    ...(typeof sold === "number" ? { sold } : {}),
  };
}

export async function getSubcategoryByIdData(
  subcategoryId: string,
): Promise<HomeSubcategory | null> {
  "use cache";
  cacheLife("hours");

  const response = await fetch(
    `${ROUTE_API_BASE_URL}/subcategories/${encodeURIComponent(subcategoryId)}`,
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `The catalog request for subcategory ${subcategoryId} failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error(
      `The catalog response for subcategory ${subcategoryId} has an invalid shape.`,
    );
  }

  return parseSubcategories([payload.data])[0];
}

export async function getHomePageData(): Promise<{
  categories: HomeCategory[];
  products: HomeProduct[];
}> {
  "use cache";
  cacheLife("hours");

  const [categoryValues, productValues] = await Promise.all([
    fetchCollection("categories?limit=10"),
    fetchCollection("products?limit=40"),
  ]);

  return {
    categories: parseCategories(categoryValues).slice(0, 10),
    products: parseProducts(productValues).slice(0, 40),
  };
}

export async function getProductsByCategoryData(
  categoryId: string,
): Promise<HomeProduct[]> {
  "use cache";
  cacheLife("hours");

  return parseProducts(
    await fetchCollection(
      `products?category=${encodeURIComponent(categoryId)}&limit=50`,
    ),
  );
}

export async function getProductsBySubcategoryData(
  subcategoryId: string,
): Promise<HomeProduct[]> {
  "use cache";
  cacheLife("hours");

  return parseProducts(
    await fetchCollection(
      `products?subcategory=${encodeURIComponent(subcategoryId)}&limit=50`,
    ),
  );
}

export async function getProductsByBrandData(
  brandId: string,
): Promise<HomeProduct[]> {
  "use cache";
  cacheLife("hours");

  const products = parseProducts(
    await fetchCollection(
      `products?brand=${encodeURIComponent(brandId)}&limit=50`,
    ),
  );

  return products.filter((product) => product.brandId === brandId);
}

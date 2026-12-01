import { cacheLife } from "next/cache";
import { ROUTE_API_BASE_URL } from "@/lib/route-api";
const BRANDS_LIMIT = 40;

export type Brand = {
  id: string;
  image: string;
  name: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseBrand(value: unknown, index: number): Brand {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    typeof value.image !== "string"
  ) {
    throw new Error(
      `The brands response contains an invalid brand at index ${index}.`,
    );
  }

  const id = typeof value._id === "string" ? value._id : value.id;

  if (typeof id !== "string" || id.length === 0) {
    throw new Error(
      `The brands response contains a brand without an id at index ${index}.`,
    );
  }

  return { id, image: value.image, name: value.name };
}

export async function getBrandsPageData(): Promise<Brand[]> {
  "use cache";
  cacheLife("hours");

  const response = await fetch(
    `${ROUTE_API_BASE_URL}/brands?limit=${BRANDS_LIMIT}`,
  );

  if (!response.ok) {
    throw new Error(
      `The brands request failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The brands response has an invalid shape.");
  }

  return payload.data.slice(0, BRANDS_LIMIT).map(parseBrand);
}

export async function getBrandByIdData(brandId: string): Promise<Brand | null> {
  "use cache";
  cacheLife("hours");

  const response = await fetch(
    `${ROUTE_API_BASE_URL}/brands/${encodeURIComponent(brandId)}`,
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `The brand request for ${brandId} failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error(`The brand response for ${brandId} has an invalid shape.`);
  }

  return parseBrand(payload.data, 0);
}

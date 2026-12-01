import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/icon";
import type { Brand } from "@/lib/brands-data";

export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <Link
      className="group block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
      href={`/brands/${encodeURIComponent(brand.id)}`}
    >
      <div className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4">
        <Image
          alt={brand.name}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          height={300}
          sizes="(min-width: 1280px) 118px, (min-width: 640px) 100px, 100px"
          src={brand.image}
          width={300}
        />
      </div>
      <h3 className="truncate text-center text-sm font-semibold text-gray-900 transition-colors group-hover:text-violet-600 motion-reduce:transition-none">
        {brand.name}
      </h3>
      <div className="mt-1.5 flex justify-center opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none">
        <span className="flex items-center gap-1 text-xs text-violet-600">
          View Products
          <Icon className="h-2.5 w-2.5" name="arrow-right" />
        </span>
      </div>
    </Link>
  );
}

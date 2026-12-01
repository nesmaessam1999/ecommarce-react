import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/icon";
import type { HomeCategory } from "@/lib/home-data";

export function CategoryCard({
  category,
  preloadImage = false,
}: {
  category: HomeCategory;
  preloadImage?: boolean;
}) {
  return (
    <Link
      className="group block h-full rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
      href={`/products?category=${encodeURIComponent(category.id)}`}
    >
      <div className="mb-4 aspect-square overflow-hidden rounded-xl bg-gray-50">
        <Image
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          height={300}
          preload={preloadImage}
          sizes="(min-width: 1280px) 179px, (min-width: 1024px) 129px, (min-width: 768px) 117px, (min-width: 640px) 132px, 42vw"
          src={category.image}
          width={300}
        />
      </div>
      <h2 className="text-center font-bold text-gray-900 transition-colors group-hover:text-brand-600">
        {category.name}
      </h2>
      <div className="mt-2 flex justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
        <span className="flex items-center gap-1 text-xs text-brand-600">
          Browse Products
          <Icon className="h-2.5 w-2.5" name="arrow-right" />
        </span>
      </div>
    </Link>
  );
}

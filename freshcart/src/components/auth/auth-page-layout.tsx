import type { ReactNode } from "react";
import Image from "next/image";
import { Icon, type IconName } from "@/components/shared/icon";

type AuthFeature = {
  description?: string;
  icon: IconName;
  title: string;
};

type AuthTestimonial = {
  avatarSrc: string;
  name: string;
  quote: string;
};

type AuthPageLayoutProps = {
  children: ReactNode;
  features?: AuthFeature[];
  heading?: ReactNode;
  intro?: string;
  promoImage?: string;
  testimonial?: AuthTestimonial;
  variant?: "center" | "signin" | "split";
};

export function AuthPageLayout({
  children,
  features = [],
  heading,
  intro,
  promoImage,
  testimonial,
  variant = "center",
}: AuthPageLayoutProps) {
  const formCard = (
    <section
      className={
        variant === "center"
          ? "rounded-2xl bg-white p-8 shadow-xl sm:p-10 lg:p-12"
          : variant === "signin"
            ? "rounded-2xl bg-white p-8 shadow-xl lg:p-12"
            : "rounded-2xl bg-white px-6 py-10 shadow-lg sm:px-8"
      }
    >
      {variant !== "split" ? (
        <div className="mb-8 text-center">
          <div
            aria-label="FreshCart"
            className="text-xl font-bold leading-tight tracking-tight"
            role="img"
          >
            <span className="text-brand-600">Fresh</span>
            <span className="text-navy-900">Cart</span>
          </div>
        </div>
      ) : null}
      {children}
    </section>
  );

  return (
    <main
      className={`flex-1 py-10 ${
        variant === "center"
          ? "bg-gray-50 sm:py-16"
          : variant === "signin"
            ? "bg-white py-0"
            : "bg-white"
      }`}
    >
      {variant === "signin" ? (
        <div className="container mx-auto px-4 py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <aside className="hidden lg:block">
              <div className="space-y-6 text-center">
                {promoImage ? (
                  <Image
                    alt="fresh vegetables and fruits shopping cart illustration, modern clean style, green theme"
                    className="h-96 w-full rounded-2xl object-cover shadow-lg"
                    height={1024}
                    loading="eager"
                    src={promoImage}
                    width={1024}
                  />
                ) : null}
                <div className="space-y-4">
                  {heading ? (
                    <h2 className="text-3xl font-bold text-gray-800">
                      {heading}
                    </h2>
                  ) : null}
                  {intro ? (
                    <p className="text-lg text-gray-600">{intro}</p>
                  ) : null}
                  {features.length > 0 ? (
                    <ul className="flex items-center justify-center space-x-8 text-sm text-gray-500">
                      {features.map((feature) => (
                        <li
                          className="flex items-center"
                          key={feature.title}
                        >
                          <Icon
                            className="mr-2 h-4 w-4 text-green-600"
                            name={feature.icon}
                          />
                          {feature.title}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </aside>
            <div className="w-full">{formCard}</div>
          </div>
        </div>
      ) : variant === "split" ? (
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-4 lg:grid-cols-2">
          <aside className="py-2 sm:py-6">
            {heading ? (
              <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-navy-900 sm:text-4xl">
                {heading}
              </h1>
            ) : null}
            {intro ? (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                {intro}
              </p>
            ) : null}
            {features.length > 0 ? (
              <ul className="mt-6 grid gap-4">
                {features.map((feature) => (
                  <li
                    className="flex items-center gap-3"
                    key={feature.title}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-600">
                      <Icon className="h-5 w-5" name={feature.icon} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-navy-900">
                        {feature.title}
                      </span>
                      {feature.description ? (
                        <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                          {feature.description}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {testimonial ? (
              <figure className="mt-7 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <Image
                    alt=""
                    className="size-12 rounded-full object-cover"
                    height={48}
                    src={testimonial.avatarSrc}
                    width={48}
                  />
                  <div>
                    <figcaption className="text-sm font-semibold text-navy-900">
                      {testimonial.name}
                    </figcaption>
                    <div
                      aria-label="5 out of 5 stars"
                      className="mt-1 flex gap-0.5 text-amber-400"
                      role="img"
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Icon
                          className="h-3.5 w-3.5"
                          fill="currentColor"
                          key={index}
                          name="star"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <blockquote className="mt-3 text-xs italic leading-5 text-slate-600">
                  &quot;{testimonial.quote}&quot;
                </blockquote>
              </figure>
            ) : null}
          </aside>
          {formCard}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[46rem] px-4">{formCard}</div>
      )}
    </main>
  );
}

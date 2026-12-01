import type { Metadata } from "next";
import { Exo } from "next/font/google";
import { Suspense } from "react";
import { BenefitsSection } from "@/components/home/home-sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WishlistCartProvider } from "@/components/commerce/wishlist-cart-provider";
import { AuthProvider } from "@/components/auth/auth-provider";
import { getCategoriesData } from "@/lib/home-data";
import "./globals.css";

const exo = Exo({
  variable: "--font-exo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FreshCart",
  description: "Everyday essentials from trusted brands, in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const categories = await getCategoriesData();

  return (
    <html lang="en" className={`${exo.variable} h-full`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-navy-900 antialiased">
        <AuthProvider>
          <WishlistCartProvider>
            <Suspense
              fallback={
                <div
                  aria-hidden="true"
                  className="h-[72px] bg-white lg:h-[112px]"
                />
              }
            >
              <SiteHeader categories={categories} />
            </Suspense>
            <div className="flex flex-1 flex-col">{children}</div>
            <BenefitsSection placement="footer" />
            <SiteFooter />
          </WishlistCartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

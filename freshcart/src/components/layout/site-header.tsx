"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FreshCartLogo } from "@/components/shared/freshcart-logo";
import { Icon, type IconName } from "@/components/shared/icon";
import { useAuth } from "@/components/auth/auth-provider";
import { useWishlistCart } from "@/components/commerce/wishlist-cart-provider";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import type { HomeCategory } from "@/lib/home-data";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

const dropdownCategoryOrder = [
  "Electronics",
  "Women's Fashion",
  "Men's Fashion",
  "Beauty & Health",
];

function AuthHeaderActions({
  onAction,
  variant,
}: {
  onAction?: () => void;
  variant: "announcement" | "primary" | "mobile";
}) {
  const { logout, status } = useAuth();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    const success = await logout();
    setPending(false);
    if (success) {
      onAction?.();
    }
  }

  const signInClass =
    variant === "primary"
      ? "ml-2 hidden min-h-10 items-center justify-center rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 lg:flex"
      : variant === "mobile"
        ? "inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        : "border-l border-gray-200 pl-4 transition-colors hover:text-brand-600";
  const signUpClass =
    variant === "mobile"
      ? "inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-brand-600 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
      : "font-semibold text-brand-600 transition-colors hover:text-brand-700";
  const accountClass =
    variant === "primary"
      ? "ml-2 hidden min-h-10 items-center justify-center rounded-full border border-brand-600 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 lg:flex"
      : variant === "mobile"
        ? "inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-brand-600 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
        : "border-l border-gray-200 pl-4 font-medium transition-colors hover:text-brand-600";
  const signOutClass =
    variant === "primary"
      ? "hidden rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 lg:block"
      : variant === "mobile"
        ? "inline-flex min-h-10 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100"
        : "transition-colors hover:text-brand-600 disabled:opacity-60";

  if (status === "authenticated") {
    return (
      <>
        <Link
          className={accountClass}
          href="/change-password"
          onClick={onAction}
        >
          Account
        </Link>
        <button
          className={signOutClass}
          disabled={pending}
          onClick={() => void handleLogout()}
          type="button"
        >
          {pending ? "Signing out..." : "Sign Out"}
        </button>
      </>
    );
  }

  return (
    <>
      <Link
        className={signInClass}
        href="/login"
        onClick={onAction}
      >
        Sign In
      </Link>
      {variant !== "primary" ? (
        <Link
          className={signUpClass}
          href="/register"
          onClick={onAction}
        >
          Sign Up
        </Link>
      ) : null}
    </>
  );
}

function AnnouncementBar() {
  return (
    <div className="hidden border-b border-gray-100 text-xs text-gray-600 lg:block">
      <Container className="!px-4">
        <div className="flex h-10 items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Icon className="h-4 w-4 text-brand-600" name="truck" />
              Free Shipping on Orders 500 EGP
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Icon className="h-4 w-4 text-brand-600" name="sparkles" />
              New Arrivals Daily
            </span>
          </div>

          <div className="flex items-center gap-4 whitespace-nowrap">
            <a
              className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-600"
              href="tel:+18001234567"
            >
              <Icon className="h-3.5 w-3.5 text-brand-600" name="phone" />
              +1 (800) 123-4567
            </a>
            <a
              className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-600"
              href="mailto:support@freshcart.com"
            >
              <Icon className="h-3.5 w-3.5 text-brand-600" name="mail" />
              support@freshcart.com
            </a>
            <AuthHeaderActions variant="announcement" />
          </div>
        </div>
      </Container>
    </div>
  );
}

function CategoriesMenu({
  categories,
  isActive,
  pathname,
}: {
  categories: HomeCategory[];
  isActive: boolean;
  pathname: string;
}) {
  const router = useRouter();
  const categoriesByName = new Map(
    categories.map((category) => [category.name, category]),
  );
  const dropdownCategories = dropdownCategoryOrder.flatMap((name) => {
    const category = categoriesByName.get(name);
    return category ? [category] : [];
  });

  function selectCategory(category: HomeCategory) {
    if (pathname !== "/products") {
      return;
    }

    const query = new URLSearchParams(window.location.search);
    query.set("category", category.id);
    router.push(`/products?${query.toString()}`);
  }

  return (
    <div className="group relative">
      <button
        aria-haspopup="true"
        className={`inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
          isActive ? "text-brand-600" : "text-gray-700"
        }`}
        type="button"
      >
        Categories
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
          fill="none"
          focusable="false"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div className="invisible absolute left-0 top-full z-50 pt-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="min-w-[200px] rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
          <Link
            className="block px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-600"
            href="/categories"
          >
            All Categories
          </Link>
          {dropdownCategories.map((category) => (
            <Link
              className="block px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-brand-50 hover:text-brand-600"
              href={`/products?category=${encodeURIComponent(category.id)}`}
              key={category.id}
              onClick={(event) => {
                if (pathname === "/products") {
                  event.preventDefault();
                  selectCategory(category);
                }
              }}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function SearchForm({
  className = "",
  onSearch,
  placeholder = "Search for products, brands and more...",
}: {
  className?: string;
  onSearch?: () => void;
  placeholder?: string;
}) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = new URLSearchParams(
      window.location.pathname === "/products" ? window.location.search : "",
    );
    query.set("keyword", String(formData.get("keyword") ?? ""));
    router.push(`/products?${query.toString()}`);
    onSearch?.();
  }

  return (
    <form
      action="/products"
      className={`relative flex min-w-0 items-center ${className}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <Input
        aria-label="Search products"
        className="h-[45px] !min-h-0 rounded-full border-gray-200 bg-gray-50/50 px-5 pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
        name="keyword"
        placeholder={placeholder}
        type="search"
        wrapperClassName="w-full"
      />
      <Button
        aria-label="Search"
        className="absolute right-1.5 top-1/2 h-9 w-9 -translate-y-1/2 !rounded-full !px-0 shadow-sm"
        size="sm"
        type="submit"
      >
        <Icon className="h-4 w-4" name="search" />
      </Button>
    </form>
  );
}

function UtilityLink({
  count = 0,
  href,
  highlighted = false,
  icon,
  label,
}: {
  count?: number;
  href: string;
  highlighted?: boolean;
  icon: IconName;
  label: string;
}) {
  return (
    <Link
      aria-label={label}
      className={`group relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
        highlighted
          ? "text-red-500 hover:text-red-600"
          : "text-gray-700 hover:text-brand-600"
      }`}
      href={href}
    >
      <Icon className="h-5 w-5" name={icon} />
      {count > 0 ? (
        <span
          aria-live="polite"
          className={`absolute -right-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white ${
            highlighted ? "bg-red-500" : "bg-brand-600"
          }`}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

function SupportLink() {
  return (
    <Link
      className="ml-auto hidden items-center gap-2 border-r border-gray-200 pr-4 text-gray-700 transition-opacity hover:opacity-80 lg:flex"
      href="/contact"
    >
      <Icon className="h-5 w-5 text-brand-600" name="headset" />
      <span className="flex flex-col leading-tight">
        <span className="text-xs text-gray-500">Support</span>
        <span className="text-sm font-semibold">24/7 Help</span>
      </span>
    </Link>
  );
}

export function SiteHeader({ categories }: { categories: HomeCategory[] }) {
  const pathname = usePathname();
  const isContactPage = pathname === "/contact";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCountReady, setCartCountReady] = useState(false);
  const { cartCount, wishlist, wishlistHydrated } = useWishlistCart();
  const wishlistCount = wishlistHydrated ? wishlist.length : 0;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setCartCountReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function isCurrentPage(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <Container className="!px-4">
          <div
            className={`flex items-center ${
              isContactPage ? "h-16 lg:h-[72px]" : "h-[72px]"
            }`}
          >
            <FreshCartLogo
              className="shrink-0 !gap-1.5"
              iconClassName="!h-6 !w-7 xl:!h-8 xl:!w-9"
              textClassName="!text-2xl xl:!text-[1.65rem]"
            />

            <SearchForm
              className={`ml-8 hidden w-[20.8rem] shrink-0 ${
                isContactPage ? "lg:flex" : "xl:flex"
              }`}
            />

            <nav
              aria-label="Main navigation"
              className="ml-8 hidden items-center gap-6 xl:flex"
            >
              {navigation.map((item) => {
                const isActive = isCurrentPage(item.href);

                if (item.label === "Categories") {
                  return (
                    <CategoriesMenu
                      categories={categories}
                      isActive={isActive}
                      key={item.href}
                      pathname={pathname}
                    />
                  );
                }

                return (
                  <Link
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm font-medium transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
                      isActive ? "text-brand-600" : "text-gray-700"
                    }`}
                    href={item.href}
                    key={item.href}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <SupportLink />

            <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-4">
              <UtilityLink
                count={wishlistCount}
                highlighted={wishlistCount > 0}
                href="/wishlist"
                icon="heart"
                label="Wishlist"
              />
              <UtilityLink
                count={cartCountReady ? cartCount : 0}
                href="/cart"
                icon="cart"
                label="Cart"
              />
              <AuthHeaderActions variant="primary" />
              <button
                aria-controls="mobile-navigation"
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 xl:hidden"
                onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
                type="button"
              >
                <Icon
                  className="h-5 w-5"
                  name={mobileMenuOpen ? "close" : "menu"}
                />
              </button>
            </div>
          </div>
        </Container>
      </header>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/50 transition-opacity"
            onClick={closeMobileMenu}
            type="button"
          />
          <aside
            aria-label="Mobile navigation"
            aria-modal="true"
            className="absolute right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto bg-white shadow-2xl"
            id="mobile-navigation"
            role="dialog"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <FreshCartLogo
                className="!gap-1"
                iconClassName="!h-5 !w-6"
                textClassName="!text-xl"
              />
              <button
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                onClick={closeMobileMenu}
                type="button"
              >
                <Icon className="h-5 w-5" name="close" />
              </button>
            </div>

            <div className="p-4">
              <SearchForm
                className="mb-4"
                onSearch={closeMobileMenu}
                placeholder="Search products..."
              />

              <nav aria-label="Mobile links">
                <ul className="space-y-1">
                  {navigation.map((item) => {
                    const isActive = isCurrentPage(item.href);

                    return (
                      <li key={item.href}>
                        <Link
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-brand-50 hover:text-brand-600 ${
                            isActive
                              ? "bg-brand-50 text-brand-600"
                              : "text-gray-700"
                          }`}
                          href={item.href}
                          onClick={closeMobileMenu}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="mt-3 border-t border-gray-100 pt-2">
                <Link
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-600"
                  href="/wishlist"
                  onClick={closeMobileMenu}
                >
                  <span className="relative inline-flex shrink-0">
                    <Icon
                      className={`h-5 w-5 ${
                        wishlistCount > 0 ? "text-red-500" : "text-brand-600"
                      }`}
                      name="heart"
                    />
                    {wishlistCount > 0 ? (
                      <span
                        aria-live="polite"
                        className="absolute -right-2 -top-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white"
                      >
                        {wishlistCount}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex-1">Wishlist</span>
                </Link>
                <Link
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-600"
                  href="/cart"
                  onClick={closeMobileMenu}
                >
                  <Icon className="h-5 w-5 text-brand-600" name="cart" />
                  <span className="flex-1">Cart</span>
                  {cartCountReady && cartCount > 0 ? (
                    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                      {cartCount}
                    </span>
                  ) : null}
                </Link>
              </div>

              <div className="mt-4 flex gap-2 border-t border-gray-100 pt-4">
                <AuthHeaderActions
                  onAction={closeMobileMenu}
                  variant="mobile"
                />
              </div>

              <Link
                className="mt-4 flex items-center gap-3 rounded-xl bg-brand-50 p-3 text-brand-700 transition-colors hover:bg-brand-100"
                href="/contact"
                onClick={closeMobileMenu}
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
                  <Icon className="h-5 w-5" name="headset" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-semibold">Need Help?</span>
                  <span className="text-xs">Contact Support</span>
                </span>
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}

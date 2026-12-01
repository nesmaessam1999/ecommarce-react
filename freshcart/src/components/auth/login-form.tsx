"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
import { AuthInput } from "@/components/auth/auth-input";
import { useAuth } from "@/components/auth/auth-provider";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";

function responseMessage(payload: unknown, fallback: string) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return fallback;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const errors: typeof fieldErrors = {};

    if (!email) {
      errors.email = "*Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "*Invalid email address";
    }
    if (!password) {
      errors.password = "*Password is required";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPending(true);
    const rememberMe = formData.get("rememberMe") === "on";

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "We could not sign you in. Please try again."),
        );
      }

      const authenticated = await refresh();
      if (!authenticated) {
        throw new Error("Your session could not be verified. Please try again.");
      }

      const requestedPath = searchParams.get("next");
      const destination =
        requestedPath?.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        !requestedPath.includes("\\")
          ? requestedPath
          : "/";
      router.replace(destination);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We could not sign you in. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthPageLayout
      features={[
        { icon: "truck", title: "Free Delivery" },
        { icon: "shield", title: "Secure Payment" },
        { icon: "clock", title: "24/7 Support" },
      ]}
      heading="FreshCart - Your One-Stop Shop for Fresh Products"
      intro="Join thousands of happy customers who trust FreshCart for their daily grocery needs"
      promoImage="/auth/login-shopping-cart.png"
      variant="signin"
    >
      <h1 className="text-center text-2xl font-bold text-navy-900">
        Welcome Back!
      </h1>
      <p className="mt-2 text-center text-sm leading-6 text-slate-500">
        Sign in to continue your fresh shopping experience
      </p>

      <div className="mt-6">
        <SocialAuthButtons mode="signin" />
      </div>

      <div className="my-6 flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
        <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-400">
          OR CONTINUE WITH EMAIL
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
      </div>

      <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="email"
          icon="mail"
          error={fieldErrors.email}
          label="Email Address"
          name="email"
          placeholder="Enter your email"
          required
          type="email"
        />
        <AuthInput
          autoComplete="current-password"
          icon="lock"
          error={fieldErrors.password}
          label="Password"
          labelAction={
            <Link
              className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
              href="/forget-password"
            >
              Forgot Password?
            </Link>
          }
          name="password"
          placeholder="Enter your password"
          required
          showPasswordToggle
          type="password"
        />
        <div className="-mt-2 flex items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              className="h-4 w-4 rounded border-slate-300 accent-brand-600 focus:ring-brand-600"
              name="rememberMe"
              type="checkbox"
            />
            Keep me signed in
          </label>
        </div>
        {error ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        ) : null}
        <Button
          className="w-full !rounded-xl"
          disabled={pending}
          size="lg"
          type="submit"
        >
          {pending ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to FreshCart?{" "}
        <Link
          className="font-semibold text-brand-600 hover:text-brand-700"
          href="/signup"
        >
          Create an account
        </Link>
      </p>
      <ul
        aria-label="Account highlights"
        className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-[11px] font-medium text-slate-500"
      >
        <li className="inline-flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-brand-600" name="shield" />
          SSL Secured
        </li>
        <li className="inline-flex items-center gap-1.5">
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 text-brand-600"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm8 2c-2.7 0-8 1.35-8 4v2h16v-2c0-2.65-5.3-4-8-4ZM8 13c-.3 0-.65.02-1.03.06C4.8 13.35 2 14.5 2 17v2h4v-2c0-1.65.78-2.9 2.1-3.8A8 8 0 0 0 8 13Z" />
          </svg>
          50K+ Users
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Icon
            className="h-3.5 w-3.5 text-brand-600"
            fill="currentColor"
            name="star"
          />
          4.9 Rating
        </li>
      </ul>
    </AuthPageLayout>
  );
}

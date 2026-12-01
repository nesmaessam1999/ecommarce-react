"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { useAuth } from "@/components/auth/auth-provider";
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

export function RegisterForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    name?: string;
    password?: string;
    phone?: string;
    rePassword?: string;
    terms?: string;
  }>({});
  const [pending, setPending] = useState(false);
  const passwordStrength = [
    password.length >= 8,
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const passwordStrengthLabel =
    passwordStrength < 2 ? "Weak" : passwordStrength === 2 ? "Fair" : "Strong";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const rePassword = String(formData.get("rePassword") ?? "");
    const phone = String(formData.get("phone") ?? "").trim();
    const termsAccepted = formData.get("terms") === "on";
    const errors: typeof fieldErrors = {};

    if (!name) {
      errors.name = "*Please enter your name";
    } else if (name.length < 2) {
      errors.name = "*Name is too short";
    }
    if (!email) {
      errors.email = "*Please enter your email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "*Invalid email address";
    }
    if (!password) {
      errors.password = "*Please enter your password";
    } else if (password.length < 8) {
      errors.password = "*Password must be at least 8 characters long";
    }
    if (!rePassword) {
      errors.rePassword = "*Please confirm your password";
    } else if (password !== rePassword) {
      errors.rePassword = "*Passwords do not match";
    }
    if (!phone) {
      errors.phone = "*Please enter your phone number";
    } else if (!/^01[0125]\d{8}$/.test(phone)) {
      errors.phone = "*Only Egyptian phone numbers are allowed";
    }
    if (!termsAccepted) {
      errors.terms = "*You must accept the terms and conditions";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, rePassword, phone }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "We could not create your account."),
        );
      }

      const authenticated = await refresh();
      if (!authenticated) {
        throw new Error("Your account was created, but the session could not be verified. Sign in to continue.");
      }

      router.replace("/");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We could not create your account.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthPageLayout
      features={[
        {
          description: "Premium quality products sourced from trusted suppliers.",
          icon: "star",
          title: "Premium Quality",
        },
        {
          description: "Same-day delivery available in most areas",
          icon: "truck",
          title: "Fast Delivery",
        },
        {
          description: "Your data and payments are completely secure",
          icon: "shield",
          title: "Secure Shopping",
        },
      ]}
      heading={
        <>
          Welcome to <span className="text-brand-600">FreshCart</span>
        </>
      }
      intro="Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep."
      testimonial={{
        avatarSrc: "/auth/review-author.png",
        name: "Sarah Johnson",
        quote:
          "FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!",
      }}
      variant="split"
    >
      <h2 className="text-center text-2xl font-bold tracking-tight text-navy-900">
        Create Your Account
      </h2>
      <p className="mt-2 text-center text-sm leading-6 text-slate-500">
        Start your fresh journey with us today
      </p>

      <div className="mt-5">
        <SocialAuthButtons mode="signup" />
      </div>

      <div className="my-5 flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-500">or</span>
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
      </div>

      <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="name"
          error={fieldErrors.name}
          label="Name*"
          maxLength={100}
          minLength={2}
          name="name"
          placeholder="Ali"
          required
        />
        <AuthInput
          autoComplete="email"
          icon="mail"
          error={fieldErrors.email}
          label="Email*"
          name="email"
          placeholder="ali@example.com"
          required
          type="email"
        />
        <AuthInput
          autoComplete="new-password"
          icon="lock"
          error={fieldErrors.password}
          label="Password*"
          name="password"
          onChange={(event) => setPassword(event.currentTarget.value)}
          placeholder="create a strong password"
          required
          type="password"
        />
        <div aria-live="polite" className="-mt-2">
          <div className="flex items-center gap-2">
            <div
              aria-label={`Password strength: ${passwordStrengthLabel}`}
              aria-valuemax={3}
              aria-valuemin={0}
              aria-valuenow={passwordStrength}
              className="flex flex-1 gap-1"
              role="progressbar"
            >
              {[1, 2, 3].map((level) => (
                <span
                  className={`h-1 flex-1 rounded-full ${
                    level <= passwordStrength
                      ? passwordStrength === 1
                        ? "bg-red-400"
                        : passwordStrength === 2
                          ? "bg-amber-400"
                          : "bg-brand-600"
                      : "bg-slate-200"
                  }`}
                  key={level}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500">
              {passwordStrengthLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Must be at least 8 characters with numbers and symbols
          </p>
        </div>
        <AuthInput
          autoComplete="new-password"
          icon="lock"
          error={fieldErrors.rePassword}
          label="Confirm Password*"
          name="rePassword"
          placeholder="confirm your password"
          required
          type="password"
        />
        <AuthInput
          autoComplete="tel"
          icon="phone"
          error={fieldErrors.phone}
          label="Phone Number*"
          maxLength={20}
          minLength={7}
          name="phone"
          placeholder="+1 234 567 8900"
          required
          type="tel"
        />
        <div className="-mt-1">
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600">
            <input
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-600 focus:ring-brand-600"
              name="terms"
              type="checkbox"
            />
            <span>
              I agree to the{" "}
              <Link
                className="font-medium text-brand-600 hover:text-brand-700"
                href="/terms"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                className="font-medium text-brand-600 hover:text-brand-700"
                href="/privacy-policy"
              >
                Privacy Policy
              </Link>{" "}
              *
            </span>
          </label>
          {fieldErrors.terms ? (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {fieldErrors.terms}
            </p>
          ) : null}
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
          className="mt-1 w-full !rounded-xl !text-lg"
          disabled={pending}
          size="lg"
          type="submit"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="m16 11 2 2 4-4" />
          </svg>
          {pending ? "Creating account..." : "Create My Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          className="font-semibold text-brand-600 hover:text-brand-700"
          href="/login"
        >
          Sign In
        </Link>
      </p>
    </AuthPageLayout>
  );
}

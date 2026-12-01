"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";

type RecoveryStep = "email" | "code" | "password" | "complete";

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

export function PasswordRecoveryForm() {
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const formData = new FormData(event.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "").trim();

    if (!submittedEmail) {
      setEmailError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submittedEmail)) {
      setEmailError("Invalid email address");
      return;
    }

    setEmailError(undefined);
    setPending(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submittedEmail }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "We could not request a reset code."),
        );
      }

      setEmail(submittedEmail);
      setMessage(responseMessage(payload, "Check your email for a reset code."));
      setStep("code");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We could not request a reset code.",
      );
    } finally {
      setPending(false);
    }
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const resetCode = String(formData.get("resetCode") ?? "").trim();

    try {
      const response = await fetch("/api/auth/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetCode }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "That reset code is invalid or expired."),
        );
      }

      setStep("password");
      setMessage("Code verified. Choose a new password.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "That reset code is invalid or expired.",
      );
    } finally {
      setPending(false);
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const newPassword = String(formData.get("newPassword") ?? "");
    const rePassword = String(formData.get("rePassword") ?? "");

    if (newPassword !== rePassword) {
      setError("Your passwords do not match.");
      setPending(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          responseMessage(payload, "We could not reset your password."),
        );
      }

      setStep("complete");
      setMessage(responseMessage(payload, "Your password has been reset."));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We could not reset your password.",
      );
    } finally {
      setPending(false);
    }
  }

  const heading =
    step === "email"
      ? "Forgot Password?"
      : step === "code"
        ? "Check your email"
        : step === "password"
          ? "Choose a new password"
          : "Password updated";

  return (
    <AuthPageLayout>
      <h1 className="text-center text-2xl font-bold text-navy-900">
        {heading}
      </h1>
      <p className="mt-2 text-center text-sm leading-6 text-slate-500">
        {step === "email"
          ? "No worries, we'll send you a reset code"
          : step === "code"
            ? `Enter the reset code sent to ${email}.`
            : step === "password"
              ? "Create a strong password to secure your account."
              : "You can now sign in with your new password."}
      </p>

      {step === "email" ? (
        <div
          aria-hidden="true"
          className="my-7 flex items-center justify-center text-brand-600"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50">
            <Icon className="h-5 w-5" name="mail" />
          </span>
          <span className="-ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon className="h-5 w-5" name="shield" />
          </span>
          <span className="-ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Icon className="h-5 w-5" name="lock" />
          </span>
        </div>
      ) : null}

      {step === "email" ? (
        <form className="grid gap-5" noValidate onSubmit={submitRequest}>
          <AuthInput
            autoComplete="email"
            error={emailError}
            icon="mail"
            label="Email Address"
            name="email"
            onChange={() => setEmailError(undefined)}
            placeholder="Enter your email address"
            required
            type="email"
          />
          <Button
            className="w-full !rounded-xl"
            disabled={pending}
            size="lg"
            type="submit"
          >
            {pending ? "Sending request..." : "Send Reset Code"}
          </Button>
          <Link
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
            href="/login"
          >
            <Icon className="h-4 w-4" name="arrow-left" />
            Back to Sign In
          </Link>
        </form>
      ) : null}

      {step === "code" ? (
        <form className="mt-7 grid gap-5" onSubmit={submitCode}>
          <AuthInput
            autoComplete="one-time-code"
            label="Reset code"
            name="resetCode"
            placeholder="Enter your code"
            required
          />
          <Button
            className="w-full !rounded-xl"
            disabled={pending}
            size="lg"
            type="submit"
          >
            {pending ? "Verifying..." : "Verify code"}
          </Button>
          <button
            className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            onClick={() => {
              setStep("email");
              setMessage(null);
            }}
            type="button"
          >
            Use a different email address
          </button>
        </form>
      ) : null}

      {step === "password" ? (
        <form className="mt-7 grid gap-5" onSubmit={submitPassword}>
          <AuthInput
            autoComplete="new-password"
            icon="lock"
            label="New Password"
            name="newPassword"
            placeholder="Create a strong password"
            required
            showPasswordToggle
            type="password"
          />
          <AuthInput
            autoComplete="new-password"
            icon="lock"
            label="Confirm New Password"
            name="rePassword"
            placeholder="Confirm your password"
            required
            showPasswordToggle
            type="password"
          />
          <Button
            className="w-full !rounded-xl"
            disabled={pending}
            size="lg"
            type="submit"
          >
            {pending ? "Updating password..." : "Reset password"}
          </Button>
        </form>
      ) : null}

      {message ? (
        <p
          className="mt-5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700"
          role="status"
        >
          {message}
        </p>
      ) : null}
      {error ? (
        <p
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <p className="mt-7 text-center text-sm text-slate-600">
        Remember your password?{" "}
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

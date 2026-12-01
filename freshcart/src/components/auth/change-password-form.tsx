"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthPageLayout } from "@/components/auth/auth-page-layout";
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

export function ChangePasswordForm() {
  const router = useRouter();
  const { refresh, status } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?next=%2Fchange-password");
    }
  }, [router, status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const password = String(formData.get("password") ?? "");
    const rePassword = String(formData.get("rePassword") ?? "");

    if (password !== rePassword) {
      setError("Your new passwords do not match.");
      setPending(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, password, rePassword }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          await refresh();
        }
        throw new Error(
          responseMessage(payload, "We could not change your password."),
        );
      }

      await refresh();
      router.replace("/login");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "We could not change your password.",
      );
    } finally {
      setPending(false);
    }
  }

  if (status === "loading") {
    return (
      <main className="flex-1 bg-slate-50 py-12">
        <p className="mx-auto max-w-xl px-4 text-center text-sm text-slate-500">
          Checking your session...
        </p>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  if (status === "error") {
    return (
      <main className="flex-1 bg-slate-50 py-12">
        <p className="mx-auto max-w-xl rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          Your session could not be verified. Please refresh and try again.
        </p>
      </main>
    );
  }

  return (
    <AuthPageLayout>
      <h2 className="text-center text-3xl font-bold tracking-tight text-navy-900">
        Change Password
      </h2>
      <p className="mt-2 text-center text-sm leading-6 text-slate-500">
        After your password changes, you will be asked to sign in again.
      </p>

      <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="current-password"
          icon="lock"
          label="Current password"
          name="currentPassword"
          placeholder="Enter your current password"
          required
          showPasswordToggle
          type="password"
        />
        <AuthInput
          autoComplete="new-password"
          icon="lock"
          label="New password"
          minLength={8}
          name="password"
          placeholder="At least 8 characters"
          required
          showPasswordToggle
          type="password"
        />
        <AuthInput
          autoComplete="new-password"
          icon="lock"
          label="Confirm new password"
          minLength={8}
          name="rePassword"
          placeholder="Repeat your new password"
          required
          showPasswordToggle
          type="password"
        />
        {error ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        ) : null}
        <Button
          className="w-full !rounded-full"
          disabled={pending}
          size="lg"
          type="submit"
        >
          {pending ? "Updating password..." : "Update password"}
        </Button>
      </form>
    </AuthPageLayout>
  );
}

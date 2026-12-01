"use client";

import type { FormEvent } from "react";
import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterRequestForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const email = new FormData(event.currentTarget).get("email");
    if (typeof email !== "string" || email.trim().length === 0) {
      throw new Error("A valid email address is required for the signup request.");
    }

    const subject = encodeURIComponent("FreshCart newsletter request");
    const body = encodeURIComponent(
      `Please contact me about FreshCart newsletter updates.\n\nEmail: ${email.trim()}`,
    );
    window.location.href = `mailto:support@freshcart.com?subject=${subject}&body=${body}`;
  }

  return (
    <form
      className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_207px] sm:items-start"
      onSubmit={handleSubmit}
    >
      <Input
        aria-label="Email address"
        autoComplete="email"
        className="min-h-[4.625rem] rounded-[1.25rem] border-slate-200 px-6 text-lg shadow-[0_2px_5px_rgba(15,23,42,0.12)]"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
        wrapperClassName="w-full"
      />
      <Button
        className="min-h-[4.625rem] w-full rounded-[1.25rem] bg-emerald-500 px-7 text-lg shadow-[0_12px_24px_rgba(16,185,129,0.24)] hover:bg-emerald-600 focus-visible:ring-emerald-500 sm:w-auto"
        size="lg"
        type="submit"
      >
        Subscribe
        <Icon className="h-5 w-5" name="arrow-right" />
      </Button>
      <p className="text-xs leading-5 text-slate-500 sm:col-span-2">
        ✨ Unsubscribe anytime. No spam, ever.
      </p>
    </form>
  );
}

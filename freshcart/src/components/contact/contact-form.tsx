"use client";

import type { FormEvent } from "react";
import { Icon } from "@/components/shared/icon";

const subjects = {
  general: "General Inquiry",
  order: "Order Support",
  shipping: "Shipping Question",
  returns: "Returns & Refunds",
  product: "Product Information",
  feedback: "Feedback & Suggestions",
  other: "Other",
} as const;

function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const name = formData.get("name");
  const email = formData.get("email");
  const subject = formData.get("subject");
  const message = formData.get("message");

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string"
  ) {
    throw new Error("All contact form fields are required.");
  }

  const subjectLabel = Object.entries(subjects).find(
    ([value]) => value === subject,
  )?.[1];
  if (!subjectLabel) {
    throw new Error("Select a valid contact subject.");
  }

  const mailSubject = encodeURIComponent(`FreshCart Support: ${subjectLabel}`);
  const mailBody = encodeURIComponent(
    `Full Name: ${name}\nEmail Address: ${email}\nSubject: ${subjectLabel}\n\nMessage:\n${message}`,
  );
  window.location.href = `mailto:support@freshcart.com?subject=${mailSubject}&body=${mailBody}`;
}

export function ContactForm() {
  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            className="mb-2 block text-sm font-medium text-gray-700"
            htmlFor="name"
          >
            Full Name
          </label>
          <input
            autoComplete="name"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            id="name"
            name="name"
            placeholder="John Doe"
            required
            type="text"
          />
        </div>
        <div>
          <label
            className="mb-2 block text-sm font-medium text-gray-700"
            htmlFor="email"
          >
            Email Address
          </label>
          <input
            autoComplete="email"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            id="email"
            name="email"
            placeholder="john@example.com"
            required
            type="email"
          />
        </div>
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-gray-700"
          htmlFor="subject"
        >
          Subject
        </label>
        <select
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          defaultValue=""
          id="subject"
          name="subject"
          required
        >
          <option value="">Select a subject</option>
          {Object.entries(subjects).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-gray-700"
          htmlFor="message"
        >
          Message
        </label>
        <textarea
          className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          id="message"
          name="message"
          placeholder="How can we help you?"
          required
          rows={5}
        />
      </div>

      <button
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-8 py-3.5 font-semibold text-white shadow-sm shadow-brand-600/20 transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 md:w-auto"
        type="submit"
      >
        <Icon className="h-4 w-4" name="send" />
        Send Message
      </button>
      <p className="text-xs leading-5 text-gray-500">
        Your email app will open with this message. Send it there to contact
        support.
      </p>
    </form>
  );
}

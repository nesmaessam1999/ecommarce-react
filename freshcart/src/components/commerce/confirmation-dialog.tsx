"use client";

import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";

export function ConfirmationDialog({
  cancelLabel = "Cancel",
  confirmLabel,
  description,
  onCancel,
  onConfirm,
  title,
}: {
  cancelLabel?: string;
  confirmLabel: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
      <section
        aria-describedby="commerce-dialog-description"
        aria-labelledby="commerce-dialog-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        role="alertdialog"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <Icon className="h-6 w-6" name="trash" />
        </span>
        <h2
          className="mt-4 text-center text-xl font-bold text-navy-900"
          id="commerce-dialog-title"
        >
          {title}
        </h2>
        <p
          className="mt-2 text-center text-sm leading-6 text-slate-600"
          id="commerce-dialog-description"
        >
          {description}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={onCancel} variant="outline">
            {cancelLabel}
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 focus-visible:ring-red-600"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}

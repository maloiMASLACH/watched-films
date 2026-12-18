"use client";

import { useFormStatus } from "react-dom";

const VARIANTS = {
  primary: "bg-accent text-accent-foreground font-medium",
  outline: "border border-border hover:bg-surface-2",
  danger: "border border-danger/40 text-danger",
};

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  block = false,
}: {
  children: React.ReactNode;
  pendingText: string;
  variant?: keyof typeof VARIANTS;
  block?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm transition disabled:opacity-50 ${
        block ? "w-full py-3" : ""
      } ${VARIANTS[variant]}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

"use client";

import { useFormStatus } from "react-dom";

const VARIANTS = {
  primary: "bg-accent text-accent-foreground font-medium",
  outline: "border border-border",
  danger: "border border-danger/40 text-danger",
};

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
}: {
  children: React.ReactNode;
  pendingText: string;
  variant?: keyof typeof VARIANTS;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`rounded-full px-4 py-2 text-sm transition-opacity disabled:opacity-50 ${VARIANTS[variant]}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

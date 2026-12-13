"use client";

import { useEffect } from "react";
import { SystemStateShell } from "@/components/ui/SystemStateShell";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Vizify error boundary]", error);
  }, [error]);

  return (
    <SystemStateShell
      code="Error"
      title="Something went wrong"
      description="We hit an unexpected error loading this page. Your saved work is safe."
      primaryAction={{ label: "Try again", onClick: reset }}
      secondaryAction={{ label: "Back to Home", href: "/" }}
    />
  );
}

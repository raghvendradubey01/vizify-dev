"use client";
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-10 text-center">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-sm text-zinc-600">Your resume is saved locally. Try again.</p>
      <button onClick={reset} className="uber-btn-primary px-4 py-2">
        Try again
      </button>
    </div>
  );
}

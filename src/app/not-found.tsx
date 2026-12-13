import Link from "next/link";
export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <h2 className="text-xl font-semibold">Page not found</h2>
      <Link href="/" className="uber-btn-primary px-4 py-2">
        Go home
      </Link>
    </div>
  );
}

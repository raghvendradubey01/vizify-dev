export default function TemplatesLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading templates"
      className="skeleton-delayed min-h-screen bg-sunken"
    >
      {/* Header */}
      <header className="flex h-[64px] items-center border-b border-line bg-surface px-[24px] sm:px-[40px]">
        <div className="h-[28px] w-[80px] motion-safe:animate-pulse rounded-[6px] bg-[#e2e2e2]" />
      </header>

      <section className="mx-auto max-w-[1000px] px-[24px] py-[64px]">
        {/* Eyebrow */}
        <div className="h-[14px] w-[100px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />
        {/* Heading */}
        <div className="mt-[10px] h-[46px] w-[280px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />
        {/* Body */}
        <div className="mt-[12px] h-[20px] max-w-[460px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />
        {/* CTA */}
        <div className="mt-[24px] h-[48px] w-[200px] motion-safe:animate-pulse rounded-[8px] bg-[#e2e2e2]" />

        {/* Template card grid */}
        <div className="mt-[48px] grid grid-cols-1 gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-[12px] border border-[#e2e2e2] bg-white">
              {/* Preview area — A4 aspect ratio */}
              <div className="aspect-[8.5/11] motion-safe:animate-pulse bg-[#f0f0f0]" />
              <div className="p-[16px]">
                <div className="h-[16px] w-[100px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />
                <div className="mt-[6px] h-[12px] w-[160px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />
                <div className="mt-[16px] h-[40px] motion-safe:animate-pulse rounded-[8px] bg-[#e2e2e2]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="sr-only" role="status">
        Loading templates
      </div>
    </main>
  );
}

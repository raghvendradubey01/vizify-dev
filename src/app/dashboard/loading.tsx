export default function DashboardLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading your projects"
      className="skeleton-delayed min-h-screen bg-[#ffffff]"
    >
      {/* Header skeleton */}
      <header className="flex min-h-[64px] items-center justify-between border-b border-white/10 bg-[#000000] px-[20px] sm:px-[40px]">
        <div className="h-[28px] w-[80px] motion-safe:animate-pulse rounded-[6px] bg-white/10" />
        <div className="h-[36px] w-[120px] motion-safe:animate-pulse rounded-[8px] bg-white/10" />
      </header>

      <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] sm:px-[40px] sm:py-[44px]">
        {/* Breadcrumb */}
        <div className="h-[14px] w-[180px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />

        {/* Title */}
        <div className="mt-[10px] h-[44px] w-[260px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />

        {/* Subtitle */}
        <div className="mt-[10px] h-[16px] max-w-[480px] motion-safe:animate-pulse rounded bg-[#e2e2e2]" />

        {/* Search + filter row */}
        <div className="mt-[32px] flex gap-[8px]">
          <div className="h-[40px] w-full max-w-[260px] motion-safe:animate-pulse rounded-[8px] bg-[#e2e2e2]" />
          <div className="h-[40px] w-[80px] motion-safe:animate-pulse rounded-[8px] bg-[#e2e2e2]" />
        </div>

        {/* Project card grid */}
        <div className="mt-[24px] grid gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-[240px] motion-safe:animate-pulse rounded-[12px] border border-[#e2e2e2] bg-white"
            />
          ))}
        </div>
      </section>

      <div className="sr-only" role="status">
        Loading your projects
      </div>
    </main>
  );
}

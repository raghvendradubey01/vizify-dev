/**
 * Geometry-matched loading skeleton for the editor shell.
 *
 * Layout mirrors the REAL Playground layout exactly:
 *   LEFT  → Live Preview (A4 sheet)
 *   RIGHT → Form / builder panel
 *
 * Pass `immediate` to skip the 150 ms delay (use when the skeleton replaces
 * already-visible content, e.g. the projectPending state inside Playground).
 * Without `immediate` the skeleton uses .skeleton-delayed so it never flashes
 * on fast (<150 ms) loads — but on a full reload this means a white screen
 * for 150 ms, so Suspense fallbacks should pass `immediate`.
 */
export function EditorShellSkeleton({ immediate }: { immediate?: boolean } = {}) {
  return (
    <div
      className={`${immediate ? "" : "skeleton-delayed "}flex min-h-dvh flex-col bg-[#f6f6f6]`}
      aria-busy="true"
      aria-label="Loading editor"
    >
      {/* Top toolbar — matches the real header height */}
      <div className="flex h-[58px] shrink-0 items-center justify-between bg-[#0D0D0D] px-4 sm:px-8 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="h-[28px] w-[80px] motion-safe:animate-pulse rounded-[6px] bg-white/10" />
          <span className="text-white/20">›</span>
          <div className="h-[20px] w-[140px] motion-safe:animate-pulse rounded-[6px] bg-white/10" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-[32px] w-[80px] motion-safe:animate-pulse rounded-[8px] bg-white/10" />
          <div className="h-[32px] w-[90px] motion-safe:animate-pulse rounded-[8px] bg-white/10" />
        </div>
      </div>

      {/*
       * Body — matches the real simple-resume-layout grid:
       *   LEFT  (order-1): Live Preview — header copy + tab bar + A4 sheet
       *   RIGHT (order-2): Form card
       * On mobile both columns stack, preview first.
       */}
      <div className="simple-resume-layout mx-auto grid w-full flex-1 gap-6 p-4 sm:p-8 resume-fluid-shell">
        {/* LEFT: Preview column */}
        <div className="order-1 flex flex-col gap-4">
          {/* Heading copy */}
          <div className="space-y-2">
            <div className="viz-skeleton h-7 w-56 rounded-md" />
            <div className="viz-skeleton h-4 w-72 rounded-md" />
          </div>

          {/* Section tab bar */}
          <div className="viz-skeleton h-10 w-full max-w-xl rounded-xl" />

          {/* A4 live-preview sheet */}
          <div className="viz-skeleton aspect-[210/297] w-full rounded-xl border border-[#e2e2e2] bg-white shadow-sm" />
        </div>

        {/* RIGHT: Form card */}
        <div className="order-2 rounded-2xl border border-[#e2e2e2] bg-white p-5 space-y-5">
          {/* Search / name field */}
          <div className="viz-skeleton h-14 w-full rounded-xl" />

          {/* Two-column field grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="viz-skeleton h-11 rounded-lg" />
            <div className="viz-skeleton h-11 rounded-lg" />
            <div className="viz-skeleton h-11 rounded-lg" />
            <div className="viz-skeleton h-11 rounded-lg" />
          </div>

          {/* Summary / textarea */}
          <div className="viz-skeleton h-28 w-full rounded-lg" />

          {/* Extra fields */}
          <div className="viz-skeleton h-11 w-full rounded-lg" />
          <div className="viz-skeleton h-11 w-3/4 rounded-lg" />
        </div>
      </div>

      <div className="sr-only" role="status">
        Loading editor
      </div>
    </div>
  );
}

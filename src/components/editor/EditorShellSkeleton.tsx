/**
 * Geometry-matched loading skeleton for the editor shell.
 *
 * The resume sheet is the primary editor surface. The optional form panel is
 * hidden by default, so the skeleton should show the same centered paper view.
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
      <div className="relative flex h-11 shrink-0 items-center justify-between border-b border-[#e2e2e2] bg-white px-4 sm:px-8 lg:px-6">
        <div className="h-6 w-[72px] motion-safe:animate-pulse rounded-md bg-[#eeeeee]" />
        <div className="absolute left-1/2 h-7 w-[180px] -translate-x-1/2 motion-safe:animate-pulse rounded-md bg-[#eeeeee]" />
        <div className="h-8 w-[104px] motion-safe:animate-pulse rounded-md bg-[#141414]" />
      </div>

      <div className="mx-auto flex w-full flex-1 flex-col items-center bg-[#f6f6f6] px-4 pt-3 sm:px-8 lg:px-6">
        <div className="resume-fluid-shell flex w-full flex-col items-center">
          <div className="flex min-h-10 w-full max-w-[800px] items-center justify-between gap-4 px-3 sm:px-0">
            <div className="h-4 w-56 motion-safe:animate-pulse rounded-md bg-[#e2e2e2]" />
            <div className="h-5 w-40 motion-safe:animate-pulse rounded-md bg-[#e2e2e2]" />
          </div>
          <div className="viz-skeleton mx-auto mt-2 aspect-[210/297] w-full max-w-[800px] rounded-xl border border-[#e2e2e2] bg-white shadow-sm" />
        </div>
      </div>

      <div className="sr-only" role="status">
        Loading editor
      </div>
    </div>
  );
}

import Link from "next/link";

type Action =
  | { label: string; onClick: () => void; href?: never }
  | { label: string; href: string; onClick?: never };

export interface StateCardProps {
  /** Short, plain-language title. Maps to h1 on full-page states, h2 inside panes. */
  headingLevel?: "h1" | "h2";
  title: string;
  description: string;
  primaryAction?: Action;
  secondaryAction?: Action;
  /** "error" tints the description red; "empty" keeps it neutral. Default: "error". */
  variant?: "error" | "empty";
}

function ActionButton({ action, primary }: { action: Action; primary?: boolean }) {
  const cls = primary
    ? "inline-flex h-[40px] items-center justify-center rounded-[8px] bg-[#000000] px-[16px] text-[14px] font-semibold text-white transition-colors hover:bg-[#292929] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#276ef1] disabled:cursor-default disabled:opacity-50"
    : "inline-flex h-[40px] items-center justify-center rounded-[8px] border border-[#e2e2e2] bg-white px-[16px] text-[14px] font-semibold text-[#000000] transition-colors hover:bg-[#f6f6f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#276ef1] disabled:cursor-default disabled:opacity-50";

  if (action.href) {
    return (
      <Link href={action.href} className={cls}>
        {action.label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={cls}>
      {action.label}
    </button>
  );
}

export function StateCard({
  headingLevel = "h2",
  title,
  description,
  primaryAction,
  secondaryAction,
  variant = "error",
}: StateCardProps) {
  const Heading = headingLevel;
  return (
    <section className="w-full max-w-[520px] rounded-[16px] border border-[#e2e2e2] bg-white p-[32px] text-center shadow-sm">
      <Heading className="text-[22px] font-bold tracking-[-0.02em] text-[#000000]">{title}</Heading>
      <p
        className={`mt-[12px] text-[14px] leading-relaxed ${
          variant === "error" ? "text-red-700" : "text-[#545454]"
        }`}
      >
        {description}
      </p>
      {(primaryAction || secondaryAction) && (
        <div className="mt-[24px] flex flex-wrap items-center justify-center gap-[12px]">
          {primaryAction && <ActionButton action={primaryAction} primary />}
          {secondaryAction && <ActionButton action={secondaryAction} />}
        </div>
      )}
    </section>
  );
}

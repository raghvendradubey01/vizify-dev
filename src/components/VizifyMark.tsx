"use client";

import Image from "next/image";

interface VizifyMarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { text: "text-[17px]", icon: 24, dot: "size-[4.5px]" },
  md: { text: "text-[20px]", icon: 28, dot: "size-[5px]" },
  lg: { text: "text-[24px]", icon: 32, dot: "size-[6px]" },
} as const;

export function VizifyMark({ className = "", size = "md" }: VizifyMarkProps) {
  const { text, icon, dot } = sizes[size];

  return (
    <span
      onContextMenu={(event) => event.preventDefault()}
      onCopy={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
      className={`group/brand inline-flex shrink-0 select-none items-center gap-2.5 whitespace-nowrap leading-none ${text} ${className}`}
    >
      <span className="relative inline-flex shrink-0 rounded-full">
        <Image
          src="/images/email-logo-mark.png"
          alt=""
          width={icon}
          height={icon}
          draggable={false}
          className="pointer-events-none size-full rounded-full bg-white object-contain shadow-sm transition-transform duration-300 ease-out group-hover/brand:scale-105"
        />
        <span aria-hidden="true" className="absolute inset-0 rounded-full" />
      </span>
      <span className="relative inline-flex items-baseline pb-[2px]">
        <span className="font-extrabold tracking-[-0.045em]">Viz</span>
        <span className="font-editorial text-[1.07em] font-medium italic tracking-[-0.015em] transition-transform duration-300 ease-out group-hover/brand:translate-x-[0.5px]">
          ify
        </span>
        <span
          aria-hidden="true"
          className={`mb-[1px] ml-[2px] inline-block rounded-full bg-[#276ef1] transition-transform duration-300 ease-out group-hover/brand:scale-125 ${dot}`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] origin-left scale-x-0 bg-[#276ef1] transition-transform duration-300 ease-out group-hover/brand:scale-x-100"
        />
      </span>
    </span>
  );
}

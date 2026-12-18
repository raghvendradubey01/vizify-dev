"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BLUEPRINT_CATEGORIES,
  blueprintToCsv,
  blueprintPreviewToCsv,
  getBlueprintThemeId,
  SHORTLISTED_BLUEPRINTS,
} from "@/lib/resume/blueprints";
import { buildResumeThumbnailDocument } from "@/lib/resume";
import type {
  BlueprintCategory,
  BlueprintSection,
  ShortlistedBlueprint,
} from "@/lib/resume/blueprints";
import type { GalleryTheme } from "@/lib/resume/gallery-themes";

type ResumeLayout = "ats" | "executive" | undefined;

const RESUME_PAPER_WIDTH = 794;
const RESUME_PAPER_HEIGHT = 1123;

const MATTE_PALETTES = [
  "#E7E5CD",
  "#E4DCEA",
  "#D9E6DA",
  "#DCE5EE",
  "#EDE1DA",
  "#ECE7D8",
  "#E2E6EC",
  "#DDE8E2",
  "#EDE2E6",
];

const CATEGORY_LABELS: Record<Exclude<BlueprintCategory, "all">, string> = {
  students: "Students & Interns",
  engineering: "Engineering",
  data: "Data & AI",
  product: "Product & Design",
  business: "Business & Finance",
};

const SECTION_LABELS: Record<BlueprintSection, string> = {
  profile: "Profile",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
};

const FEATURED_IDS = new Set(SHORTLISTED_BLUEPRINTS.slice(0, 3).map(({ id }) => id));
const MARQUEE_BLUEPRINTS = SHORTLISTED_BLUEPRINTS.slice(0, 14);

function ResumeSheet({
  blueprint,
  index,
  theme,
  expanded = false,
}: {
  blueprint: ShortlistedBlueprint;
  index: number;
  theme: GalleryTheme;
  expanded?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [stageWidth, setStageWidth] = useState(expanded ? 500 : 280);
  const [contentHeight, setContentHeight] = useState(RESUME_PAPER_HEIGHT);
  const csv = useMemo(
    () => (expanded ? blueprintToCsv(blueprint) : blueprintPreviewToCsv(blueprint)),
    [blueprint, expanded],
  );
  const layout: ResumeLayout = theme.ats
    ? "ats"
    : theme.id === "resume-boardroom"
      ? "executive"
      : undefined;
  const srcDoc = useMemo(
    () => buildResumeThumbnailDocument(csv, theme.css, layout),
    [csv, layout, theme.css],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const width = stage.getBoundingClientRect().width;
      if (width > 0) setStageWidth(width);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleHeight(event: MessageEvent) {
      const height = event.data?.height;
      if (
        event.source !== frameRef.current?.contentWindow ||
        event.data?.type !== "vizify:resume-thumbnail-height" ||
        typeof height !== "number" ||
        !Number.isFinite(height) ||
        height < RESUME_PAPER_HEIGHT
      ) {
        return;
      }
      setContentHeight(height);
    }

    window.addEventListener("message", handleHeight);
    return () => window.removeEventListener("message", handleHeight);
  }, []);

  const maxWidth = expanded ? 500 : 280;
  const scale = Math.min(1, Math.min(stageWidth, maxWidth) / RESUME_PAPER_WIDTH);
  const previewHeight = expanded ? contentHeight : RESUME_PAPER_HEIGHT;
  const scaledWidth = Math.round(RESUME_PAPER_WIDTH * scale);
  const scaledHeight = Math.ceil(previewHeight * scale);

  return (
    <div
      className="flex min-h-[226px] items-center justify-center overflow-hidden px-4 py-4 sm:px-5"
      style={{ backgroundColor: MATTE_PALETTES[index % MATTE_PALETTES.length] }}
    >
      <div
        ref={stageRef}
        className={`flex w-full justify-center ${expanded ? "max-w-[500px]" : "max-w-[280px]"}`}
      >
        <div
          className="relative overflow-hidden rounded-[9px] border border-black/[0.06] bg-white shadow-[0_8px_18px_rgba(0,0,0,0.08)] transition-transform duration-300 group-hover:-translate-y-1"
          style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
        >
          <iframe
            ref={frameRef}
            title={`Resume preview: ${blueprint.title}`}
            sandbox="allow-scripts"
            scrolling="no"
            srcDoc={srcDoc}
            className="pointer-events-none absolute left-0 top-0 block origin-top-left border-0 bg-white"
            style={{
              width: `${RESUME_PAPER_WIDTH}px`,
              height: `${previewHeight}px`,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function TemplateCard({
  blueprint,
  index,
  theme,
  onPreview,
}: {
  blueprint: ShortlistedBlueprint;
  index: number;
  theme: GalleryTheme;
  onPreview: (blueprint: ShortlistedBlueprint) => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-zinc-200 bg-white transition-colors hover:border-zinc-500">
      <button
        type="button"
        aria-label={`Preview ${blueprint.title}`}
        onClick={() => onPreview(blueprint)}
        className="w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-blue-600"
      >
        <ResumeSheet blueprint={blueprint} index={index} theme={theme} />
      </button>
      <div className="flex flex-1 flex-col justify-between gap-4 border-t border-zinc-200 px-[16px] py-[13px]">
        <div>
          <p className="truncate text-[10px] text-zinc-500">
            {CATEGORY_LABELS[blueprint.category]} <span aria-hidden="true">·</span>{" "}
            <span className="text-zinc-700">Role-based</span>
          </p>
          <h3 className="mt-[5px] text-[14px] leading-[1.35] font-semibold tracking-[-0.02em] text-zinc-950">
            <button
              type="button"
              onClick={() => onPreview(blueprint)}
              className="cursor-pointer text-left hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {blueprint.title}
            </button>
          </h3>
        </div>
        <div className="flex items-center justify-between gap-3 text-[11px]">
          <button
            type="button"
            onClick={() => onPreview(blueprint)}
            className="cursor-pointer rounded-sm text-zinc-600 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Preview
          </button>
          <Link
            href={`/editor?template=${encodeURIComponent(blueprint.id)}`}
            className="inline-flex items-center gap-1 rounded-sm font-semibold text-zinc-950 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Use template <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function TemplateGallery({
  fullPage = false,
  themes,
}: {
  fullPage?: boolean;
  themes: GalleryTheme[];
}) {
  const [category, setCategory] = useState<BlueprintCategory>(fullPage ? "all" : "all");
  const [query, setQuery] = useState("");
  const [previewBlueprint, setPreviewBlueprint] = useState<ShortlistedBlueprint | null>(null);

  useEffect(() => {
    if (!previewBlueprint) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewBlueprint(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewBlueprint]);

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return SHORTLISTED_BLUEPRINTS.filter((blueprint) => {
      if (!fullPage && category === "all" && !FEATURED_IDS.has(blueprint.id)) return false;
      if (category !== "all" && blueprint.category !== category) return false;
      if (!fullPage || !normalizedQuery) return true;
      const searchableFields = [
        blueprint.title,
        blueprint.roleTrack,
        blueprint.level,
        blueprint.whyShortlisted,
        blueprint.starterData.headline,
        ...blueprint.starterData.skills,
      ];
      return searchableFields.join(" ").toLowerCase().includes(normalizedQuery);
    });
  }, [category, fullPage, query]);
  const visibleTemplates = fullPage ? filteredTemplates : filteredTemplates.slice(0, 3);
  const filters = fullPage
    ? BLUEPRINT_CATEGORIES
    : [
        { id: "all" as const, label: "Featured roles" },
        ...BLUEPRINT_CATEGORIES.filter(({ id }) => id !== "all"),
      ];
  const Heading = fullPage ? "h1" : "h2";
  const themeById = useMemo(() => new Map(themes.map((theme) => [theme.id, theme])), [themes]);
  const getTheme = (blueprint: ShortlistedBlueprint) => {
    const themeId = getBlueprintThemeId(blueprint);
    const theme = themeById.get(themeId);
    if (!theme) throw new Error(`Missing preview CSS for resume template theme: ${themeId}`);
    return theme;
  };
  const previewIndex = previewBlueprint
    ? SHORTLISTED_BLUEPRINTS.findIndex(({ id }) => id === previewBlueprint.id)
    : 0;

  return (
    <section
      id={fullPage ? undefined : "templates"}
      className={
        fullPage
          ? "bg-white px-4 py-[52px] sm:px-6 sm:py-[72px] lg:px-8"
          : "scroll-mt-[64px] border-b border-zinc-200 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      }
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <p className="text-[12px] font-medium text-zinc-500">
              {fullPage
                ? `The Vizify Template Library · ${SHORTLISTED_BLUEPRINTS.length} role layouts`
                : "01. Start with a role"}
            </p>
            <Heading className="mt-[8px] font-serif text-[clamp(2rem,4vw,2.8rem)] leading-[1.08] tracking-[-0.04em] text-zinc-950">
              {fullPage
                ? "Start with a role, not a blank page."
                : "Make it yours from the first line."}
            </Heading>
            <p className="mt-[10px] max-w-[620px] text-[13px] leading-6 text-zinc-600 sm:text-[14px]">
              {fullPage
                ? "Explore resume starters tailored to specific roles, with editable examples and clear, ATS-friendly structure."
                : "Role-based, single-column layouts built around the experience and skills each profession needs. Fill in your details once and switch styles anytime."}
            </p>
          </div>
          {!fullPage && (
            <Link
              href="/templates"
              className="inline-flex h-[40px] shrink-0 items-center justify-center gap-2 self-start rounded-[9px] border border-zinc-300 px-[14px] text-[11px] font-semibold text-zinc-900 transition-colors hover:border-zinc-500 hover:bg-zinc-50 lg:self-auto"
            >
              View all {SHORTLISTED_BLUEPRINTS.length} templates <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>

        {fullPage && (
          <div className="relative mt-6 max-w-[380px]">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by role or skill…"
              aria-label="Filter templates by role or skill"
              className="h-[44px] w-full rounded-[9px] border border-zinc-300 bg-white px-[14px] pr-[40px] text-[12px] text-zinc-950 placeholder:text-zinc-500 focus:border-black focus:outline-none"
            />
          </div>
        )}

        <div className="mt-[22px] flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <nav
            aria-label={
              fullPage ? "Filter templates by category" : "Filter featured templates by role"
            }
            className="flex max-w-full flex-wrap gap-[3px] rounded-[10px] border border-zinc-200 bg-[#f7f7f5] p-[4px]"
          >
            {filters.map((item) => {
              const isActive = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCategory(item.id)}
                  className={`min-h-[31px] cursor-pointer rounded-[7px] px-[11px] text-[10px] font-medium transition-colors ${
                    isActive
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
          <p className="text-[10px] text-zinc-500">
            {fullPage
              ? `Showing ${filteredTemplates.length} of ${SHORTLISTED_BLUEPRINTS.length} templates`
              : "Click any sheet to inspect full page · Free PDF export"}
          </p>
        </div>

        {visibleTemplates.length === 0 ? (
          <div className="mt-[20px] rounded-[12px] border border-zinc-200 bg-white p-8 text-center">
            <p className="text-[14px] font-semibold text-zinc-950">
              No templates match your current filters.
            </p>
            <p className="mt-1 text-[12px] text-zinc-600">Try a different role or skill.</p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
              className="mt-4 cursor-pointer rounded-[8px] bg-black px-4 py-2 text-[11px] font-semibold text-white hover:bg-zinc-800"
            >
              Show all {SHORTLISTED_BLUEPRINTS.length} templates
            </button>
          </div>
        ) : (
          <div className="mt-[18px] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTemplates.map((blueprint) => (
              <TemplateCard
                key={blueprint.id}
                blueprint={blueprint}
                index={SHORTLISTED_BLUEPRINTS.findIndex(({ id }) => id === blueprint.id)}
                theme={getTheme(blueprint)}
                onPreview={setPreviewBlueprint}
              />
            ))}
          </div>
        )}

        {!fullPage && (
          <>
            <div className="mt-[26px] flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-[16px]">
              <p className="text-[10px] text-zinc-500">
                Popular role-based formats — click any to preview
              </p>
              <Link
                href="/templates"
                className="text-[10px] font-semibold text-zinc-950 hover:text-blue-700"
              >
                Explore all {SHORTLISTED_BLUEPRINTS.length} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div
              className="template-marquee mt-[8px]"
              role="region"
              aria-label="Popular resume templates"
            >
              <div className="template-marquee-track">
                {[false, true].map((isDuplicate) => (
                  <div
                    key={String(isDuplicate)}
                    className="template-marquee-group"
                    aria-hidden={isDuplicate}
                    inert={isDuplicate}
                  >
                    {MARQUEE_BLUEPRINTS.map((blueprint) => (
                      <span key={blueprint.id} className="inline-flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Preview ${blueprint.title}`}
                          onClick={() => setPreviewBlueprint(blueprint)}
                          className="cursor-pointer whitespace-nowrap text-[11px] font-semibold text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          {blueprint.title}
                        </button>
                        <span aria-hidden="true" className="text-[15px] text-zinc-300">
                          /
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {previewBlueprint && (
        <div
          className="template-preview-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setPreviewBlueprint(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-preview-title"
            className="template-preview-dialog my-auto max-h-[92vh] w-full max-w-[900px] overflow-hidden rounded-[14px] border border-zinc-200 bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4">
              <div>
                <p className="text-[10px] text-zinc-500">
                  {CATEGORY_LABELS[previewBlueprint.category]} · Role-based ·{" "}
                  {previewBlueprint.level}
                </p>
                <h3
                  id="template-preview-title"
                  className="mt-1 font-serif text-[20px] leading-tight text-zinc-950"
                >
                  {previewBlueprint.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close template preview"
                onClick={() => setPreviewBlueprint(null)}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
              >
                ×
              </button>
            </header>
            <div className="grid max-h-[calc(92vh-78px)] grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_290px]">
              <div
                className="flex justify-center p-5 sm:p-8"
                style={{
                  backgroundColor: MATTE_PALETTES[previewIndex % MATTE_PALETTES.length],
                }}
              >
                <ResumeSheet
                  blueprint={previewBlueprint}
                  index={previewIndex}
                  theme={getTheme(previewBlueprint)}
                  expanded
                />
              </div>
              <aside className="flex flex-col justify-between gap-6 border-t border-zinc-200 bg-[#fafaf8] p-5 lg:border-l lg:border-t-0">
                <div className="space-y-5">
                  <div>
                    <h4 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                      Why this layout works
                    </h4>
                    <p className="mt-2 text-[12px] leading-relaxed text-zinc-800">
                      {previewBlueprint.whyShortlisted}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
                      {previewBlueprint.roleTrack}
                    </p>
                  </div>
                  <div className="border-t border-zinc-200 pt-4">
                    <h4 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                      Section order
                    </h4>
                    <ol className="mt-2 space-y-1.5">
                      {previewBlueprint.recommendedOrder.map((section, index) => (
                        <li key={section} className="flex gap-2 text-[11px] text-zinc-700">
                          <span className="font-mono text-zinc-400">0{index + 1}</span>
                          <span>{SECTION_LABELS[section]}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="border-t border-zinc-200 pt-4">
                    <h4 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                      ATS highlights
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {previewBlueprint.highlights.map((highlight) => (
                        <li key={highlight} className="text-[11px] leading-relaxed text-zinc-700">
                          <span aria-hidden="true" className="mr-1 text-emerald-700">
                            ✓
                          </span>
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Link
                  href={`/editor?template=${encodeURIComponent(previewBlueprint.id)}`}
                  className="flex h-[42px] items-center justify-center gap-2 rounded-[8px] bg-black text-[12px] font-semibold text-white hover:bg-zinc-800"
                >
                  Use this template <span aria-hidden="true">↗</span>
                </Link>
              </aside>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

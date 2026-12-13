"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/Icons";
import { jetbrains } from "@/lib/fonts";
import { defineEditorTheme, EDITOR_THEME } from "@/lib/monaco-theme";

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <textarea className="h-full w-full p-3 font-mono text-sm" />,
});

const EDITOR_OPTIONS = {
  fontFamily: jetbrains.style.fontFamily,
  fontSize: 14,
  lineHeight: 24,
  wordWrap: "on",
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 2,
  padding: { top: 16, bottom: 16 },
  glyphMargin: false,
  folding: false,
  lineNumbersMinChars: 3,
  lineDecorationsWidth: 8,
  renderLineHighlight: "none",
  overviewRulerLanes: 0,
  colorDecorators: false,
  bracketPairColorization: { enabled: false },
  guides: { indentation: false, bracketPairs: false },
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
} as const;

type Props = {
  label: string;
  filename: string;
  /** Control shown on the right of the pane header (theme select). */
  action?: ReactNode;
  language: string;
  value: string;
  collapsed: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
};

type EditorBoundaryProps = Pick<Props, "label" | "value" | "onChange"> & {
  children: ReactNode;
};

class EditorBoundary extends Component<EditorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Monaco editor failed to load", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <textarea
          aria-label={`${this.props.label} editor`}
          className="h-full w-full p-3 font-mono text-sm"
          value={this.props.value}
          onChange={(event) => this.props.onChange(event.currentTarget.value)}
        />
      );
    }
    return this.props.children;
  }
}

export default function EditorPane({
  label,
  filename,
  action,
  language,
  value,
  collapsed,
  onToggle,
  onChange,
}: Props) {
  return (
    <div
      className={`flex min-h-0 w-full flex-col overflow-clip rounded-[12px] bg-ed ${
        collapsed ? "shrink-0" : "flex-1"
      }`}
    >
      <div
        className={`flex h-[40px] shrink-0 items-center justify-between bg-ed2 px-[12px] font-mono text-[12px] font-medium ${
          collapsed ? "" : "border-b border-edline"
        }`}
      >
        <div className="flex items-center gap-[8px]">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-label={`${collapsed ? "Expand" : "Collapse"} ${label} pane`}
            className="flex size-[20px] cursor-pointer items-center justify-center rounded-[4px] text-eddim transition-colors hover:bg-edline hover:text-edtext focus-visible:outline-2 focus-visible:outline-accent-light"
          >
            <ChevronDownIcon
              className={`size-[16px] transition-transform ${collapsed ? "-rotate-90" : ""}`}
            />
          </button>
          <span className="tracking-[0.72px] text-eddim">{label}</span>
          <span className="rounded-[6px] bg-edline px-[8px] py-[5px] text-edtext">{filename}</span>
        </div>
        {action}
      </div>
      {!collapsed && (
        <div className="min-h-0 flex-1">
          <EditorBoundary label={label} value={value} onChange={onChange}>
            <Editor
              theme={EDITOR_THEME}
              language={language}
              value={value}
              beforeMount={defineEditorTheme}
              onMount={(_, monaco) => {
                document.fonts.ready.then(() => monaco.editor.remeasureFonts());
              }}
              onChange={(v) => onChange(v ?? "")}
              options={EDITOR_OPTIONS}
            />
          </EditorBoundary>
        </div>
      )}
    </div>
  );
}

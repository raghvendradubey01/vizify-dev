import { describe, expect, it } from "vitest";
import { loadResumeThemes } from "./themes/load";

describe("Ledger resume theme", () => {
  it("is registered and loads its stylesheet", () => {
    const theme = loadResumeThemes().find((item) => item.id === "resume-ledger");

    expect(theme?.name).toBe("Ledger");
    expect(theme?.css).toContain(".resume .r-head::after");
  });

  it("stacks section content and wraps contact details on mobile", () => {
    const theme = loadResumeThemes().find((item) => item.id === "resume-ledger");

    expect(theme?.css).toContain(
      ".resume .r-sec {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);",
    );
    expect(theme?.css).toContain("flex-wrap: wrap;\n    gap: 4px 8px;\n    font-size: 10px;");
  });
});

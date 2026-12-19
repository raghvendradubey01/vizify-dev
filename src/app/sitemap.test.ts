import { describe, expect, it } from "vitest";
import { SHORTLISTED_BLUEPRINTS } from "@/lib/resume/blueprints";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("includes only canonical public information and shortlisted role pages", () => {
    const urls = sitemap().map((entry) => entry.url);

    const roleUrls = SHORTLISTED_BLUEPRINTS.map(
      (blueprint) => `https://www.vizify.dev/templates/${blueprint.id.replace(/^role-/, "")}`,
    );

    expect(urls).toContain("https://www.vizify.dev/");
    expect(urls).toContain("https://www.vizify.dev/privacy");
    expect(urls).toContain("https://www.vizify.dev/terms");
    expect(urls).not.toContain("https://www.vizify.dev/editor");
    expect(urls).not.toContain("https://www.vizify.dev/templates");
    expect(urls).toEqual(expect.arrayContaining(roleUrls));
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((url) => url.startsWith("https://www.vizify.dev/"))).toBe(true);
    expect(sitemap().every((entry) => entry.lastModified === undefined)).toBe(true);
  });
});

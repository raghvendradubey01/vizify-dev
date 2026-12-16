import { describe, expect, it } from "vitest";
import { parseCsv } from "@/lib/csv-parser";
import { updateResumeCsvField } from "./inline-edit";

describe("updateResumeCsvField", () => {
  it("updates the requested resume field without changing other rows", () => {
    const csv = [
      "section,title,subtitle,date,details",
      "Name,Jordan Lee,Software Engineer,,",
      "Summary,,,,Builds reliable systems",
      "Experience,Example Co,Engineer,2022-2024,Improved search",
    ].join("\n");

    const next = parseCsv(
      updateResumeCsvField(csv, {
        rowIndex: 2,
        field: "details",
        value: "Builds useful products",
      }),
    );

    expect(next[2]).toEqual(["Summary", "", "", "", "Builds useful products"]);
    expect(next[3]).toEqual([
      "Experience",
      "Example Co",
      "Engineer",
      "2022-2024",
      "Improved search",
    ]);
  });

  it("updates one pipe-separated bullet while preserving its siblings", () => {
    const csv = [
      "section,title,subtitle,date,details",
      "Experience,Example Co,Engineer,2022-2024,Improved search|Reduced latency",
    ].join("\n");

    const next = parseCsv(
      updateResumeCsvField(csv, {
        rowIndex: 1,
        field: "details",
        itemIndex: 1,
        value: "Reduced response times",
      }),
    );

    expect(next[1]?.[4]).toBe("Improved search|Reduced response times");
  });

  it("rejects stale row and list-item targets", () => {
    const csv = "section,title,subtitle,date,details\nName,Jordan Lee,Engineer,,";

    expect(() =>
      updateResumeCsvField(csv, { rowIndex: 9, field: "title", value: "New name" }),
    ).toThrow("no longer exists");
    expect(() =>
      updateResumeCsvField(csv, {
        rowIndex: 1,
        field: "details",
        itemIndex: 2,
        value: "New bullet",
      }),
    ).toThrow("list item no longer exists");
  });
});

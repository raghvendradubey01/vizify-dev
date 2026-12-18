import { describe, expect, it } from "vitest";
import { parseCsv } from "@/lib/csv-parser";
import {
  copyResumeCsvRows,
  deleteResumeCsvRows,
  insertResumeCsvRows,
  updateResumeCsvField,
  updateResumeCsvFields,
} from "./inline-edit";

describe("resume block row commands", () => {
  const csv = [
    "section,title,subtitle,date,details",
    "Name,Jordan Lee,Software Engineer,,",
    "Experience,Example Co,Engineer,2022-2024,Improved search",
    "Experience,Another Co,Designer,2020-2022,Shipped updates",
  ].join("\n");

  it("copies and duplicates selected rows directly after the selection", () => {
    const copiedRows = copyResumeCsvRows(csv, [2]);
    const inserted = insertResumeCsvRows(csv, copiedRows, 2);
    const rows = parseCsv(inserted.csv);

    expect(inserted.insertedRowIndices).toEqual([3]);
    expect(rows[2]).toEqual(rows[3]);
    expect(rows[4]?.[1]).toBe("Another Co");
  });

  it("deletes selected rows without changing the CSV header", () => {
    const rows = parseCsv(deleteResumeCsvRows(csv, [2]));

    expect(rows[0]).toEqual(["section", "title", "subtitle", "date", "details"]);
    expect(rows[1]?.[1]).toBe("Jordan Lee");
    expect(rows[2]?.[1]).toBe("Another Co");
  });

  it("rejects stale rows and empty paste data", () => {
    expect(() => copyResumeCsvRows(csv, [8])).toThrow("no longer exists");
    expect(() => insertResumeCsvRows(csv, [])).toThrow("empty or invalid");
  });
});

describe("updateResumeCsvField", () => {
  it("commits several fields from one logical block together", () => {
    const csv = [
      "section,title,subtitle,date,details",
      "Experience,Example Co,Engineer,2022-2024,Improved search|Reduced latency",
    ].join("\n");
    const rows = parseCsv(
      updateResumeCsvFields(csv, [
        { rowIndex: 1, field: "title", value: "Senior Engineer" },
        { rowIndex: 1, field: "details", itemIndex: 1, value: "Cut response times" },
      ]),
    );

    expect(rows[1]).toEqual([
      "Experience",
      "Senior Engineer",
      "Engineer",
      "2022-2024",
      "Improved search|Cut response times",
    ]);
  });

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

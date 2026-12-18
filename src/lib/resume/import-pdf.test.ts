import { describe, expect, it } from "vitest";
import { parseCsv } from "../csv-parser";
import { pdfTextToResumeCsv, ResumePdfImportError } from "./import-pdf";

describe("pdfTextToResumeCsv", () => {
  it("maps common resume sections to editable resume rows", () => {
    const csv = pdfTextToResumeCsv(
      [
        "ANJALI MISHRA",
        "Software Engineer",
        "+91 9876543210 | Pune, India | anjali@example.com | linkedin.com/in/anjali",
        "SUMMARY",
        "Built reliable backend services for growing teams.",
        "EXPERIENCE",
        "Software Engineer | Northwind Labs | Nov 2024 - Present",
        "• Improved deployment reliability.",
        "Backend Engineer | Brightpath Media | Jun 2024 - Sep 2024",
        "• Built internal publishing tools.",
        "EDUCATION",
        "B.Tech Computer Science | VIT | 2020 - 2024",
        "SKILLS",
        "TypeScript, React, SQL",
      ].join("\n"),
    );
    const rows = parseCsv(csv);

    expect(rows.find((row) => row[0] === "Name")).toEqual([
      "Name",
      "ANJALI MISHRA",
      "Software Engineer",
      "",
      "",
    ]);
    expect(rows.find((row) => row[0] === "Email")?.[4]).toBe("anjali@example.com");
    expect(rows.find((row) => row[0] === "Phone")?.[4]).toBe("+91 9876543210");
    expect(rows.find((row) => row[0] === "Location")?.[4]).toBe("Pune, India");
    expect(rows.find((row) => row[0] === "LinkedIn")?.[4]).toBe("linkedin.com/in/anjali");
    expect(rows.find((row) => row[0] === "About Me")?.[4]).toContain(
      "Built reliable backend services",
    );
    expect(rows.filter((row) => row[0] === "Work Experience")).toHaveLength(2);
    expect(rows.find((row) => row[0] === "Education")).toEqual([
      "Education",
      "B.Tech Computer Science",
      "VIT",
      "2020 - 2024",
      "",
    ]);
    expect(rows.find((row) => row[0] === "Skills")?.[4]).toBe("TypeScript|React|SQL");
  });

  it("reports scanned PDFs that contain no selectable text", () => {
    expect(() => pdfTextToResumeCsv(" \n ")).toThrow(ResumePdfImportError);
    expect(() => pdfTextToResumeCsv("image-only resume")).toThrow("Could not find resume sections");
  });

  it("preserves a summary that appears before the first section heading", () => {
    const csv = pdfTextToResumeCsv(
      [
        "NADIA PATEL",
        "Data Analyst",
        "Analyst experienced in building reliable reporting systems.",
        "EXPERIENCE",
        "Data Analyst | Northstar | 2022 - Present",
        "EDUCATION",
        "BSc Statistics | State University | 2018 - 2022",
      ].join("\n"),
    );

    expect(parseCsv(csv).find((row) => row[0] === "About Me")?.[4]).toContain(
      "building reliable reporting systems",
    );
  });
});

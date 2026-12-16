import { parseCsv } from "../csv-parser";
import { withResumeHeader } from "./normalize";
import { readWideResumeRows } from "./wide-format";

export type AtsCheckMetrics = {
  pageCount?: number;
  longBulletCount?: number;
  photo?: boolean;
};

export function checkAts(csv: string, metrics: AtsCheckMetrics = {}): string[] {
  const table = withResumeHeader(parseCsv(csv));
  const header = table[0]?.map((value) => value.trim().toLowerCase()) ?? [];
  const sectionIndex = header.indexOf("section");
  const detailsIndex = header.indexOf("details");
  const rows =
    sectionIndex >= 0
      ? table.slice(1).map((row) => ({
          section: (row[sectionIndex] ?? "").trim().toLowerCase(),
          details: detailsIndex >= 0 ? (row[detailsIndex] ?? "").trim() : "",
        }))
      : (readWideResumeRows(table) ?? []).map(({ section, details }) => ({
          section: section.toLowerCase(),
          details,
        }));
  const sections = rows.map(({ section }) => section);
  const contactLine = rows
    .filter(({ section }) => ["contact", "email", "phone"].includes(section))
    .map(({ details }) => details)
    .join(" ");
  const hasEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(contactLine);
  const hasPhone = /\+?\d[\d\s().-]{6,}\d/.test(contactLine);
  const hasPhoto =
    metrics.photo === true ||
    rows.some(({ section, details }) => section === "photo" && Boolean(details));
  const warnings: string[] = [];

  if (!sections.some((section) => /experience|employment|work/.test(section))) {
    warnings.push("Add an Experience section.");
  }
  if (!sections.some((section) => /education|academic/.test(section))) {
    warnings.push("Add an Education section.");
  }
  if (!hasEmail || !hasPhone) {
    warnings.push("Add both an email address and phone number to the contact line.");
  }
  if ((metrics.longBulletCount ?? 0) > 0) {
    warnings.push("Shorten bullets that wrap to more than two lines.");
  }
  if ((metrics.pageCount ?? 1) > 1) {
    warnings.push("This resume spans more than one page.");
  }
  if (hasPhoto) warnings.push("Remove the photo for ATS submission; ATS templates ignore photos.");

  return warnings;
}

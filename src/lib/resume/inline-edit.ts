import { parseCsv } from "@/lib/csv-parser";
import { toCsv } from "@/lib/csv-serialize";
import { withResumeHeader } from "./normalize";

export type ResumeInlineEditField = "section" | "title" | "subtitle" | "date" | "details";

export interface ResumeInlineEdit {
  rowIndex: number;
  field: ResumeInlineEditField;
  value: string;
  itemIndex?: number;
}

export function updateResumeCsvField(csv: string, edit: ResumeInlineEdit): string {
  const rows = withResumeHeader(parseCsv(csv));
  const header = rows[0]?.map((value) => value.trim().toLowerCase()) ?? [];
  const columnIndex = header.indexOf(edit.field);

  if (!Number.isInteger(edit.rowIndex) || edit.rowIndex < 1 || edit.rowIndex >= rows.length) {
    throw new RangeError("The resume field no longer exists.");
  }
  if (columnIndex < 0) {
    throw new Error(`The resume CSV is missing the "${edit.field}" column.`);
  }
  if (typeof edit.value !== "string") {
    throw new TypeError("The edited resume value must be text.");
  }
  if (edit.field === "section" && !edit.value.trim()) {
    throw new Error("A resume section name cannot be empty.");
  }

  const row = rows[edit.rowIndex];
  if (!row) throw new RangeError("The resume field no longer exists.");

  if (edit.itemIndex !== undefined) {
    if (edit.field !== "details" || !Number.isInteger(edit.itemIndex) || edit.itemIndex < 0) {
      throw new RangeError("The resume list item is invalid.");
    }

    const items = (row[columnIndex] ?? "").split("|");
    if (edit.itemIndex >= items.length) {
      throw new RangeError("The resume list item no longer exists.");
    }
    items[edit.itemIndex] = edit.value.trim();
    row[columnIndex] = items.join("|");
  } else {
    row[columnIndex] = edit.value.trim();
  }

  return `${toCsv(rows)}\n`;
}

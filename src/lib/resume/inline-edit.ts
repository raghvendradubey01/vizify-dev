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

function resumeRows(csv: string): string[][] {
  return withResumeHeader(parseCsv(csv));
}

function validatedRowIndices(rowCount: number, rowIndices: number[]): number[] {
  const uniqueIndices = [...new Set(rowIndices)].sort((left, right) => left - right);
  if (
    uniqueIndices.length === 0 ||
    uniqueIndices.some(
      (rowIndex) => !Number.isInteger(rowIndex) || rowIndex < 1 || rowIndex >= rowCount,
    )
  ) {
    throw new RangeError("The selected resume block no longer exists.");
  }
  return uniqueIndices;
}

export function copyResumeCsvRows(csv: string, rowIndices: number[]): string[][] {
  const rows = resumeRows(csv);
  return validatedRowIndices(rows.length, rowIndices).map((rowIndex) => [
    ...(rows[rowIndex] ?? []),
  ]);
}

export function insertResumeCsvRows(
  csv: string,
  copiedRows: string[][],
  afterIndex?: number,
): { csv: string; insertedRowIndices: number[] } {
  const rows = resumeRows(csv);
  if (
    copiedRows.length === 0 ||
    copiedRows.some((row) => row.some((value) => typeof value !== "string"))
  ) {
    throw new TypeError("The copied resume block is empty or invalid.");
  }

  const insertionIndex = afterIndex ?? rows.length - 1;
  if (!Number.isInteger(insertionIndex) || insertionIndex < 0 || insertionIndex >= rows.length) {
    throw new RangeError("The selected resume location no longer exists.");
  }

  const insertedRowIndices = copiedRows.map((_, index) => insertionIndex + index + 1);
  rows.splice(insertionIndex + 1, 0, ...copiedRows.map((row) => [...row]));
  return { csv: `${toCsv(rows)}\n`, insertedRowIndices };
}

export function deleteResumeCsvRows(csv: string, rowIndices: number[]): string {
  const rows = resumeRows(csv);
  const selectedRows = validatedRowIndices(rows.length, rowIndices);
  selectedRows.reverse().forEach((rowIndex) => rows.splice(rowIndex, 1));
  return `${toCsv(rows)}\n`;
}

export function updateResumeCsvField(csv: string, edit: ResumeInlineEdit): string {
  const rows = resumeRows(csv);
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

export function updateResumeCsvFields(csv: string, edits: ResumeInlineEdit[]): string {
  if (edits.length === 0) throw new RangeError("No resume fields were changed.");
  return edits.reduce((nextCsv, edit) => updateResumeCsvField(nextCsv, edit), csv);
}

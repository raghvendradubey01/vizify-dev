const RESUME_COLUMNS = ["section", "title", "subtitle", "date", "details"] as const;
const MAX_PDF_SIZE = 20 * 1024 * 1024;
const MAX_PDF_PAGES = 20;
const MONTH_PATTERN =
  "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATE_PATTERN = new RegExp(
  `\\b(?:${MONTH_PATTERN}\\s+)?(?:19|20)\\d{2}(?:\\s*(?:-|–|—|to)\\s*(?:${MONTH_PATTERN}\\s+)?(?:19|20)\\d{2}|\\s*(?:-|–|—|to)\\s*(?:present|current))?`,
  "i",
);

type PdfTextLine = {
  text: string;
  x: number;
  y: number;
};

type ResumeSection =
  "summary" | "experience" | "education" | "skills" | "projects" | "certifications" | "other";

type ResumeEntry = {
  heading: string;
  details: string[];
};

export class ResumePdfImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResumePdfImportError";
  }
}

function quoteCsv(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function toResumeCsv(rows: string[][]): string {
  return [RESUME_COLUMNS.join(","), ...rows.map((row) => row.map(quoteCsv).join(","))].join("\n");
}

function cleanLine(value: string): string {
  return value
    .replace(/[\u2022\u25a0\u25aa\u25cf\u25e6\u25ab\u25cb\u25b8\u25b9\u25ba\u25c6]/g, " ")
    .replace(/^\s*[-*]\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function findSection(line: string): ResumeSection | null {
  const heading = line.replace(/:$/, "").trim().toLowerCase();
  if (/^(?:professional\s+)?(?:summary|profile|objective|about(?:\s+me)?)$/.test(heading)) {
    return "summary";
  }
  if (/^(?:(?:professional|work)\s+)?(?:experience|employment|work history)$/.test(heading)) {
    return "experience";
  }
  if (/^(?:education|academic background)$/.test(heading)) return "education";
  if (/^(?:technical\s+)?skills(?:\s+and\s+technologies)?$/.test(heading)) return "skills";
  if (/^(?:selected\s+)?projects$/.test(heading)) return "projects";
  if (/^(?:certifications?|licenses?|awards|honors|honours)$/.test(heading)) {
    return "certifications";
  }
  if (/^(?:languages|publications|volunteer experience|interests)$/.test(heading)) {
    return "other";
  }
  return null;
}

function isContactLine(line: string): boolean {
  return (
    /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(line) ||
    /(?:https?:\/\/|www\.|linkedin\.com\/)/i.test(line) ||
    /\+?\d[\d\s().-]{7,}\d/.test(line)
  );
}

function extractContactValues(lines: string[], excluded: Set<number>) {
  const text = lines.join(" ");
  const email = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] ?? "";
  const phoneCandidates = text.match(/\+?\d[\d\s().-]{7,}\d/g) ?? [];
  const phone =
    phoneCandidates.find((candidate) => {
      const digits = candidate.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }) ?? "";
  const linkedIn = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,|]+/i)?.[0] ?? "";
  const urls = text.match(/(?:https?:\/\/|www\.)[^\s,|]+/gi) ?? [];
  const domains = text.match(/\b[a-z0-9-]+\.(?:com|org|net|dev|io)\/?[^\s,|]*/gi) ?? [];
  const website =
    urls.find((url) => !/linkedin\.com/i.test(url)) ??
    domains.find((domain) => !/linkedin\.com/i.test(domain)) ??
    "";

  const location = lines.find((line, index) => {
    if (excluded.has(index) || !isContactLine(line)) return false;
    const remainder = line
      .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "")
      .replace(/(?:https?:\/\/|www\.)[^\s,|]+/gi, "")
      .replace(/(?:linkedin\.com\/)[^\s,|]+/gi, "")
      .replace(/\+?\d[\d\s().-]{7,}\d/g, "")
      .replace(/[|·•;]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return (
      remainder.length > 2 &&
      !findSection(remainder) &&
      (/,/.test(remainder) || /^(?:remote|hybrid|on[- ]site)$/i.test(remainder))
    );
  });

  const locationValue = location
    ?.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "")
    .replace(/(?:https?:\/\/|www\.)[^\s,|]+/gi, "")
    .replace(/(?:linkedin\.com\/)[^\s,|]+/gi, "")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "")
    .replace(/[|·•;]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^,|,$/g, "")
    .trim();

  return { email, phone, linkedIn, website, location: locationValue ?? "" };
}

function splitEntries(lines: string[], splitPlainHeadings = false): ResumeEntry[] {
  const entries: ResumeEntry[] = [];
  let current: ResumeEntry | null = null;

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;

    const isBullet = /^\s*(?:[-*•▪◦‣])\s*/.test(rawLine);
    const isHeading =
      !isBullet &&
      (DATE_PATTERN.test(line) ||
        /[|·—–]/.test(line) ||
        (splitPlainHeadings && current?.details.length));

    if (!current) {
      current = { heading: isBullet ? "" : line, details: isBullet ? [line] : [] };
    } else if (isHeading && current.details.length > 0) {
      entries.push(current);
      current = { heading: line, details: [] };
    } else if (isHeading && current.heading) {
      current.heading = `${current.heading} | ${line}`;
    } else if (isBullet || current.heading) {
      current.details.push(line);
    } else {
      current.heading = line;
    }
  }

  if (current) entries.push(current);
  return entries;
}

function entryCells(section: string, entry: ResumeEntry): string[] {
  const date = entry.heading.match(DATE_PATTERN)?.[0] ?? "";
  const heading = entry.heading.replace(DATE_PATTERN, "").trim();
  const parts = heading
    .split(/\s*(?:\||·|•|—|–|\bat\b)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);

  return [section, parts[0] ?? "", parts.slice(1).join(" · "), date, entry.details.join("|")];
}

export function pdfTextToResumeCsv(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    throw new ResumePdfImportError(
      "No selectable text was found in this PDF. Scanned PDFs need OCR and cannot be imported yet.",
    );
  }

  const firstSection = lines.findIndex((line) => findSection(cleanLine(line)) !== null);
  const headerEnd = firstSection < 0 ? Math.min(lines.length, 8) : firstSection;
  const headerIndices = new Set<number>();
  const contactLineIndices = new Set<number>();
  const headerCandidates: Array<{ index: number; text: string }> = [];
  for (let index = 0; index < headerEnd; index += 1) {
    const cleaned = cleanLine(lines[index] ?? "");
    if (!cleaned) continue;
    if (isContactLine(cleaned)) contactLineIndices.add(index);
    const value = cleaned
      .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "")
      .replace(/(?:https?:\/\/|www\.)[^\s,|]+/gi, "")
      .replace(/\+?\d[\d\s().-]{7,}\d/g, "")
      .replace(/[|·•;]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (value && !contactLineIndices.has(index) && !findSection(value)) {
      headerCandidates.push({ index, text: value });
    }
  }

  const nameCandidate = headerCandidates[0];
  if (!nameCandidate) {
    throw new ResumePdfImportError(
      "Could not identify a name in this PDF. Try a text-based resume with the name near the top.",
    );
  }
  headerIndices.add(nameCandidate.index);

  const titleCandidate = headerCandidates.find(
    ({ index }) => index !== nameCandidate.index && index > nameCandidate.index,
  );
  if (titleCandidate) headerIndices.add(titleCandidate.index);

  const contactValues = extractContactValues(lines.slice(0, headerEnd), headerIndices);
  const sections: Record<ResumeSection, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    other: [],
  };
  const preamble: string[] = [];
  let currentSection: ResumeSection | null = null;
  let firstHeaderIndex = Number.POSITIVE_INFINITY;
  for (let index = 0; index < lines.length; index += 1) {
    const rawLine = lines[index] ?? "";
    const line = cleanLine(rawLine);
    const section = findSection(line);
    if (section) {
      currentSection = section;
      firstHeaderIndex = Math.min(firstHeaderIndex, index);
      continue;
    }
    if (headerIndices.has(index) || contactLineIndices.has(index)) continue;
    if (currentSection) sections[currentSection].push(rawLine);
    else preamble.push(rawLine);
  }

  const rows: string[][] = [["Name", nameCandidate.text, titleCandidate?.text ?? "", "", ""]];
  if (contactValues.email) rows.push(["Email", "", "", "", contactValues.email]);
  if (contactValues.phone) rows.push(["Phone", "", "", "", contactValues.phone]);
  if (contactValues.location) rows.push(["Location", "", "", "", contactValues.location]);
  if (contactValues.website) rows.push(["Website", "", "", "", contactValues.website]);
  if (contactValues.linkedIn && contactValues.linkedIn !== contactValues.website) {
    rows.push(["LinkedIn", "", "", "", contactValues.linkedIn]);
  }

  const summary = [...preamble, ...sections.summary].map(cleanLine).filter(Boolean).join(" ");
  if (summary) rows.push(["About Me", "", "", "", summary]);

  for (const entry of splitEntries(sections.experience)) {
    rows.push(entryCells("Work Experience", entry));
  }
  const skills = sections.skills
    .flatMap((line) => cleanLine(line).split(/[,;|]/))
    .map((skill) => skill.trim())
    .filter(Boolean);
  if (skills.length) rows.push(["Skills", "", "", "", skills.join("|")]);
  for (const entry of splitEntries(sections.projects, true)) {
    rows.push(entryCells("Projects", entry));
  }
  for (const entry of splitEntries(sections.education)) {
    rows.push(entryCells("Education", entry));
  }
  for (const line of [...sections.certifications, ...sections.other]) {
    const detail = cleanLine(line);
    if (detail) rows.push(["Additional Information", detail, "", "", ""]);
  }

  if (rows.length === 1 || firstHeaderIndex === Number.POSITIVE_INFINITY) {
    throw new ResumePdfImportError(
      "Could not find resume sections in this PDF. Use a PDF with selectable text and standard section headings.",
    );
  }

  return toResumeCsv(rows);
}

export async function importPdfResume(file: File): Promise<string> {
  if (file.size > MAX_PDF_SIZE) {
    throw new ResumePdfImportError("Choose a PDF smaller than 20 MB.");
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  try {
    if (pdf.numPages > MAX_PDF_PAGES) {
      throw new ResumePdfImportError("Choose a PDF with 20 pages or fewer.");
    }

    const lines: PdfTextLine[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        lines.push({
          text: item.str,
          x: item.transform[4] ?? 0,
          y: item.transform[5] ?? 0,
        });
      }
      lines.push({ text: "", x: 0, y: Number.NEGATIVE_INFINITY });
    }

    const pageLines: string[] = [];
    let currentY: number | null = null;
    let currentLine: PdfTextLine[] = [];
    const flushLine = () => {
      const value = currentLine
        .sort((left, right) => left.x - right.x)
        .map(({ text }) => text)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (value) pageLines.push(value);
      currentLine = [];
    };

    for (const item of lines) {
      if (!Number.isFinite(item.y)) {
        flushLine();
        pageLines.push("");
        currentY = null;
      } else if (currentY === null || Math.abs(item.y - currentY) > 2) {
        flushLine();
        currentY = item.y;
        currentLine.push(item);
      } else {
        currentLine.push(item);
      }
    }
    flushLine();

    return pdfTextToResumeCsv(pageLines.join("\n"));
  } finally {
    await pdf.destroy();
  }
}

import { parseCsv } from "@/lib/csv-parser";
import RESUME_TEMPLATES_HTML from "./templates.html";
import { readWideResumeRows, type ResumeRow } from "./wide-format";
import { safePhotoSrc } from "./photo";
import { withResumeHeader } from "./normalize";
const COLS = ["section", "title", "subtitle", "date", "details"] as const;
type Col = (typeof COLS)[number];
type Row = ResumeRow & { sourceIndex?: number };
type ResumeLayout = "graphic" | "sidebar" | "executive" | "uiux" | "ats";

const RESUME_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Fraunces:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;700&family=IBM+Plex+Sans:wght@400;700&family=Inter:wght@400;700&family=Lato:wght@400;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;700&family=Manrope:wght@400;700&family=Merriweather:wght@400;700&family=Montserrat:wght@400;500;600;700;800&family=Nunito+Sans:wght@400;700&family=Open+Sans:wght@400;600;700&family=Outfit:wght@400;700&family=Playfair+Display:wght@400;700&family=Plus+Jakarta+Sans:wght@400;700&family=Poppins:wght@400;700&family=Raleway:wght@400;500;600;700;800&family=Roboto:wght@400;700&family=Roboto+Slab:wght@600;700;800&family=Source+Sans+3:wght@400;700&family=Source+Serif+4:wght@400;700&family=Space+Grotesk:wght@400;700&display=swap";

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (value: string) => value.replace(/[&<>"']/g, (character) => ESC[character]);
const splitWithIndices = (value: string) =>
  value
    .split("|")
    .map((item, index) => ({ value: item.trim(), index }))
    .filter(({ value }) => Boolean(value));

function editableValue(
  row: Row | undefined,
  field: Col,
  content: string,
  editable: boolean,
  itemIndex?: number,
): string {
  if (!editable || row?.sourceIndex === undefined) return content;
  const itemAttribute = itemIndex === undefined ? "" : ` data-vizify-item="${itemIndex}"`;
  return `<span class="vizify-editable" data-vizify-edit="${field}" data-vizify-row="${row.sourceIndex}"${itemAttribute}>${content}</span>`;
}
const KINDS: [string, RegExp][] = [
  ["about", /about|summary|profile|objective/],
  ["experience", /experience|employment|work/],
  ["education", /education|academic/],
  ["awards", /award|certification/],
  ["skills", /skill/],
  ["languages", /language/],
  ["references", /reference/],
];

const TEMPLATES = new Map(
  Array.from(
    RESUME_TEMPLATES_HTML.matchAll(/<template data-template="([^"]+)">([\s\S]*?)<\/template>/g),
    ([, name, content]) => [name, content.trim()] as const,
  ),
);

const RESUME_PREVIEW_SCRIPT = `<script>
var content = document.getElementById("resume-content");
var pageFit = null;
var pendingEdit = null;
var editStyle = document.createElement("style");
editStyle.textContent = ".vizify-editable{cursor:text;border-radius:4px;transition:background-color 120ms ease,outline-color 120ms ease}.vizify-editable:hover{background:#eff3fe;outline:1px solid rgba(39,111,241,.35)}.vizify-editing{display:block!important;background:#fff;outline:1px solid #276ef1;padding:2px 4px}.vizify-inline-editor textarea,.vizify-inline-editor input{display:block;box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid #276ef1;border-radius:6px;background:#fff;color:#111;font:inherit;line-height:1.45;resize:vertical;outline:none}.vizify-inline-editor textarea{min-height:84px}.vizify-inline-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}.vizify-inline-actions button{border:0;border-radius:5px;padding:6px 12px;font:600 12px Arial,sans-serif;cursor:pointer}.vizify-inline-cancel{background:transparent;color:#555}.vizify-inline-save{background:#111;color:#fff}";
document.head.appendChild(editStyle);
function fitResumeToWidth(settings) {
  if (!content || !settings || !Number.isFinite(settings.pageWidth) || !Number.isFinite(settings.pageHeight)) return;
  var resume = content.querySelector(".resume");
  if (!resume) return;
  document.body.style.padding = "0";
  document.body.style.background = "#fff";
  resume.style.removeProperty("zoom");
  resume.style.setProperty("width", settings.pageWidth + "px", "important");
  resume.style.setProperty("max-width", settings.pageWidth + "px", "important");
  resume.style.setProperty("min-height", settings.pageHeight + "px", "important");
  var contentWidth = Math.max(resume.offsetWidth, resume.scrollWidth);
  var scale = Math.min(1, (settings.pageWidth * 0.985) / contentWidth);
  resume.style.zoom = String(scale);
  resume.style.setProperty("width", settings.pageWidth / scale + "px", "important");
  resume.style.setProperty("max-width", settings.pageWidth / scale + "px", "important");
  resume.style.setProperty("min-height", settings.pageHeight / scale + "px", "important");
}
function reportHeight() {
  requestAnimationFrame(function() {
    var page = content ? content.querySelector(".resume") : null;
    var pageHeight = page ? Math.ceil(page.getBoundingClientRect().height) : 0;
    var pageScrollHeight = page ? Math.ceil(page.scrollHeight) : 0;
    var bottom = content ? content.getBoundingClientRect().bottom + window.scrollY : 0;
    var paddingTop = parseFloat(window.getComputedStyle(document.body).paddingTop) || 0;
    var paddingBottom = parseFloat(window.getComputedStyle(document.body).paddingBottom) || 0;
    var documentOverflow =
      document.documentElement.scrollHeight > document.documentElement.clientHeight
        ? document.documentElement.scrollHeight
        : 0;
    var bodyOverflow =
      document.body.scrollHeight > document.body.clientHeight ? document.body.scrollHeight : 0;
    var height = Math.ceil(Math.max(
      pageHeight,
      pageScrollHeight,
      bottom - paddingTop,
      content ? content.scrollHeight : 0,
      documentOverflow - paddingTop - paddingBottom,
      bodyOverflow - paddingTop - paddingBottom
    ));
    var atsResume = content ? content.querySelector(".resume--ats") : null;
    var pageCount = 1;
    var longBulletCount = 0;
    if (atsResume) {
      var printableHeight = ((297 - 24) * 96) / 25.4;
      var atsMain = atsResume.querySelector("main");
      var resumeContentHeight = atsMain ? atsMain.offsetTop + atsMain.scrollHeight : 0;
      pageCount = Math.max(1, Math.ceil(resumeContentHeight / printableHeight));
      Array.from(atsResume.querySelectorAll(
        'section[data-ats-section="Experience"] .ats-entry li, section[data-ats-section="Projects"] .ats-entry li'
      )).forEach(function(item) {
        var lineHeight = parseFloat(window.getComputedStyle(item).lineHeight) || 14;
        if (item.getBoundingClientRect().height > lineHeight * 2.1) longBulletCount += 1;
      });
    }
    window.parent.postMessage({
      type: "vizify:resume-preview-height",
      height: height,
      pageCount: pageCount,
      longBulletCount: longBulletCount
    }, "*");
  });
}
if (content && window.ResizeObserver) {
  var resizeObserver = new ResizeObserver(reportHeight);
  resizeObserver.observe(content);
  resizeObserver.observe(document.documentElement);
}
window.addEventListener("load", reportHeight);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(function() {
    if (pageFit) fitResumeToWidth(pageFit);
    reportHeight();
  });
}
window.addEventListener("message", function(event) {
  if (event.source !== window.parent || !event.data || event.data.type !== "vizify:resume-preview" || typeof event.data.html !== "string") return;
  if (!content) return;
  if (event.data.layout !== "ats" && !document.getElementById("resume-fonts")) {
    var fontLink = document.createElement("link");
    fontLink.id = "resume-fonts";
    fontLink.rel = "stylesheet";
    fontLink.href = ${JSON.stringify(RESUME_FONTS_URL)};
    fontLink.onload = function() {
      if (pageFit) fitResumeToWidth(pageFit);
      reportHeight();
    };
    document.head.appendChild(fontLink);
  }
  var styleElement = document.getElementById("resume-styles");
  if (styleElement && typeof event.data.css === "string") {
    styleElement.textContent =
      event.data.css +
      "\\n#resume-content .resume .r-head, #resume-content .resume .r-body, #resume-content .resume .r-sec, #resume-content .resume .r-entry, #resume-content .resume .r-line, #resume-content .resume .r-bullets, #resume-content .resume .r-list, #resume-content .resume .r-contact, #resume-content .resume .r-clist, #resume-content .resume .r-side, #resume-content .resume .r-main { min-width: 0 !important; max-width: 100% !important; }" +
      "\\n#resume-content .resume .r-text, #resume-content .resume .r-bullets li, #resume-content .resume .r-list li, #resume-content .resume .r-contact li, #resume-content .resume .r-clist li { overflow-wrap: anywhere !important; }" +
      "\\n#resume-content .resume .r-contact { flex-wrap: wrap !important; }" +
      "\\n#resume-content .resume .r-contact li { white-space: normal !important; }" +
      "\\n@media (prefers-reduced-motion: no-preference) { .resume, .resume * { transition: color 180ms ease, background-color 180ms ease, border-color 180ms ease, font-size 180ms ease, line-height 180ms ease; } }";
  }
  if (typeof event.data.layout === "string") document.body.dataset.layout = event.data.layout;
  else delete document.body.dataset.layout;
  var template = document.createElement("template");
  template.innerHTML = event.data.html;
  function patch(parent, current, next) {
    if (!current) {
      parent.appendChild(next);
      return;
    }
    if (current.nodeType !== next.nodeType || (current.nodeType === 1 && current.tagName !== next.tagName)) {
      parent.replaceChild(next, current);
      return;
    }
    if (current.nodeType === 3) {
      if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
      return;
    }
    if (current.nodeType !== 1) return;
    Array.from(current.attributes).forEach(function(attribute) {
      if (!next.hasAttribute(attribute.name)) current.removeAttribute(attribute.name);
    });
    Array.from(next.attributes).forEach(function(attribute) {
      if (current.getAttribute(attribute.name) !== attribute.value) current.setAttribute(attribute.name, attribute.value);
    });
    var currentChildren = Array.from(current.childNodes);
    var nextChildren = Array.from(next.childNodes);
    nextChildren.forEach(function(child, index) {
      patch(current, currentChildren[index], child);
    });
    currentChildren.slice(nextChildren.length).forEach(function(child) {
      if (child.parentNode === current) current.removeChild(child);
    });
  }
  var currentChildren = Array.from(content.childNodes);
  var nextChildren = Array.from(template.content.childNodes);
  nextChildren.forEach(function(child, index) {
    patch(content, currentChildren[index], child);
  });
  currentChildren.slice(nextChildren.length).forEach(function(child) {
    if (child.parentNode === content) content.removeChild(child);
  });
  if (event.data.fitToWidth === true) {
    pageFit = event.data;
    fitResumeToWidth(pageFit);
  }
  reportHeight();
});
if (content) {
  content.addEventListener("click", function(event) {
    if (pendingEdit || !(event.target instanceof Element)) return;
    var target = event.target.closest("[data-vizify-edit]");
    if (!target || !content.contains(target) || target.hasAttribute("data-vizify-pending")) return;
    var field = target.getAttribute("data-vizify-edit");
    var rowIndex = Number(target.getAttribute("data-vizify-row"));
    var itemValue = target.getAttribute("data-vizify-item");
    if (!Number.isInteger(rowIndex) || !field) return;

    event.preventDefault();
    event.stopPropagation();
    var originalHtml = target.innerHTML;
    var input = document.createElement(field === "details" ? "textarea" : "input");
    input.value = target.textContent || "";
    var editor = document.createElement("div");
    editor.className = "vizify-inline-editor";
    editor.appendChild(input);

    var actions = document.createElement("div");
    actions.className = "vizify-inline-actions";
    var cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "vizify-inline-cancel";
    cancel.textContent = "Cancel";
    var save = document.createElement("button");
    save.type = "button";
    save.className = "vizify-inline-save";
    save.textContent = "✓ Save";
    actions.appendChild(cancel);
    actions.appendChild(save);
    editor.appendChild(actions);

    target.classList.add("vizify-editing");
    target.innerHTML = "";
    target.appendChild(editor);

    function cancelEdit() {
      target.classList.remove("vizify-editing");
      target.innerHTML = originalHtml;
      pendingEdit = null;
    }

    function saveEdit() {
      var requestId = String(Date.now()) + "-" + String(Math.random());
      pendingEdit = {
        target: target,
        originalHtml: originalHtml,
        requestId: requestId,
        value: input.value,
      };
      target.setAttribute("data-vizify-pending", "true");
      var message = {
        type: "vizify:resume-inline-edit",
        requestId: requestId,
        rowIndex: rowIndex,
        field: field,
        value: input.value,
      };
      if (itemValue !== null) message.itemIndex = Number(itemValue);
      window.parent.postMessage(message, "*");
    }

    cancel.addEventListener("click", cancelEdit);
    save.addEventListener("click", saveEdit);
    input.addEventListener("keydown", function(keyEvent) {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        cancelEdit();
      } else if (keyEvent.key === "Enter" && (keyEvent.ctrlKey || keyEvent.metaKey)) {
        keyEvent.preventDefault();
        saveEdit();
      }
    });
    input.focus();
    if (field === "details" && input.setSelectionRange) {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
}
window.addEventListener("message", function(event) {
  if (
    event.source !== window.parent ||
    !event.data ||
    event.data.type !== "vizify:resume-inline-edit-result" ||
    !pendingEdit ||
    event.data.requestId !== pendingEdit.requestId
  ) return;
  var edit = pendingEdit;
  pendingEdit = null;
  edit.target.classList.remove("vizify-editing");
  edit.target.removeAttribute("data-vizify-pending");
  if (event.data.ok === true) {
    edit.target.textContent = edit.value;
    return;
  }
  edit.target.innerHTML = edit.originalHtml;
  edit.target.setAttribute("aria-label", typeof event.data.error === "string" ? event.data.error : "Could not save this edit.");
});
window.parent.postMessage({ type: "vizify:resume-preview-ready" }, "*");
</script>`;

function render(name: string, values: Record<string, string> = {}): string {
  const template = TEMPLATES.get(name);
  if (template === undefined) throw new Error(`Missing resume HTML template: ${name}`);

  return template.replace(/<!-- ([A-Z_]+) -->/g, (token, key: string) => {
    if (!(key in values)) throw new Error(`Missing ${key} value in resume template: ${name}`);
    return values[key];
  });
}

const kindOf = (name: string) =>
  KINDS.find(([, expression]) => expression.test(name.toLowerCase()))?.[0] ?? "other";

function icon(kind: "phone" | "mail" | "pin" | "web"): string {
  return render(`icon-${kind}`);
}

function contactKind(value: string): "phone" | "mail" | "pin" | "web" {
  if (value.includes("@")) return "mail";
  if (/^[+\d(][\d\s().+-]{5,}$/.test(value)) return "phone";
  if (/^(https?:\/\/|www\.)/i.test(value)) return "web";
  return "pin";
}

function rich(value: string): string {
  const match = /^([^:]{2,30}):\s+(.*)$/.exec(value);
  return match ? render("rich", { LABEL: esc(match[1]), VALUE: esc(match[2]) }) : esc(value);
}

function languageLevel(value: string): { name: string; score: number | null } {
  const scored = /^(.*?)\s+(\d{1,3})%$/.exec(value);
  if (scored) return { name: scored[1], score: Number(scored[2]) };

  const proficiency = /^(.*?)\s*\(([^()]*)\)$/.exec(value);
  const level = proficiency?.[2].trim().toLowerCase();
  const scores: Record<string, number> = {
    native: 100,
    fluent: 90,
    advanced: 80,
    "upper-intermediate": 75,
    intermediate: 65,
    conversational: 60,
    elementary: 45,
    basic: 40,
    beginner: 25,
  };
  return {
    name: proficiency?.[1].trim() ?? value,
    score: level ? (scores[level] ?? null) : null,
  };
}

function readRows(csv: string): { rows: Row[]; missing: string[] } {
  const table = withResumeHeader(parseCsv(csv));
  if (table.length === 0) return { rows: [], missing: [] };
  const header = table[0].map((value) => value.trim().toLowerCase());
  const columnIndex = (column: Col) => header.indexOf(column);
  if (columnIndex("section") < 0) {
    const rows = readWideResumeRows(table);
    return rows ? { rows, missing: [] } : { rows: [], missing: ["section"] };
  }

  const rows = table.slice(1).map((row, index) => {
    const values = Object.fromEntries(
      COLS.map((column) => [
        column,
        columnIndex(column) < 0 ? "" : (row[columnIndex(column)] ?? "").trim(),
      ]),
    ) as ResumeRow;
    return { ...values, sourceIndex: index + 1 };
  });
  return { rows, missing: [] };
}

function entry(row: Row, format: (value: string) => string, editable: boolean): string {
  const items = splitWithIndices(row.details);
  return render("entry", {
    TITLE: row.title
      ? render("title", { VALUE: editableValue(row, "title", esc(row.title), editable) })
      : "",
    DATE: row.date
      ? render("date", { VALUE: editableValue(row, "date", esc(row.date), editable) })
      : "",
    SUBTITLE: row.subtitle
      ? render("subtitle", { VALUE: editableValue(row, "subtitle", esc(row.subtitle), editable) })
      : "",
    BULLETS: items.length
      ? render("bullets", {
          ITEMS: items
            .map(({ value, index }) =>
              render("bullet", {
                VALUE: editableValue(row, "details", format(value), editable, index),
              }),
            )
            .join(""),
        })
      : "",
  });
}

function renderSection(name: string, rows: Row[], layout?: ResumeLayout, editable = false): string {
  const kind = kindOf(name);
  const items = rows.flatMap((row) =>
    splitWithIndices(row.details).map((item) => ({ ...item, row })),
  );
  let body: string;

  if (rows.some((row) => row.title)) {
    body = rows.map((row) => entry(row, kind === "references" ? rich : esc, editable)).join("");
  } else if (kind === "about") {
    body = rows
      .map((row) =>
        render("paragraph", {
          VALUE: editableValue(row, "details", esc(row.details), editable),
        }),
      )
      .join("");
  } else if (kind === "skills") {
    body = render("skills", {
      ITEMS: items
        .map(({ value, row, index }) => {
          const match = /^(.*?)\s+(\d{1,3})%$/.exec(value);
          const content =
            layout === "graphic" && match
              ? render("graphic-skill", { NAME: esc(match[1]), SCORE: match[2] })
              : render("skill", { VALUE: esc(value) });
          return editableValue(row, "details", content, editable, index);
        })
        .join(""),
    });
  } else if (kind === "languages" && layout === "graphic") {
    body = render("languages", {
      ITEMS: items
        .map(({ value, row, index }) => {
          const { name, score } = languageLevel(value);
          const content = render("language", {
            NAME: esc(name),
            SCORE: String(score ?? 0),
            LABEL: score === null ? "" : `${score}%`,
          });
          return editableValue(row, "details", content, editable, index);
        })
        .join(""),
    });
  } else if (rows.length === 1 && items.length === 1 && kind !== "languages") {
    const { row, value, index } = items[0];
    body = render("paragraph", {
      VALUE: editableValue(row, "details", esc(value), editable, index),
    });
  } else {
    body = render("list", {
      ITEMS: items
        .map(({ value, row, index }) =>
          render("bullet", {
            VALUE: editableValue(row, "details", rich(value), editable, index),
          }),
        )
        .join(""),
    });
  }

  return render("section", {
    KIND: kind,
    NAME: editableValue(rows[0], "section", esc(name), editable),
    BODY: body,
  });
}

const ATS_SECTION_NAMES: Array<[string, RegExp]> = [
  ["Summary", /summary|about|profile|objective/],
  ["Experience", /experience|employment|work/],
  ["Education", /education|academic/],
  ["Skills", /skill|language|framework|tool/],
  ["Projects", /project/],
  ["Certifications", /certification|certificate/],
  ["Awards", /award/],
  ["Publications", /publication|paper/],
];

function atsSectionName(name: string): string | undefined {
  return ATS_SECTION_NAMES.find(([, pattern]) => pattern.test(name.toLowerCase()))?.[0];
}

function atsEntry(row: Row, editable: boolean): string {
  const heading = [
    row.title ? editableValue(row, "title", esc(row.title), editable) : "",
    row.subtitle ? editableValue(row, "subtitle", esc(row.subtitle), editable) : "",
  ]
    .filter(Boolean)
    .join(" — ");
  const time = row.date
    ? `<time>${editableValue(row, "date", esc(row.date), editable)}</time>`
    : "";
  const headingHtml = heading ? `<h3>${heading}${time}</h3>` : time ? `<h3>${time}</h3>` : "";
  const details = splitWithIndices(row.details);
  const detailsHtml = details.length
    ? `<ul>${details
        .map(
          ({ value, index }) =>
            `<li>${editableValue(row, "details", esc(value), editable, index)}</li>`,
        )
        .join("")}</ul>`
    : "";
  return `<article class="ats-entry">${headingHtml}${detailsHtml}</article>`;
}

function atsSection(name: string, rows: Row[], editable: boolean): string {
  if (name === "Summary") {
    const paragraphs = rows
      .map((row) => {
        const field = row.details ? "details" : row.title ? "title" : "subtitle";
        const value = row.details || row.title || row.subtitle;
        return value ? `<p>${editableValue(row, field, esc(value), editable)}</p>` : "";
      })
      .join("");
    return paragraphs
      ? `<section data-ats-section="Summary"><h2>${editableValue(rows[0], "section", "Summary", editable)}</h2>${paragraphs}</section>`
      : "";
  }
  const content = rows.map((row) => atsEntry(row, editable)).join("");
  return content
    ? `<section data-ats-section="${esc(name)}"><h2>${editableValue(rows[0], "section", esc(name), editable)}</h2>${content}</section>`
    : "";
}

function renderAtsResume(rows: Row[], editable = false): string {
  let name = "";
  let nameRow: Row | undefined;
  let role = "";
  let roleRow: Row | undefined;
  const contacts: Array<{ value: string; row: Row; index: number }> = [];
  const sections = new Map<string, Row[]>();

  for (const row of rows) {
    const key = row.section.trim().toLowerCase();
    if (key === "name") {
      if (row.title) {
        name = row.title;
        nameRow = row;
      }
      if (row.subtitle) {
        role = row.subtitle;
        roleRow = row;
      }
      continue;
    }
    if (key === "contact" || key === "email" || key === "phone") {
      contacts.push(
        ...splitWithIndices(row.details).map(({ value, index }) => ({ value, row, index })),
      );
      continue;
    }
    if (key === "photo") continue;
    const section = atsSectionName(row.section);
    if (section) sections.set(section, [...(sections.get(section) ?? []), row]);
  }

  const header = `<header><h1>${editableValue(nameRow, "title", esc(name), editable)}</h1>${role ? `<p>${editableValue(roleRow, "subtitle", esc(role), editable)}</p>` : ""}<p class="ats-contact">${contacts
    .map(({ value, row, index }) => editableValue(row, "details", esc(value), editable, index))
    .join(" · ")}</p></header>`;
  const body = [...sections]
    .map(([section, sectionRows]) => atsSection(section, sectionRows, editable))
    .join("");
  return `<article class="resume resume--ats">${header}<main>${body}</main></article>`;
}

function emptyResume(layout?: ResumeLayout, editable = false): string {
  if (layout === "ats") return renderAtsResume([], editable);
  const header = render("header", {
    PHOTO: "",
    IDENTITY: "",
    CONTACTS: "",
    DECORATIONS: layout === "uiux" ? render("uiux-stickers") : "",
  });

  if (layout === "uiux") {
    return render("article-uiux", {
      HEADER: header,
      CONTACT_SECTION: "",
      BODY: "",
      SOCIALS: render("uiux-socials"),
    });
  }
  if (layout === "executive") {
    return render("article-executive", { HEADER: header, BODY: "" });
  }
  if (layout === "graphic") {
    return render("article-graphic", {
      HEADER: header,
      ABOUT: "",
      SIDEBAR: "",
      CONTACT_SECTION: "",
      MAIN: "",
    });
  }
  if (layout === "sidebar") {
    return render("article-sidebar", {
      HEADER: header,
      CONTACT_SECTION: "",
      SIDEBAR: "",
      MAIN: "",
    });
  }

  return render("article-default", {
    HEADER: header,
    CONTACT_SECTION: "",
    BODY: "",
  });
}

/** Converts resume CSV into HTML. All user-provided text and image sources are escaped. */
export function resumeToHtml(
  csv: string,
  photoOverride = "",
  layout?: ResumeLayout,
  fallbackPhoto = "",
  editable = false,
): string {
  const { rows, missing } = readRows(csv);
  if (missing.length) {
    return render("error", {
      MESSAGE: `Resume view needs columns: ${COLS.join(", ")}. Missing: ${missing.join(", ")}. Use the Template button for the right format.`,
    });
  }
  if (rows.length === 0) return emptyResume(layout, editable);
  if (layout === "ats") return renderAtsResume(rows, editable);

  let name = "";
  let nameRow: Row | undefined;
  let role = "";
  let roleRow: Row | undefined;
  let photo = "";
  let contactName = "Contact";
  let contactRow: Row | undefined;
  const contacts: Array<{
    value: string;
    kind: "phone" | "mail" | "pin" | "web";
    row: Row;
    index: number;
  }> = [];
  const sections = new Map<string, Row[]>();

  for (const row of rows) {
    if (!row.section) continue;
    const key = row.section.toLowerCase();
    if (key === "name") {
      if (row.title) {
        name = row.title;
        nameRow = row;
      }
      if (row.subtitle) {
        role = row.subtitle;
        roleRow = row;
      }
    } else if (key === "photo") {
      photo = safePhotoSrc(row.details) || photo;
    } else if (key === "contact" || key === "email") {
      contactName = key === "email" ? "Contact" : row.section;
      contactRow = row;
      contacts.push(
        ...splitWithIndices(row.details).map(({ value, index }) => ({
          value,
          kind: key === "email" ? "mail" : contactKind(value),
          row,
          index,
        })),
      );
    } else {
      sections.set(row.section, [...(sections.get(row.section) ?? []), row]);
    }
  }

  const shownPhoto = safePhotoSrc(photoOverride) || photo || safePhotoSrc(fallbackPhoto);
  const contactItems = contacts
    .map(({ value, kind, row, index }) =>
      render("contact-item", {
        ICON: icon(kind),
        VALUE: editableValue(row, "details", esc(value), editable, index),
      }),
    )
    .join("");
  const contactsInSection = layout === "uiux" || layout === "graphic" || layout === "sidebar";
  const displayName =
    layout === "graphic" && name.includes(" ")
      ? (() => {
          const parts = name.trim().match(/^(.+?)\s+(\S+)$/);
          return parts
            ? render("name-graphic", { FIRST: esc(parts[1]), LAST: esc(parts[2]) })
            : render("name", { VALUE: esc(name) });
        })()
      : render("name", { VALUE: esc(name) });
  const editableDisplayName = editableValue(nameRow, "title", displayName, editable);
  const head = render("header", {
    PHOTO: shownPhoto ? render("photo", { SRC: esc(shownPhoto) }) : "",
    IDENTITY: render("identity", {
      NAME: name ? editableDisplayName : "",
      ROLE: role
        ? render("role", { VALUE: editableValue(roleRow, "subtitle", esc(role), editable) })
        : "",
    }),
    CONTACTS:
      contactItems && !contactsInSection ? render("contact-list", { ITEMS: contactItems }) : "",
    DECORATIONS: layout === "uiux" ? render("uiux-stickers") : "",
  });
  const contactSection =
    contactItems && contactsInSection
      ? render("contact-section", {
          NAME: editableValue(contactRow, "section", esc(contactName), editable),
          ITEMS: contactItems,
        })
      : "";
  const renderedSections = [...sections].map(([sectionName, sectionRows]) => ({
    kind: kindOf(sectionName),
    html: renderSection(sectionName, sectionRows, layout, editable),
  }));

  if (layout === "uiux") {
    return render("article-uiux", {
      HEADER: head,
      CONTACT_SECTION: contactSection,
      BODY: renderedSections.map(({ html }) => html).join(""),
      SOCIALS: render("uiux-socials"),
    });
  }

  if (layout === "executive") {
    return render("article-executive", {
      HEADER: head,
      BODY: renderedSections.map(({ html }) => html).join(""),
    });
  }

  if (layout === "graphic") {
    return render("article-graphic", {
      HEADER: head,
      ABOUT: renderedSections
        .filter(({ kind }) => kind === "about")
        .map(({ html }) => html)
        .join(""),
      SIDEBAR: renderedSections
        .filter(({ kind }) => ["education", "skills", "languages"].includes(kind))
        .map(({ html }) => html)
        .join(""),
      CONTACT_SECTION: contactSection,
      MAIN: renderedSections
        .filter(({ kind }) => !["about", "education", "skills", "languages"].includes(kind))
        .map(({ html }) => html)
        .join(""),
    });
  }

  if (layout === "sidebar") {
    return render("article-sidebar", {
      HEADER: head,
      CONTACT_SECTION: contactSection,
      SIDEBAR: renderedSections
        .filter(({ kind }) => ["education", "skills", "languages"].includes(kind))
        .map(({ html }) => html)
        .join(""),
      MAIN: renderedSections
        .filter(({ kind }) => !["education", "skills", "languages"].includes(kind))
        .map(({ html }) => html)
        .join(""),
    });
  }

  return render("article-default", {
    HEADER: head,
    CONTACT_SECTION: contactSection,
    BODY: renderedSections.map(({ html }) => html).join(""),
  });
}

/** Creates the standalone resume document used by preview, download, and PDF export. */
export function buildResumeDocument(
  csv: string,
  css: string,
  photo = "",
  layout?: ResumeLayout,
  fallbackPhoto = "",
): string {
  const safeCss = css.replace(/<\/style/gi, "<\\/style");
  return render("document", {
    RESUME_CSS: safeCss,
    FONT_STYLESHEET: layout === "ats" ? "" : `<link rel="stylesheet" href="${RESUME_FONTS_URL}">`,
    LAYOUT: layout ?? "",
    RESUME: resumeToHtml(csv, photo, layout, fallbackPhoto),
    PREVIEW_SCRIPT: "",
  });
}

const RESUME_THUMBNAIL_HEIGHT_SCRIPT = `<script>
(function () {
  function reportHeight() {
    var page = document.querySelector("#resume-content .resume");
    var height = Math.ceil(Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      page ? page.offsetTop + page.scrollHeight : 0
    ));
    window.parent.postMessage({
      type: "vizify:resume-thumbnail-height",
      height: height
    }, "*");
  }
  if (window.ResizeObserver) {
    var observer = new ResizeObserver(reportHeight);
    observer.observe(document.documentElement);
    var page = document.querySelector("#resume-content .resume");
    if (page) observer.observe(page);
  }
  window.addEventListener("load", reportHeight);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reportHeight);
  reportHeight();
})();
</script>`;

/** Adds height reporting to the rendered resume for full-page, scaled gallery previews. */
export function buildResumeThumbnailDocument(
  csv: string,
  css: string,
  layout?: ResumeLayout,
): string {
  return buildResumeDocument(csv, css, "", layout)
    .replace(/\r\n?/g, "\n")
    .replace("</body>", `${RESUME_THUMBNAIL_HEIGHT_SCRIPT}</body>`);
}

export function buildResumePreviewDocument(css: string, layout?: ResumeLayout): string {
  const safeCss = css.replace(/<\/style/gi, "<\\/style");
  return render("document", {
    RESUME_CSS: safeCss,
    FONT_STYLESHEET: "",
    LAYOUT: layout ?? "",
    RESUME: "",
    PREVIEW_SCRIPT: RESUME_PREVIEW_SCRIPT,
  });
}

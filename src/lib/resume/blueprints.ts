import { toCsv } from "../csv-serialize";
import { parseResume } from "./form";
import { ATS_THEME_DEFS } from "./ats-templates";
import type { ResumeTemplateCategory, ThemeDefinition } from "./resume";
import type {
  BlueprintCategory,
  BlueprintProfession,
  BlueprintSection,
  ShortlistedBlueprint,
} from "./blueprint-types";

export type {
  BlueprintCategory,
  BlueprintDesign,
  BlueprintProfession,
  BlueprintSection,
  ShortlistedBlueprint,
} from "./blueprint-types";

type AdditionalRoleTemplate = Omit<
  ShortlistedBlueprint,
  "id" | "themeId" | "estimatedMinutes" | "design" | "starterData"
> & {
  slug: string;
  accentColor: string;
};

const ADDITIONAL_ROLE_TEMPLATES: AdditionalRoleTemplate[] = [
  {
    slug: "research-student",
    title: "Research Student",
    roleTrack: "Academic research · Methods, reproducibility, and publication-ready findings",
    level: "Intern",
    category: "students",
    profession: "campus",
    whyShortlisted:
      "Puts research experience, methods, and evidence ahead of unrelated work history.",
    highlights: [
      "Education and research experience lead the page",
      "Makes methods, tools, and findings easy to scan",
      "Keeps a clear single-column ATS structure",
    ],
    recommendedOrder: [
      "profile",
      "education",
      "experience",
      "projects",
      "skills",
      "certifications",
    ],
    accentColor: "#315B50",
  },
  {
    slug: "bootcamp-graduate",
    title: "Bootcamp Graduate",
    roleTrack: "Career transition · Practical projects, shipped work, and transferable skills",
    level: "New Grad",
    category: "students",
    profession: "campus",
    whyShortlisted:
      "Leads with practical projects and recent training so career changers can show relevant work clearly.",
    highlights: [
      "Projects and hands-on experience are prominent",
      "Connects recent training with job-ready skills",
      "Uses a straightforward, ATS-friendly hierarchy",
    ],
    recommendedOrder: [
      "profile",
      "projects",
      "experience",
      "skills",
      "education",
      "certifications",
    ],
    accentColor: "#276EF1",
  },
  {
    slug: "data-analyst",
    title: "Data Analyst",
    roleTrack: "Analytics · Decision-ready insights, reporting, and measurable outcomes",
    level: "Mid-Senior",
    category: "data",
    profession: "analyst",
    whyShortlisted:
      "Surfaces analytical methods, reporting tools, and the business impact of data work.",
    highlights: [
      "Highlights SQL, analytics tools, and stakeholder reporting",
      "Connects analysis to measurable business decisions",
      "Keeps role-specific skills readable by ATS systems",
    ],
    recommendedOrder: [
      "profile",
      "experience",
      "projects",
      "skills",
      "education",
      "certifications",
    ],
    accentColor: "#315B50",
  },
  {
    slug: "project-manager",
    title: "Project Manager",
    roleTrack: "Program delivery · Scope, stakeholder alignment, and predictable execution",
    level: "Mid-Senior",
    category: "product",
    profession: "product",
    whyShortlisted:
      "Emphasizes delivery outcomes, risk management, and cross-functional coordination.",
    highlights: [
      "Leads with delivery ownership and project outcomes",
      "Makes risk, budget, and stakeholder work visible",
      "Uses standard section headings for ATS readability",
    ],
    recommendedOrder: [
      "profile",
      "experience",
      "projects",
      "education",
      "skills",
      "certifications",
    ],
    accentColor: "#7A4E38",
  },
  {
    slug: "business-analyst",
    title: "Business Analyst",
    roleTrack: "Business analysis · Requirements, process improvement, and decision support",
    level: "Mid-Senior",
    category: "business",
    profession: "analyst",
    whyShortlisted:
      "Shows how requirements, process analysis, and reporting lead to operational improvements.",
    highlights: [
      "Connects requirements and process work to outcomes",
      "Highlights stakeholder communication and reporting",
      "Keeps skills and experience in a scannable format",
    ],
    recommendedOrder: [
      "profile",
      "experience",
      "projects",
      "skills",
      "education",
      "certifications",
    ],
    accentColor: "#315B50",
  },
  {
    slug: "finance-accounting",
    title: "Finance & Accounting Analyst",
    roleTrack: "Finance · Forecasting, controls, and dependable reporting",
    level: "Mid-Senior",
    category: "business",
    profession: "analyst",
    whyShortlisted:
      "Highlights accurate financial reporting, analysis, and accounting knowledge without decorative layouts.",
    highlights: [
      "Leads with finance and accounting experience",
      "Surfaces forecasting, close, and reporting skills",
      "Uses plain section structure for ATS parsing",
    ],
    recommendedOrder: [
      "profile",
      "experience",
      "education",
      "skills",
      "projects",
      "certifications",
    ],
    accentColor: "#1E3A5F",
  },
];

const BLUEPRINT_CATEGORY_BY_THEME_CATEGORY: Record<
  ResumeTemplateCategory,
  Exclude<BlueprintCategory, "all">
> = {
  engineering: "engineering",
  students: "students",
  "data-ai": "data",
  "product-design": "product",
  "business-finance": "business",
};

const BLUEPRINT_PROFESSION_BY_SLUG: Record<string, BlueprintProfession> = {
  "software-engineer": "engineer",
  "full-stack-developer": "engineer",
  "devops-sre": "engineer",
  "mobile-developer": "engineer",
  "fresher-campus": "campus",
  internship: "campus",
  "research-student": "campus",
  "bootcamp-graduate": "campus",
  "data-analyst": "analyst",
  "data-scientist": "analyst",
  "ml-ai-engineer": "engineer",
  "data-engineer": "engineer",
  "product-manager": "product",
  "ui-ux-designer": "product",
  "project-manager": "product",
  "business-analyst": "analyst",
  "finance-accounting": "analyst",
};

const ROLE_TRACK_BY_SLUG: Record<string, string> = {
  "software-engineer":
    "Software engineering · Reliable services, product features, and measurable impact",
  "full-stack-developer": "Full-stack development · Accessible interfaces and dependable APIs",
  "devops-sre": "Reliability engineering · SLOs, automation, and cloud operations",
  "mobile-developer": "Mobile development · App quality, accessibility, and user experience",
  "fresher-campus": "Early career · Education, internships, projects, and technical foundations",
  internship: "Internship · Relevant coursework, practical projects, and learning outcomes",
  "research-student":
    "Academic research · Methods, reproducibility, and publication-ready findings",
  "bootcamp-graduate":
    "Career transition · Practical projects, shipped work, and transferable skills",
  "data-analyst": "Analytics · Decision-ready insights, reporting, and measurable outcomes",
  "data-scientist": "Data science · Statistical methods, model quality, and business impact",
  "ml-ai-engineer": "Machine learning · Production models, evaluation, and inference efficiency",
  "data-engineer": "Data engineering · Reliable pipelines, data quality, and warehouse performance",
  "product-manager": "Product management · Customer research, prioritization, and product outcomes",
  "ui-ux-designer": "UI/UX design · User research, interaction design, accessibility, and outcomes",
  "project-manager": "Project delivery · Scope, stakeholder alignment, and predictable execution",
  "business-analyst": "Business analysis · Requirements, process improvement, and decision support",
  "finance-accounting": "Finance · Forecasting, controls, and dependable reporting",
};

const ACCENT_BY_THEME_CATEGORY: Record<ResumeTemplateCategory, string> = {
  engineering: "#276EF1",
  students: "#315B50",
  "data-ai": "#315B50",
  "product-design": "#7A4E38",
  "business-finance": "#1E3A5F",
};

function createRoleTemplate(theme: ThemeDefinition): AdditionalRoleTemplate {
  const slug = theme.id.replace(/^resume-/, "");
  const detailedTemplate = ADDITIONAL_ROLE_TEMPLATES.find((template) => template.slug === slug);
  if (detailedTemplate) return detailedTemplate;
  if (!theme.category) {
    throw new Error(`Missing category for role template: ${theme.id}`);
  }
  const profession = BLUEPRINT_PROFESSION_BY_SLUG[slug];
  if (!profession) {
    throw new Error(`Missing profession mapping for role template: ${theme.id}`);
  }

  const isStudent = theme.category === "students";
  return {
    slug,
    title: theme.name,
    roleTrack: ROLE_TRACK_BY_SLUG[slug] ?? `${theme.name} · Role-focused, ATS-friendly structure`,
    level: isStudent ? (slug === "internship" ? "Intern" : "New Grad") : "Mid-Senior",
    category: BLUEPRINT_CATEGORY_BY_THEME_CATEGORY[theme.category],
    profession,
    whyShortlisted: `Organizes experience, skills, and impact for ${theme.name.toLowerCase()} roles.`,
    highlights: [
      "Brings role-relevant experience and achievements forward",
      "Makes key skills and outcomes easy to scan",
      "Uses a single-column, ATS-friendly section structure",
    ],
    recommendedOrder: isStudent
      ? ["profile", "education", "experience", "projects", "skills", "certifications"]
      : ["profile", "experience", "projects", "skills", "education", "certifications"],
    accentColor: ACCENT_BY_THEME_CATEGORY[theme.category],
  };
}

function createRoleBlueprint(template: AdditionalRoleTemplate): ShortlistedBlueprint {
  const { slug, accentColor, ...blueprint } = template;
  const theme = ATS_THEME_DEFS.find(({ id }) => id === `resume-${slug}`);
  if (!theme?.sample) {
    throw new Error(`Missing sample data for resume template: ${slug}`);
  }

  const resume = parseResume(theme.sample);
  const rows = resume.sourceRows.slice(1);
  const certifications = rows.flatMap((row, index) => {
    const section = row[resume.columns.section]?.trim() ?? "";
    if (!/certification|certificate/i.test(section)) return [];
    const name =
      row[resume.columns.title]?.trim() ||
      row[resume.columns.details]?.trim() ||
      row[resume.columns.subtitle]?.trim();
    return name
      ? [{ id: `${slug}-cert-${index}`, name, year: row[resume.columns.date]?.trim() ?? "" }]
      : [];
  });
  const awards = rows.flatMap((row) => {
    if (!/award/i.test(row[resume.columns.section]?.trim() ?? "")) return [];
    const award = [
      row[resume.columns.title],
      row[resume.columns.subtitle],
      row[resume.columns.details],
    ]
      .filter(Boolean)
      .join(" · ");
    return award ? [award] : [];
  });
  const website = resume.profile.website;

  return {
    ...blueprint,
    id: `role-${slug}`,
    themeId: theme.id,
    estimatedMinutes: 2,
    design: {
      style: "minimal",
      font: "dm-sans",
      bodySize: 11,
      headingWeight: "bold",
      accentColor,
      paperStock: "cotton",
    },
    starterData: {
      profession: template.profession,
      fullName: resume.profile.name,
      headline: resume.profile.title,
      location: resume.profile.location,
      email: resume.profile.email,
      phone: resume.profile.phone,
      github: /github\.com/i.test(website) ? website : "",
      linkedin: resume.profile.linkedin,
      website: website && !/github\.com/i.test(website) ? website : "",
      profile: resume.profile.summary,
      experience: resume.jobs.map((job) => ({
        id: job.id,
        role: job.role,
        company: job.company,
        period: job.dates,
        bullets: job.achievements,
      })),
      skills: resume.skills,
      projects: resume.projects.map((project) => ({
        id: project.id,
        name: project.name,
        subtitle: project.subtitle,
        description: project.description,
        meta: project.meta,
      })),
      education: resume.education.map((education) => ({
        id: education.id,
        degree: education.degree,
        school: education.institution,
        period: education.dates,
      })),
      certifications,
      customSections: awards.length
        ? [{ id: `${slug}-awards`, title: "Awards", items: awards }]
        : [],
    },
  };
}

export const SHORTLISTED_BLUEPRINTS = ATS_THEME_DEFS.map((theme) =>
  createRoleBlueprint(createRoleTemplate(theme)),
);

export const BLUEPRINT_CATEGORIES: { id: BlueprintCategory; label: string }[] = [
  { id: "all", label: "All templates" },
  { id: "engineering", label: "Engineering" },
  { id: "students", label: "Students & Interns" },
  { id: "data", label: "Data & AI" },
  { id: "product", label: "Product & Design" },
  { id: "business", label: "Business & Finance" },
];

export function getBlueprintThemeId(blueprint: ShortlistedBlueprint): string {
  return blueprint.themeId;
}

export function getBlueprintById(id?: string | null): ShortlistedBlueprint | undefined {
  return SHORTLISTED_BLUEPRINTS.find((blueprint) => blueprint.id === id);
}

export function blueprintToCsv(blueprint: ShortlistedBlueprint): string {
  const { starterData } = blueprint;
  const rowsBySection: Record<BlueprintSection, string[][]> = {
    profile: [
      ["Name", starterData.fullName, starterData.headline, "", ""],
      ...[
        starterData.email,
        starterData.phone,
        starterData.location,
        starterData.github,
        starterData.website,
        starterData.linkedin,
      ]
        .filter((contact): contact is string => Boolean(contact))
        .map((contact) => ["Contact", "", "", "", contact]),
      ["About Me", "", "", "", starterData.profile],
    ],
    experience: starterData.experience.map((item) => [
      "Work Experience",
      item.role,
      item.company,
      item.period,
      item.bullets.join("|"),
    ]),
    skills: [
      ...(starterData.skills.length
        ? [["Technical Skills", "", "", "", starterData.skills.join("|")]]
        : []),
    ],
    projects: starterData.projects.map((item) => [
      "Projects",
      item.name,
      item.subtitle,
      item.meta,
      item.description,
    ]),
    education: starterData.education.map((item) => [
      "Education",
      item.degree,
      item.school,
      item.period,
      "",
    ]),
    certifications: starterData.certifications.map((item) => [
      "Certifications",
      item.name,
      "",
      item.year,
      "",
    ]),
  };
  const includedSections = new Set(blueprint.recommendedOrder);
  const orderedSections = blueprint.recommendedOrder.flatMap((section) => rowsBySection[section]);
  const remainingSections = (Object.keys(rowsBySection) as BlueprintSection[]).flatMap((section) =>
    includedSections.has(section) ? [] : rowsBySection[section],
  );
  const customRows = starterData.customSections.map((section) => [
    section.title,
    "",
    "",
    "",
    section.items.join("|"),
  ]);

  return `${toCsv([
    ["section", "title", "subtitle", "date", "details"],
    ...orderedSections,
    ...remainingSections,
    ...customRows,
  ])}\n`;
}

export function blueprintPreviewToCsv(blueprint: ShortlistedBlueprint): string {
  const starterData = blueprint.starterData;
  return blueprintToCsv({
    ...blueprint,
    starterData: {
      ...starterData,
      experience: starterData.experience.slice(0, 2).map((item) => ({
        ...item,
        bullets: item.bullets.slice(0, 3),
      })),
      skills: starterData.skills.slice(0, 12),
      projects: starterData.projects.slice(0, 2),
      education: starterData.education.slice(0, 2),
      certifications: starterData.certifications.slice(0, 2),
      customSections: starterData.customSections.map((section) => ({
        ...section,
        items: section.items.slice(0, 2),
      })),
    },
  });
}

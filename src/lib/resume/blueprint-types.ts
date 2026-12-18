export type BlueprintCategory =
  "all" | "engineering" | "students" | "data" | "product" | "business";

export type BlueprintProfession = "engineer" | "analyst" | "product" | "growth" | "campus";

export type BlueprintSection =
  "profile" | "experience" | "skills" | "projects" | "education" | "certifications";

export type BlueprintDesign = {
  style: "minimal" | "editorial" | "modern" | "classic" | "ruled";
  font: "plus-jakarta" | "fraunces" | "dm-sans" | "source-serif" | "ibm-mono";
  bodySize: 10 | 11 | 12;
  headingWeight: "regular" | "medium" | "bold";
  accentColor: string;
  paperStock?: "cotton" | "rag" | "linen" | "blueprint";
};

export type BlueprintStarterData = {
  profession: BlueprintProfession;
  fullName: string;
  headline: string;
  location: string;
  email: string;
  phone?: string;
  github: string;
  linkedin: string;
  website?: string;
  profile: string;
  experience: Array<{
    id: string;
    role: string;
    company: string;
    period: string;
    bullets: string[];
  }>;
  skills: string[];
  projects: Array<{
    id: string;
    name: string;
    subtitle: string;
    description: string;
    meta: string;
  }>;
  education: Array<{
    id: string;
    degree: string;
    school: string;
    period: string;
  }>;
  certifications: Array<{ id: string; name: string; year: string }>;
  customSections: Array<{ id: string; title: string; items: string[] }>;
};

export type ShortlistedBlueprint = {
  id: string;
  themeId: string;
  title: string;
  roleTrack: string;
  level: "Intern" | "New Grad" | "Mid-Senior";
  category: Exclude<BlueprintCategory, "all">;
  profession: BlueprintProfession;
  estimatedMinutes: number;
  whyShortlisted: string;
  highlights: string[];
  recommendedOrder: BlueprintSection[];
  design: BlueprintDesign;
  starterData: BlueprintStarterData;
};

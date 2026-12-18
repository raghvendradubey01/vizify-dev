import { toCsv } from "../csv-serialize";
import type { AtsResumeStyle, ResumeTemplateCategory, ThemeDefinition } from "./resume";

type SampleProfile = {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  experience: Array<[string, string, string, string]>;
  education: Array<[string, string, string]>;
  skills: string[];
  projects?: Array<[string, string, string, string]>;
  certifications?: Array<[string, string, string]>;
  awards?: string[];
  skillGroups?: Array<[string, string[]]>;
  educationFirst?: boolean;
  projectsFirst?: boolean;
};

function sampleCsv(profile: SampleProfile): string {
  const rows: string[][] = [
    ["section", "title", "subtitle", "date", "details"],
    ["Name", profile.name, profile.role, "", ""],
    ...[profile.email, profile.phone, profile.location, "portfolio.example.com"].map((contact) => [
      "Contact",
      "",
      "",
      "",
      contact,
    ]),
    ["Summary", "", "", "", profile.summary],
  ];
  const education = profile.education.map(([degree, school, date]) => [
    "Education",
    degree,
    school,
    date,
    "",
  ]);
  const experience = profile.experience.map(([role, company, date, details]) => [
    "Experience",
    role,
    company,
    date,
    details,
  ]);
  const skills = profile.skillGroups
    ? profile.skillGroups.map(([group, values]) => ["Skills", group, "", "", values.join("|")])
    : [["Skills", "", "", "", profile.skills.join("|")]];
  const projects = (profile.projects ?? []).map(([name, meta, date, details]) => [
    "Projects",
    name,
    meta,
    date,
    details,
  ]);
  const certifications = (profile.certifications ?? []).map(([name, issuer, date]) => [
    "Certifications",
    name,
    issuer,
    date,
    "",
  ]);
  const awards = (profile.awards ?? []).map((award) => ["Awards", "", "", "", award]);
  const experienceAndEducation = profile.educationFirst
    ? [...education, ...experience]
    : [...experience, ...education];
  const projectsAndWork = profile.projectsFirst
    ? [...projects, ...experienceAndEducation]
    : [...experienceAndEducation, ...projects];

  rows.push(...projectsAndWork, ...skills, ...certifications, ...awards);
  return toCsv(rows);
}

const profiles: Record<string, SampleProfile> = {
  "software-engineer": {
    name: "Jordan Rivera",
    role: "Software Engineer",
    email: "jordan.rivera@example.com",
    phone: "+1 415 555 0134",
    location: "San Francisco, CA",
    summary:
      "Software engineer building reliable services and products, with a focus on measurable customer and business outcomes.",
    experience: [
      [
        "Software Engineer",
        "Northstar Labs",
        "Mar 2023 – Present",
        "Built API services supporting 1.2M monthly requests and improved p95 latency by 32%.|Automated release checks, reducing deployment rollback incidents by 24%.|Designed service dashboards that helped on-call engineers diagnose production issues 35% faster.",
      ],
      [
        "Associate Engineer",
        "Cedar Systems",
        "Jun 2021 – Feb 2023",
        "Shipped a self-service workflow that reduced support requests by 18%.|Added monitoring and test coverage across 14 service endpoints.|Refactored shared data access code, cutting duplicate query logic across 4 services.",
      ],
    ],
    education: [["B.S. Computer Science", "Pacific State University", "2017 – 2021"]],
    skills: [
      "TypeScript",
      "Java",
      "Python",
      "Distributed systems",
      "PostgreSQL",
      "AWS",
      "REST APIs",
      "System design",
      "Automated testing",
      "CI/CD",
    ],
    projects: [
      [
        "Service Health Dashboard",
        "React, TypeScript",
        "2024",
        "Created an operational dashboard used by 6 engineering teams to investigate incidents.|Added service-level objective tracking and deploy annotations to reduce investigation time.",
      ],
      [
        "Event Processing Service",
        "Java, Kafka, PostgreSQL",
        "2023",
        "Built an idempotent event consumer with retry handling and observable failure queues.|Load-tested peak traffic and documented scaling limits for downstream teams.",
      ],
    ],
    certifications: [["AWS Certified Developer – Associate", "Amazon Web Services", "2024"]],
  },
  "full-stack-developer": {
    name: "Casey Nguyen",
    role: "Full-Stack Developer",
    email: "casey.nguyen@example.com",
    phone: "+1 206 555 0142",
    location: "Seattle, WA",
    summary:
      "Full-stack developer delivering accessible web applications from product discovery through reliable production operations.",
    experience: [
      [
        "Full-Stack Developer",
        "Harbor Digital",
        "Jan 2022 – Present",
        "Launched a customer portal that raised successful self-service completion by 27%.|Reduced page load time by 38% by optimizing API payloads and caching.|Designed versioned GraphQL endpoints and validation flows used by 3 product teams.",
      ],
      [
        "Web Developer",
        "Juniper Works",
        "Jul 2020 – Dec 2021",
        "Delivered 9 responsive product features with design and QA partners.|Introduced component tests that cut recurring UI regressions by 30%.|Improved keyboard navigation and form feedback across the account setup flow.",
      ],
    ],
    education: [["B.S. Software Engineering", "Western Lakes College", "2016 – 2020"]],
    skills: [
      "React",
      "Node.js",
      "TypeScript",
      "GraphQL",
      "PostgreSQL",
      "Docker",
      "Responsive design",
      "REST APIs",
      "Playwright",
      "Accessibility",
    ],
    projects: [
      [
        "Open Volunteer Portal",
        "Next.js, PostgreSQL",
        "2024",
        "Built a searchable volunteer directory serving 4,000 community members.|Implemented accessible search, saved listings, and responsive detail pages.",
      ],
      [
        "Subscription Management Console",
        "React, Node.js, Stripe API",
        "2023",
        "Created account and billing workflows with clear validation and recovery states.|Added API integration tests for subscription changes and payment failures.",
      ],
    ],
  },
  "devops-sre": {
    name: "Avery Patel",
    role: "DevOps / Site Reliability Engineer",
    email: "avery.patel@example.com",
    phone: "+1 512 555 0186",
    location: "Austin, TX",
    summary:
      "Site reliability engineer improving service availability, deployment safety, and cloud efficiency for product teams.",
    experience: [
      [
        "Site Reliability Engineer",
        "Cloud Harbor",
        "Apr 2022 – Present",
        "Raised service availability from 99.90% to 99.97% through SLO-led reliability work.|Cut environment provisioning from 2 days to 25 minutes with reusable infrastructure modules.|Introduced incident reviews and alert tuning, reducing repeat pages by 28%.",
      ],
      [
        "Cloud Operations Engineer",
        "Redwood Hosting",
        "Aug 2020 – Mar 2022",
        "Migrated 18 services to container-based deployments.|Reduced monthly cloud spend by 16% through capacity reviews and right-sizing.|Built service health checks and rollback runbooks for weekly production releases.",
      ],
    ],
    education: [["B.S. Information Systems", "Central Texas University", "2016 – 2020"]],
    skills: [
      "Kubernetes",
      "Terraform",
      "AWS",
      "Prometheus",
      "Linux",
      "Python",
      "Incident response",
      "SLOs and SLIs",
      "CI/CD",
      "Cost optimization",
    ],
    projects: [
      [
        "Deployment Guardrails",
        "Terraform, GitHub Actions",
        "2023",
        "Added automated policy checks that prevented configuration drift in production.|Created reusable approval and rollback steps for high-risk infrastructure changes.",
      ],
      [
        "Service Reliability Toolkit",
        "Prometheus, Grafana, Python",
        "2022",
        "Built SLO dashboards and alert rules for latency, traffic, errors, and saturation.|Documented an on-call playbook that shortened incident handoffs.",
      ],
    ],
    certifications: [["AWS Certified SysOps Administrator", "Amazon Web Services", "2023"]],
  },
  "mobile-developer": {
    name: "Taylor Brooks",
    role: "Mobile Developer",
    email: "taylor.brooks@example.com",
    phone: "+1 312 555 0169",
    location: "Chicago, IL",
    summary:
      "Mobile developer creating dependable iOS and Android experiences with strong accessibility and performance.",
    experience: [
      [
        "Mobile Engineer",
        "Fieldnote",
        "Feb 2022 – Present",
        "Improved mobile onboarding completion by 21% after simplifying account setup.|Reduced cold-start time by 29% across supported devices.|Added VoiceOver and TalkBack support to core account and navigation flows.",
      ],
      [
        "Application Developer",
        "Maple Mobile",
        "Jun 2020 – Jan 2022",
        "Released 12 customer-facing features in a cross-functional product team.|Raised crash-free sessions to 99.6% through targeted diagnostics.|Introduced offline caching and retry states for frequently used trip data.",
      ],
    ],
    education: [["B.S. Computer Science", "Midwest Technical University", "2016 – 2020"]],
    skills: [
      "Swift",
      "Kotlin",
      "React Native",
      "Firebase",
      "Mobile accessibility",
      "App Store Connect",
      "iOS and Android",
      "Offline-first design",
      "Crash diagnostics",
      "REST APIs",
    ],
    projects: [
      [
        "Transit Companion",
        "Swift, MapKit",
        "2024",
        "Built an accessible transit alert prototype tested with 40 local commuters.|Added live arrival cards, saved routes, and VoiceOver-friendly status updates.",
      ],
      [
        "Neighborhood Exchange",
        "Kotlin, Firebase",
        "2023",
        "Developed a location-aware mobile prototype with secure sign-in and image uploads.|Tested screen layouts across small and large devices and improved empty-state guidance.",
      ],
    ],
  },
  "fresher-campus": {
    name: "Morgan Lee",
    role: "Computer Science Graduate",
    email: "morgan.lee@example.com",
    phone: "+1 617 555 0117",
    location: "Boston, MA",
    summary:
      "Recent computer science graduate with internship experience, collaborative project work, and a strong foundation in software engineering.",
    experience: [
      [
        "Software Engineering Intern",
        "Brightpath",
        "May 2025 – Aug 2025",
        "Implemented a validation workflow that reduced incomplete support submissions by 17%.|Added unit tests for 11 customer account flows.|Worked with a mentor to review pull requests and document edge cases for account forms.",
      ],
    ],
    education: [["B.S. Computer Science", "East Bay University", "2022 – 2026"]],
    skills: [
      "Java",
      "Python",
      "Data structures",
      "SQL",
      "Git",
      "Team collaboration",
      "Unit testing",
      "REST APIs",
      "React",
    ],
    projects: [
      [
        "Campus Room Finder",
        "React, Java, PostgreSQL",
        "2025",
        "Built a searchable campus room directory for a 4-person capstone team.|Added map filters, room availability, and clear empty-state guidance.",
      ],
      [
        "Student Budget Planner",
        "Python, Flask, SQLite",
        "2024",
        "Created a budgeting tool that categorizes expenses and visualizes monthly spending.|Presented the project at the department showcase and incorporated peer feedback.",
      ],
    ],
    educationFirst: true,
  },
  internship: {
    name: "Riley Chen",
    role: "Software Engineering Intern",
    email: "riley.chen@example.com",
    phone: "+1 408 555 0191",
    location: "San Jose, CA",
    summary:
      "Computer science student seeking an engineering internship, bringing hands-on coursework and practical team project experience.",
    experience: [
      [
        "Research Assistant",
        "Applied Computing Lab",
        "Sep 2025 – Present",
        "Prepared datasets and reproducible scripts for a 3-person systems research team.|Reviewed source papers and recorded assumptions to support repeatable experiments.",
      ],
    ],
    education: [
      ["B.S. Computer Science, expected 2027", "Silicon Valley University", "2023 – 2027"],
    ],
    skills: [
      "Python",
      "C++",
      "Git",
      "Linux",
      "Algorithms",
      "Technical writing",
      "Data structures",
      "Unit testing",
    ],
    projects: [
      [
        "Study Group Scheduler",
        "Python, Flask",
        "2025",
        "Created a scheduling tool adopted by 60 students across three courses.|Designed the database schema and added calendar export with input validation.",
      ],
      [
        "Coursework: Systems Monitor",
        "C++, Linux",
        "2024",
        "Built a command-line utility to inspect process and memory usage for systems coursework.|Added test cases and a short user guide for classmates.",
      ],
    ],
    educationFirst: true,
  },
  "research-student": {
    name: "Samira Hassan",
    role: "Research Student",
    email: "samira.hassan@example.com",
    phone: "+1 919 555 0128",
    location: "Durham, NC",
    summary:
      "Research student focused on human-centered computing, reproducible methods, and translating findings into practical insights.",
    experience: [
      [
        "Undergraduate Researcher",
        "Human Systems Lab",
        "Jan 2025 – Present",
        "Analyzed 42 moderated usability sessions and synthesized recurring accessibility barriers.|Co-authored a poster accepted at the regional HCI symposium.|Maintained consent-safe study notes and a reproducible coding guide for the research team.",
      ],
    ],
    education: [["B.S. Information Science", "Carolina Research University", "2023 – 2027"]],
    skills: [
      "Qualitative research",
      "R",
      "Python",
      "Survey design",
      "Data visualization",
      "Literature review",
      "Interview facilitation",
      "Research ethics",
    ],
    projects: [
      [
        "Accessible Maps Study",
        "Mixed-methods research",
        "2025",
        "Designed a 24-participant study evaluating accessibility information in local maps.|Coded interview findings into themes and presented recommendations to a campus accessibility group.",
      ],
      [
        "Campus Wayfinding Audit",
        "Heuristic evaluation · GIS",
        "2024",
        "Audited route information across 3 campus map tools using an accessibility checklist.|Produced annotated findings and a prioritized follow-up study plan.",
      ],
    ],
    educationFirst: true,
  },
  "bootcamp-graduate": {
    name: "Jamie Park",
    role: "Junior Web Developer",
    email: "jamie.park@example.com",
    phone: "+1 503 555 0106",
    location: "Portland, OR",
    summary:
      "Career-transitioning web developer with intensive full-stack training and a portfolio of shipped, user-tested projects.",
    experience: [
      [
        "Web Development Apprentice",
        "Pinecone Studio",
        "Jan 2026 – Mar 2026",
        "Delivered responsive interface improvements during a 10-week apprenticeship.|Resolved 14 accessibility and layout issues with mentor review.|Paired with a developer to test changes and write clear release notes.",
      ],
    ],
    education: [["Full-Stack Development Certificate", "Northwest Code Academy", "2025 – 2026"]],
    skills: [
      "JavaScript",
      "React",
      "Node.js",
      "HTML",
      "CSS",
      "REST APIs",
      "Responsive design",
      "Git",
      "Accessibility",
    ],
    projects: [
      [
        "Neighborhood Pantry",
        "React, Express, SQLite",
        "2026",
        "Built a community pantry inventory app with search and mobile-friendly forms.|Added item categories, form validation, and a simple volunteer handoff flow.",
      ],
      [
        "Local Events Directory",
        "JavaScript, Node.js",
        "2025",
        "Created a searchable event directory with category and date filters.|Used feedback from 8 classmates to improve navigation and mobile layouts.",
      ],
    ],
    educationFirst: true,
  },
  "data-analyst": {
    name: "Drew Wilson",
    role: "Data Analyst",
    email: "drew.wilson@example.com",
    phone: "+1 646 555 0173",
    location: "New York, NY",
    summary:
      "Data analyst translating business questions into reliable metrics, clear dashboards, and actionable recommendations.",
    experience: [
      [
        "Data Analyst",
        "Meridian Retail",
        "May 2022 – Present",
        "Developed weekly sales reporting that reduced manual analysis time by 9 hours.|Identified a replenishment issue affecting 12% of top-selling products and informed a corrective plan.|Presented monthly category trends and recommendations to merchandising leaders.",
      ],
      [
        "Analytics Associate",
        "Common Ground",
        "Jul 2020 – Apr 2022",
        "Built stakeholder dashboards used by 5 departments.|Standardized metric definitions across 3 source systems.|Validated source data and documented metric logic for recurring leadership reports.",
      ],
    ],
    education: [["B.A. Economics", "Empire City College", "2016 – 2020"]],
    skills: [],
    skillGroups: [
      ["Languages", ["SQL", "Python", "R"]],
      ["Frameworks", ["Pandas", "Jupyter", "dbt"]],
      ["Tools", ["Tableau", "Looker", "Excel", "BigQuery"]],
    ],
    projects: [
      [
        "Customer Retention Analysis",
        "SQL, Tableau",
        "2024",
        "Analyzed cohort behavior and identified a 7% retention opportunity in a key segment.|Built a filterable dashboard to compare retention by channel, cohort, and purchase frequency.",
      ],
      [
        "Sales Forecast Review",
        "Python, Pandas, Excel",
        "2023",
        "Compared seasonal baselines with actual sales across 4 product categories.|Summarized forecast gaps and inventory recommendations for a quarterly planning review.",
      ],
    ],
  },
  "data-scientist": {
    name: "Noah Kim",
    role: "Data Scientist",
    email: "noah.kim@example.com",
    phone: "+1 617 555 0153",
    location: "Cambridge, MA",
    summary:
      "Data scientist building interpretable models and decision tools that improve customer and operational outcomes.",
    experience: [
      [
        "Data Scientist",
        "Beacon Insights",
        "Mar 2023 – Present",
        "Developed a demand forecast that improved weekly planning accuracy by 14%.|Designed model monitoring that reduced unplanned retraining events by 35%.|Explained model performance and confidence limits to planning and operations stakeholders.",
      ],
      [
        "Data Science Associate",
        "Oakline Health",
        "Jun 2021 – Feb 2023",
        "Built a readmission risk model evaluated on 28,000 de-identified records.|Partnered with operations to pilot two evidence-based interventions.|Documented cohort definitions and validation results for clinical review.",
      ],
    ],
    education: [
      ["M.S. Applied Statistics", "Atlantic Institute of Technology", "2019 – 2021"],
      ["B.S. Mathematics", "Atlantic Institute of Technology", "2015 – 2019"],
    ],
    skills: [],
    skillGroups: [
      ["Languages", ["Python", "SQL", "R"]],
      ["Frameworks", ["scikit-learn", "PyTorch", "Pandas"]],
      ["Tools", ["MLflow", "Databricks", "Tableau", "AWS"]],
    ],
    projects: [
      [
        "Forecast Evaluation Toolkit",
        "Python, MLflow",
        "2024",
        "Created repeatable backtests for 8 forecasting methods across seasonal demand data.|Added error analysis by horizon and product segment to guide model selection.",
      ],
      [
        "Readmission Risk Study",
        "Python, scikit-learn",
        "2022",
        "Compared interpretable classification methods on de-identified health records.|Evaluated recall, calibration, and subgroup performance before recommending a pilot.",
      ],
    ],
  },
  "ml-ai-engineer": {
    name: "Alexis Romero",
    role: "Machine Learning Engineer",
    email: "alexis.romero@example.com",
    phone: "+1 650 555 0121",
    location: "Palo Alto, CA",
    summary:
      "Machine learning engineer taking models from experimentation to monitored, dependable production systems.",
    experience: [
      [
        "Machine Learning Engineer",
        "Lumen AI",
        "Jan 2023 – Present",
        "Deployed a ranking model that improved relevant search results by 11%.|Reduced inference cost by 23% through batching and model profiling.|Added offline evaluation and production drift monitoring to the model release process.",
      ],
      [
        "ML Engineering Intern",
        "Cobalt Research",
        "May 2022 – Aug 2022",
        "Built an evaluation harness for 6 document classification approaches.|Packaged experiment results and error examples for review by research and product partners.",
      ],
    ],
    education: [["M.S. Computer Science", "West Coast Institute", "2020 – 2022"]],
    skills: [],
    skillGroups: [
      ["Languages", ["Python", "C++", "SQL"]],
      ["Frameworks", ["PyTorch", "Transformers", "FastAPI"]],
      ["Tools", ["Kubernetes", "MLflow", "Vector search", "AWS"]],
    ],
    projects: [
      [
        "Document Retrieval Benchmark",
        "Python, PyTorch",
        "2024",
        "Benchmarked retrieval quality and latency across 5 embedding models.|Compared retrieval quality across query types and documented deployment trade-offs.",
      ],
      [
        "Model Serving API",
        "FastAPI, Docker, MLflow",
        "2023",
        "Built a containerized inference API with request validation and health checks.|Added latency metrics and versioned model metadata for reproducible deployments.",
      ],
    ],
  },
  "data-engineer": {
    name: "Devon Shah",
    role: "Data Engineer",
    email: "devon.shah@example.com",
    phone: "+1 312 555 0176",
    location: "Chicago, IL",
    summary:
      "Data engineer designing trusted, well-documented pipelines that make analytics available to decision makers.",
    experience: [
      [
        "Data Engineer",
        "Lakeview Commerce",
        "Apr 2022 – Present",
        "Built batch and streaming pipelines processing 8M daily events with 99.8% on-time delivery.|Reduced warehouse compute costs by 19% through incremental models.|Added freshness and reconciliation checks that surfaced upstream data issues before reporting.",
      ],
      [
        "Analytics Engineer",
        "Willow Financial",
        "Jul 2020 – Mar 2022",
        "Created 35 tested warehouse models used by finance and product teams.|Partnered with analysts to define reusable customer and revenue metrics.",
      ],
    ],
    education: [["B.S. Information Technology", "Great Lakes University", "2016 – 2020"]],
    skills: [],
    skillGroups: [
      ["Languages", ["Python", "SQL", "Scala"]],
      ["Frameworks", ["Spark", "Airflow", "dbt"]],
      ["Tools", ["Snowflake", "Kafka", "AWS", "Great Expectations"]],
    ],
    projects: [
      [
        "Data Quality Alerts",
        "dbt, Python",
        "2023",
        "Added freshness and schema-change alerts across 40 production datasets.|Created ownership guidance and alert triage notes for data consumers.",
      ],
      [
        "Event Ingestion Pipeline",
        "Kafka, Spark, AWS",
        "2022",
        "Prototyped a fault-tolerant event pipeline with replay and dead-letter handling.|Measured throughput under load and documented recovery procedures.",
      ],
    ],
  },
  "product-manager": {
    name: "Emerson Davis",
    role: "Product Manager",
    email: "emerson.davis@example.com",
    phone: "+1 415 555 0112",
    location: "San Francisco, CA",
    summary:
      "Product manager aligning customer research, business priorities, and engineering execution to deliver measurable product outcomes.",
    experience: [
      [
        "Product Manager",
        "Commonplace",
        "Feb 2022 – Present",
        "Set the roadmap for account activation, improving completed setup by 16%.|Aligned 4 engineering and design partners around quarterly launch metrics.|Reviewed funnel data and customer interviews to prioritize the next release milestones.",
      ],
      [
        "Associate Product Manager",
        "Juniper Market",
        "Jul 2020 – Jan 2022",
        "Prioritized 18 customer-requested improvements using interviews and support data.|Defined acceptance criteria and coordinated release readiness with design, engineering, and support.",
      ],
    ],
    education: [["B.S. Business Administration", "Bay City University", "2016 – 2020"]],
    skills: [
      "Product strategy",
      "Roadmapping",
      "Customer research",
      "Experimentation",
      "Analytics",
      "Agile delivery",
      "Prioritization",
      "Product discovery",
      "Stakeholder alignment",
    ],
    projects: [
      [
        "Onboarding Improvement",
        "Activation strategy",
        "2024",
        "Coordinated a 3-experiment pilot that improved new-user activation by 12%.|Defined success metrics and reviewed qualitative feedback with design and engineering.",
      ],
      [
        "Customer Feedback Program",
        "Product discovery · Research",
        "2023",
        "Established a monthly feedback review combining interviews, support trends, and product analytics.|Converted recurring themes into prioritized roadmap opportunities.",
      ],
    ],
  },
  "ui-ux-designer": {
    name: "Harper Ellis",
    role: "UI/UX Designer",
    email: "harper.ellis@example.com",
    phone: "+1 206 555 0131",
    location: "Seattle, WA",
    summary:
      "Product designer translating user research into clear, accessible interfaces. Partners with product and engineering teams to simplify complex workflows, validate solutions, and improve measurable customer outcomes.",
    experience: [
      [
        "Product Designer",
        "Tidepool Software",
        "May 2022 – Present",
        "Redesigned a billing workflow and reduced user-reported errors by 22% across 3 product teams.|Planned and facilitated 18 usability sessions, turning recurring friction into prioritized design changes.|Built and documented accessible interaction patterns adopted by 3 product teams.|Partnered with engineering to validate responsive prototypes and meet WCAG 2.1 AA requirements.",
      ],
      [
        "UX Design Associate",
        "Northline Studio",
        "Aug 2020 – Apr 2022",
        "Mapped task flows and information architecture for 2 customer-facing products.|Created wireframes and interactive prototypes to align stakeholders before implementation.|Synthesized interviews and support data into actionable design recommendations.",
      ],
    ],
    education: [["B.F.A. Interaction Design", "Cascadia School of Design", "2016 – 2020"]],
    skills: [
      "Figma",
      "User research",
      "Usability testing",
      "Interaction design",
      "Prototyping",
      "Design systems",
      "Accessibility",
      "Information architecture",
      "Wireframing",
      "WCAG 2.1",
      "Journey mapping",
      "Cross-functional collaboration",
    ],
    projects: [
      [
        "Community Services Portal",
        "Responsive service discovery · Figma",
        "2024",
        "Designed and tested an accessible service-finder flow with 12 community providers.|Improved navigation clarity through iterative task-flow prototypes and moderated usability tests.",
      ],
      [
        "Accessible Component Library",
        "Design systems · WCAG 2.1 AA",
        "2023",
        "Created reusable form, navigation, and feedback patterns with documented keyboard and screen-reader behavior.|Partnered with developers to validate component states and reduce inconsistent UI across 3 product areas.",
      ],
    ],
  },
  "project-manager": {
    name: "Quinn Foster",
    role: "Project Manager",
    email: "quinn.foster@example.com",
    phone: "+1 202 555 0178",
    location: "Washington, DC",
    summary:
      "Project manager coordinating cross-functional delivery, risk management, and stakeholder communication across complex programs.",
    experience: [
      [
        "Project Manager",
        "Civic Bridge",
        "Jan 2022 – Present",
        "Delivered a 6-team platform rollout on schedule and within the approved budget.|Introduced risk reviews that reduced unresolved launch blockers by 31%.|Coordinated scope, dependencies, and executive updates through a phased launch.",
      ],
      [
        "Project Coordinator",
        "Elm Consulting",
        "Jun 2020 – Dec 2021",
        "Managed schedules and status reporting across 9 client engagements.|Tracked action items and escalated delivery risks to project leads before key milestones.",
      ],
    ],
    education: [["B.A. Organizational Leadership", "Capital City College", "2016 – 2020"]],
    skills: [
      "Program delivery",
      "Risk management",
      "Budget tracking",
      "Stakeholder communication",
      "Jira",
      "Agile",
      "Resource planning",
      "Dependency tracking",
      "Status reporting",
    ],
    certifications: [["Certified Associate in Project Management", "PMI", "2023"]],
    projects: [
      [
        "Platform Rollout",
        "Cross-functional delivery",
        "2024",
        "Coordinated a phased launch across 6 teams with clear ownership and milestone tracking.|Managed readiness reviews and post-launch issue triage.",
      ],
      [
        "Client Portfolio Tracker",
        "Jira, Power BI",
        "2021",
        "Created a consolidated view of milestones and open risks across 9 client engagements.|Improved weekly status reporting for project leads and client stakeholders.",
      ],
    ],
  },
  "business-analyst": {
    name: "Reese Campbell",
    role: "Business Analyst",
    email: "reese.campbell@example.com",
    phone: "+1 212 555 0184",
    location: "New York, NY",
    summary:
      "Business analyst connecting operational data, stakeholder needs, and clear requirements to improve service delivery.",
    experience: [
      [
        "Business Analyst",
        "Summit Advisory",
        "Mar 2022 – Present",
        "Mapped 11 service workflows and recommended changes that reduced average resolution time by 18%.|Created KPI reporting adopted by 4 regional leaders.|Translated stakeholder interviews into process requirements and measurable acceptance criteria.",
      ],
      [
        "Operations Analyst",
        "Cedar Point Services",
        "Jul 2020 – Feb 2022",
        "Automated a recurring reconciliation process, saving 6 hours weekly.|Investigated data exceptions with operations teams and documented resolution procedures.",
      ],
    ],
    education: [["B.S. Business Analytics", "Metropolitan University", "2016 – 2020"]],
    skills: [
      "Requirements analysis",
      "SQL",
      "Process mapping",
      "Power BI",
      "Excel",
      "Facilitation",
      "User stories",
      "Root-cause analysis",
      "Data validation",
    ],
    projects: [
      [
        "Service Operations Review",
        "Process analysis",
        "2024",
        "Presented a prioritized improvement plan based on 2,400 case records.|Validated recommendations with service leads and documented expected operational measures.",
      ],
      [
        "Reconciliation Workflow",
        "SQL, Excel, Process mapping",
        "2022",
        "Mapped exception paths and automated recurring checks across 3 operational data sources.|Reduced manual review effort by 6 hours each week.",
      ],
    ],
  },
  "finance-accounting": {
    name: "Skyler Morgan",
    role: "Financial Analyst",
    email: "skyler.morgan@example.com",
    phone: "+1 646 555 0198",
    location: "New York, NY",
    summary:
      "Finance professional delivering accurate forecasts, clear variance analysis, and disciplined reporting for business leaders.",
    experience: [
      [
        "Financial Analyst",
        "Northstar Capital",
        "Apr 2022 – Present",
        "Built a monthly forecast model covering $18M in operating expenses.|Improved close reporting turnaround by 2 business days through reconciled source data.|Explained material budget variances and forecast assumptions to department leaders.",
      ],
      [
        "Accounting Associate",
        "Rivermark Group",
        "Jul 2020 – Mar 2022",
        "Prepared account reconciliations and supporting schedules for 3 business units.|Resolved ledger discrepancies and maintained audit-ready documentation for monthly close.",
      ],
    ],
    education: [["B.S. Finance and Accounting", "Empire City University", "2016 – 2020"]],
    skills: [
      "Financial modeling",
      "Forecasting",
      "GAAP",
      "Excel",
      "NetSuite",
      "Variance analysis",
      "Account reconciliation",
      "Month-end close",
      "Budget planning",
    ],
    certifications: [["Certified Management Accountant, Part 1", "IMA", "2024"]],
    awards: ["Recognized for accurate, on-time quarterly reporting in 2023."],
    projects: [
      [
        "Operating Expense Forecast",
        "Excel, NetSuite",
        "2024",
        "Built a monthly forecast model covering $18M in operating expenses.|Added department-level variance commentary and scenario assumptions for leadership review.",
      ],
      [
        "Close Process Improvement",
        "Reconciliation · Reporting",
        "2022",
        "Standardized supporting schedules across 3 business units.|Reduced reporting turnaround by 2 business days through earlier data validation.",
      ],
    ],
  },
};

const professionStyles: Array<{
  slug: string;
  name: string;
  category: ResumeTemplateCategory;
  sample: string;
  atsStyle: AtsResumeStyle;
}> = [
  {
    slug: "software-engineer",
    name: "Software Engineer",
    category: "engineering",
    sample: "software-engineer",
    atsStyle: "executive",
  },
  {
    slug: "full-stack-developer",
    name: "Full-Stack Developer",
    category: "engineering",
    sample: "full-stack-developer",
    atsStyle: "classic",
  },
  {
    slug: "devops-sre",
    name: "DevOps/SRE",
    category: "engineering",
    sample: "devops-sre",
    atsStyle: "executive",
  },
  {
    slug: "mobile-developer",
    name: "Mobile Developer",
    category: "engineering",
    sample: "mobile-developer",
    atsStyle: "ruled",
  },
  {
    slug: "fresher-campus",
    name: "Fresher/Campus",
    category: "students",
    sample: "fresher-campus",
    atsStyle: "classic",
  },
  {
    slug: "internship",
    name: "Internship",
    category: "students",
    sample: "internship",
    atsStyle: "classic",
  },
  {
    slug: "research-student",
    name: "Research Student",
    category: "students",
    sample: "research-student",
    atsStyle: "classic",
  },
  {
    slug: "bootcamp-graduate",
    name: "Bootcamp Graduate",
    category: "students",
    sample: "bootcamp-graduate",
    atsStyle: "executive",
  },
  {
    slug: "data-analyst",
    name: "Data Analyst",
    category: "data-ai",
    sample: "data-analyst",
    atsStyle: "classic",
  },
  {
    slug: "data-scientist",
    name: "Data Scientist",
    category: "data-ai",
    sample: "data-scientist",
    atsStyle: "executive",
  },
  {
    slug: "ml-ai-engineer",
    name: "ML/AI Engineer",
    category: "data-ai",
    sample: "ml-ai-engineer",
    atsStyle: "executive",
  },
  {
    slug: "data-engineer",
    name: "Data Engineer",
    category: "data-ai",
    sample: "data-engineer",
    atsStyle: "classic",
  },
  {
    slug: "product-manager",
    name: "Product Manager",
    category: "product-design",
    sample: "product-manager",
    atsStyle: "ruled",
  },
  {
    slug: "ui-ux-designer",
    name: "UI/UX Designer",
    category: "product-design",
    sample: "ui-ux-designer",
    atsStyle: "classic",
  },
  {
    slug: "project-manager",
    name: "Project Manager",
    category: "product-design",
    sample: "project-manager",
    atsStyle: "ruled",
  },
  {
    slug: "business-analyst",
    name: "Business Analyst",
    category: "business-finance",
    sample: "business-analyst",
    atsStyle: "ruled",
  },
  {
    slug: "finance-accounting",
    name: "Finance/Accounting",
    category: "business-finance",
    sample: "finance-accounting",
    atsStyle: "ruled",
  },
];

export const ATS_THEME_DEFS: ThemeDefinition[] = [
  ...professionStyles.map(({ slug, name, category, sample, atsStyle }): ThemeDefinition => ({
    id: `resume-${slug}`,
    name,
    category,
    ats: true,
    hint: "ATS-friendly",
    sample: sampleCsv(profiles[sample]!),
    cssFile: `${slug}.css`,
    atsStyle,
  })),
];

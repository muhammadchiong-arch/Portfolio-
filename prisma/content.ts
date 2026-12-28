import type { Prisma } from "../lib/generated/prisma/client";
import type { SkillCategory } from "../lib/generated/prisma/enums";

/**
 * The first content of the site. Every fact comes from the resume or from the project's own code.
 * After the first setup, content is changed in the dashboard and not here.
 */

export const profile: Prisma.SiteProfileCreateInput = {
  name: "Muhammad Qhair H. Chiong",
  shortName: "Qhair Chiong",
  title: "Full-stack web developer",
  intro: "I build web systems that help offices and small shops handle orders, records and payments.",
  about: [
    "I am a 4th-year Information Systems student at Zamboanga Peninsula Polytechnic State University. I have been building web-based management systems as a freelance developer since March 2024.",
    "I also work with a mobile LED wall crew in Zamboanga City, where I help set up and run the equipment at live events.",
  ],
  languages: ["English", "Filipino", "Tausug", "Chavacano", "Bisaya (conversational)"],
  photoUrl: "/profile.webp",
  photoAlt: "Portrait of Muhammad Qhair Chiong in a light blue collared shirt",
  // Add the corrected resume before launch. The View resume button stays hidden until then.
  resumeUrl: null,
  email: "kairchiong@gmail.com",
  location: "Zamboanga City, Philippines",
  githubUrl: "https://github.com/muhammadchiong-arch",
  linkedinUrl: "https://www.linkedin.com/in/chiong-muhammad-qhair-h-0480323b2",
  isAvailable: null,
  metaTitle: "Muhammad Qhair Chiong, full-stack web developer",
  metaDescription:
    "Portfolio of Muhammad Qhair Chiong, a full-stack web developer in Zamboanga City who builds management systems for offices and small shops.",
};

/** The last value is false for tools that appear on a project but not in the skills list. */
export const skills: [name: string, category: SkillCategory, published?: boolean][] = [
  ["TypeScript", "LANGUAGE"],
  ["JavaScript", "LANGUAGE"],
  ["PHP", "LANGUAGE"],
  ["React", "FRONTEND"],
  ["Next.js", "FRONTEND"],
  ["Tailwind CSS", "FRONTEND"],
  ["HTML", "FRONTEND"],
  ["CSS", "FRONTEND"],
  ["Node.js", "BACKEND"],
  ["REST APIs", "BACKEND"],
  ["MySQL", "DATABASE"],
  ["PostgreSQL", "DATABASE"],
  ["Git", "TOOL"],
  ["Supabase", "DATABASE", false],
  ["Chart.js", "FRONTEND", false],
];

export type ProjectSeed = Omit<Prisma.ProjectCreateInput, "skills" | "images"> & { stack: string[] };

export const projects: ProjectSeed[] = [
  {
    slug: "ecobag-creations",
    title: "EcoBag Creations",
    type: "FREELANCE",
    stage: "Built, waiting for the owner's testing",
    summary:
      "A management system for a proposed eco-friendly bag business in Zamboanga City. It follows a bag from raw material to sale in one place.",
    description: [
      "Making and selling bags means keeping track of materials, production, orders and money. This system connects those steps, so a sale or a finished batch updates the stock by itself.",
      "It runs on an ordinary shop computer with XAMPP, and also on regular PHP hosting.",
    ],
    features: [
      "Sales counter for walk-in customers",
      "Regular and custom orders",
      "Raw material and finished bag stock",
      "Production based on a list of materials",
      "Cash, GCash and bank payments checked by staff",
      "Expenses, reports and a dashboard",
    ],
    repoUrl: "https://github.com/muhammadchiong-arch/ecobag-creations",
    featured: true,
    published: true,
    stack: ["PHP", "MySQL", "JavaScript", "HTML", "CSS", "Chart.js"],
  },
  {
    slug: "zppsu-hr-onboarding",
    title: "ZPPSU HR Onboarding",
    type: "ACADEMIC",
    status: "IN_DEVELOPMENT",
    stage: "Group capstone",
    summary:
      "A web-based HR system for Zamboanga Peninsula Polytechnic State University. It moves the onboarding of new employees online.",
    description: [
      "New employees at the university go through registration and orientation. This system guides them through it online and keeps their records in one place for the HR office.",
    ],
    features: ["Digital onboarding for newly hired staff", "Employee information records", "Orientation for new employees"],
    published: true,
    stack: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
  },
  {
    slug: "laundrytrack",
    title: "LaundryTrack",
    type: "ACADEMIC",
    status: "IN_DEVELOPMENT",
    summary: "A laundry shop system that follows each order from booking to pickup, so customers can check it themselves.",
    description: [
      "Customers book a drop-off online, and walk-in customers can track their laundry with an order number. Staff move each order forward one step at a time.",
      "It works offline on the shop's own computer.",
    ],
    features: [
      "Online booking in five steps",
      "Order tracking without an account",
      "Status from received to ready for pickup",
      "Cash and GCash payments",
      "Separate access for customers, staff and admin",
    ],
    repoUrl: "https://github.com/muhammadchiong-arch/LaundryTrack-Web",
    published: true,
    stack: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
  },
  {
    // Built for a classmate. Publish it only after the classmate agrees.
    slug: "printservex",
    title: "PrintServeX",
    type: "FREELANCE",
    stage: "Built for a classmate's business proposal",
    summary: "An ordering system for a print shop. Customers send files online, see the price right away and track their order.",
    description: [
      "Customers do not need an account. They upload a file, get an automatic price and receive a reference number. Staff handle the order, payment and supplies in their own portal.",
    ],
    features: [
      "Online print orders with file upload",
      "Automatic prices",
      "Order tracking by reference number",
      "Cash on pickup and GCash payments",
      "Staff portal for orders and supplies",
      "Prices, accounts and reports for the owner",
    ],
    role: "I designed and built the whole system.",
    repoUrl: "https://github.com/muhammadchiong-arch/PrintServeX",
    published: false,
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL"],
  },
];

export const experience: Prisma.ExperienceCreateInput[] = [
  {
    title: "Freelance web developer",
    place: "Self-employed, Zamboanga City",
    type: "FREELANCE",
    startDate: new Date("2024-03-11"),
    description: ["I build web-based management systems from a client's requirements, from the database to the screens."],
  },
  {
    title: "LED wall staff and technical assistant",
    place: "COBI Mobile, Zamboanga City",
    type: "FREELANCE",
    startDate: new Date("2025-09-06"),
    description: ["I help install, run and take down mobile LED walls, and prepare the equipment before and after events."],
  },
  {
    title: "Educational tour in Cebu",
    place: "ZPPSU College of Information and Computing Sciences",
    type: "ACTIVITY",
    periodLabel: "2026",
    description: [
      "I visited five companies and saw how information systems, networking and cybersecurity are used in shipping, food manufacturing and IT services.",
    ],
  },
];

export const education: Prisma.EducationCreateInput[] = [
  {
    school: "Zamboanga Peninsula Polytechnic State University",
    department: "College of Information and Computing Sciences",
    program: "BS Information Systems",
    location: "Zamboanga City",
    // Change this to the graduation year once the date is confirmed.
    periodLabel: "4th-year student",
  },
];

/** Hidden at launch. They can be switched on in the dashboard later. */
export const services: Prisma.ServiceCreateInput[] = [
  { title: "Business management systems", icon: "layout-dashboard", description: "Records, user roles and reports in one place, built around how your office works." },
  { title: "Web applications", icon: "code", description: "Booking, ordering and tracking tools your customers can use on their phones." },
  { title: "Database design", icon: "database", description: "Tables, relationships and rules that keep your data correct as it grows." },
  { title: "Website maintenance", icon: "wrench", description: "Fixes, updates and small changes to a site you already have." },
];

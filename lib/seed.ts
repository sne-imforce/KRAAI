import type { Candidate, Course, Db, Role, Application, Stage } from "./types.ts";

// Demo data for the hackathon. All people are fictional.

const T = (d: string) => new Date(d).toISOString();

const courses: Course[] = [
  { id: "c-powerbi", title: "Power BI for Analysts", hours: 5, lessons: 8, points: 0, paths: ["BI Developer", "Data Analyst"], icon: "📊" },
  { id: "c-azure", title: "Azure Data Fundamentals", hours: 4, lessons: 6, points: 0, paths: ["BI Developer", "Data Engineer"], icon: "☁️" },
  { id: "c-sql", title: "Data Modelling with SQL", hours: 3, lessons: 5, points: 0, paths: ["BI Developer", "Data Analyst", "Data Engineer"], icon: "◆" },
  { id: "c-python", title: "Python for Data", hours: 6, lessons: 9, points: 0, paths: ["Data Analyst", "Data Engineer"], icon: "🐍" },
  { id: "c-story", title: "Telling Stories with Data", hours: 2, lessons: 4, points: 0, paths: ["BI Developer", "Data Analyst"], icon: "💬" },
  { id: "c-safety", title: "Site Safety (OHS Act basics)", hours: 2, lessons: 3, points: 0, paths: ["Electrician", "Driver"], icon: "⛑️" },
  { id: "c-pastel", title: "Sage Pastel Essentials", hours: 4, lessons: 6, points: 0, paths: ["Bookkeeper"], icon: "📒" },
  { id: "c-service", title: "Customer Service Excellence", hours: 2, lessons: 4, points: 0, paths: ["Bookkeeper", "Driver", "Store Supervisor"], icon: "🤝" },
];

const roles: Role[] = [
  { id: "r-da-disc", title: "Data Analyst", company: "Discovery", hiringTeam: "in-house", location: "Sandton", mode: "Hybrid", salary: "R520k – R610k", type: "Permanent", minYears: 2, skills: ["SQL", "Power BI", "Python"], hiringManager: "Lindiwe Zulu", openedAt: T("2026-11-20"), color: "#E9E6DE", status: "open" },
  { id: "r-bi-absa", title: "BI Developer", company: "Absa", hiringTeam: "client", location: "Johannesburg CBD", mode: "Hybrid", salary: "R560k – R640k", type: "Permanent", minYears: 3, skills: ["Power BI", "SQL", "Azure"], hiringManager: "Gerhard Pienaar", openedAt: T("2026-11-14"), color: "#FF9AA5", status: "open" },
  { id: "r-da-voda", title: "Data Analyst", company: "Vodacom", hiringTeam: "client", location: "Midrand", mode: "Hybrid", salary: "R450k – R520k", type: "Permanent", minYears: 1, skills: ["SQL", "Excel", "Power BI"], hiringManager: "Kagiso Moloi", openedAt: T("2026-11-24"), color: "#9FD3FF", status: "open" },
  { id: "r-ins-sanlam", title: "Insights Analyst", company: "Sanlam", hiringTeam: "client", location: "Cape Town", mode: "Remote", salary: "R480k – R560k", type: "Contract", minYears: 2, skills: ["SQL", "Python", "Tableau"], hiringManager: "Annelie de Wet", openedAt: T("2026-11-18"), color: "#F6CB78", status: "open" },
  { id: "r-be-takealot", title: "Backend Engineer", company: "Takealot", hiringTeam: "client", location: "Cape Town", mode: "Hybrid", salary: "R700k – R850k", type: "Permanent", minYears: 3, skills: ["Go", "PostgreSQL", "AWS"], hiringManager: "Yusuf Adams", openedAt: T("2026-11-16"), color: "#7FE7C4", status: "open" },
  { id: "r-elec-eskom", title: "Site Electrician ×5", company: "Eskom Kelvin", hiringTeam: "client", location: "Kempton Park", mode: "On-site", salary: "R28k – R34k pm", type: "Contract", minYears: 3, skills: ["Wireman's licence", "Three-phase", "Safety"], hiringManager: "Sello Mahlangu", openedAt: T("2026-11-07"), color: "#B8AEFF", status: "open" },
  { id: "r-book-ut", title: "Bookkeeper", company: "Ubuntu Talent", hiringTeam: "in-house", location: "Sandton", mode: "On-site", salary: "R22k – R26k pm", type: "Permanent", minYears: 2, skills: ["Pastel", "Excel", "VAT"], hiringManager: "Nomsa Khumalo", openedAt: T("2026-11-25"), color: "#E9E6DE", status: "open" },
];

const palette = ["#B8AEFF", "#9FD3FF", "#7FE7C4", "#F6CB78", "#FF9AA5", "#FFC3A0", "#C9E77F"];

let n = 0;
function cand(p: Partial<Candidate> & Pick<Candidate, "firstName" | "lastName" | "headline">): Candidate {
  n++;
  return {
    id: `cand-${n}`,
    kraaiId: p.kraaiId ?? `KR-${String(9000 + n * 37).padStart(4, "0")}-${String(1000 + n * 211).slice(-4)}`,
    idNumber: "",
    phone: "",
    email: "",
    city: "Johannesburg",
    availability: "Immediate",
    status: "approved",
    source: "Walk-in",
    agencyId: "ag-ut",
    checks: { identity: true, residence: true, phone: true, email: true },
    addresses: [],
    jobs: [],
    qualifications: [],
    references: [],
    courses: [],
    skills: [],
    noShows: 0,
    records: [],
    createdAt: T("2026-10-01"),
    color: palette[n % palette.length],
    ...p,
  };
}

const rec = (id: string, kind: Candidate["records"][number]["kind"], label: string, at: string) => ({
  id,
  kind,
  label,
  payload: {},
  hash: "",
  signedBy: "Nomsa K. · #SB-014",
  at: T(at),
  status: "queued" as const,
  cluster: "devnet" as const,
});

const thandiwe = cand({
  kraaiId: "KR-9803-2217",
  firstName: "Thandiwe",
  lastName: "Mokoena",
  idNumber: "9803120234081",
  phone: "+27824180637",
  email: "thandiwe.mokoena@example.com",
  headline: "Data Analyst",
  color: "#B8AEFF",
  skills: ["SQL", "Power BI", "Excel", "Python", "DAX"],
  careerPath: { from: "Data Analyst", to: "BI Developer" },
  addresses: [
    { id: "a1", line: "14 Jacaranda Ave, Fordsburg", from: "Nov 2026", to: "now", proof: "City Power bill", verified: true },
    { id: "a2", line: "22 Vilakazi St, Orlando West", from: "Mar 2019", to: "Oct 2026", proof: "bank letter", verified: true },
    { id: "a3", line: "5 Church St, Polokwane", from: "2015", to: "2019", proof: "municipal account", verified: true },
  ],
  jobs: [
    { id: "j1", title: "Data Analyst", employer: "Old Mutual", cvFrom: "2025-02", cvTo: "present", confirmedFrom: "2025-02", confirmedTo: "present", type: "permanent", check: "verified", rating: 4.7, rehire: true, placedBy: "TalentHive" },
    { id: "j2", title: "Junior BI Analyst", employer: "Hollard", cvFrom: "2023-01", cvTo: "2025-01", confirmedFrom: "2023-01", confirmedTo: "2025-01", type: "contract", check: "verified", rating: 4.5, rehire: true, leftReason: "Contract ended" },
    { id: "j3", title: "Store Supervisor", employer: "Pick n Pay", cvFrom: "2018-01", cvTo: "2022-12", confirmedFrom: "2019-03", confirmedTo: "2022-12", type: "permanent", check: "mismatch", rating: 4.2, rehire: true },
  ],
  qualifications: [{ id: "q1", title: "BCom Statistics", institution: "Univ. of Pretoria", year: "2022", check: "confirmed" }],
  references: [
    { id: "rf1", name: "Palesa Ngubane", role: "Line manager", company: "Old Mutual", contact: "palesa.n@example.com", status: "verified" },
    { id: "rf2", name: "David Cohen", role: "Team lead", company: "Hollard", contact: "+27 82 555 0142", status: "verified" },
    { id: "rf3", name: "Mpho Sebola", role: "Lecturer", company: "Univ. of Pretoria", contact: "mpho.sebola@example.com", status: "checking" },
  ],
  courses: [
    { courseId: "c-powerbi", progress: 100, score: 88, completedAt: T("2026-10-21") },
    { courseId: "c-story", progress: 100, score: 91, completedAt: T("2026-09-10") },
    { courseId: "c-python", progress: 100, score: 79, completedAt: T("2026-08-02") },
    { courseId: "c-azure", progress: 45 },
  ],
  createdAt: T("2026-08-01"),
  approvedAt: T("2026-08-01T09:12:00"),
  approvedBy: "Nomsa K. · #SB-014",
  records: [
    rec("rc1", "account-opened", "Account opened · ID, address, phone, email verified", "2026-08-01T09:12:00"),
    rec("rc2", "job-verified", "Data Analyst · Old Mutual verified with HR", "2026-08-03T10:00:00"),
    rec("rc3", "job-verified", "Junior BI Analyst · Hollard verified with HR", "2026-08-03T10:20:00"),
    rec("rc4", "qualification-confirmed", "BCom Statistics · Univ. of Pretoria confirmed", "2026-08-04T11:00:00"),
    rec("rc5", "course-completed", "Power BI for Analysts · 88%", "2026-10-21T15:00:00"),
  ],
});

const ayesha = cand({
  kraaiId: "KR-9406-1284",
  firstName: "Ayesha",
  lastName: "Patel",
  idNumber: "9406120184080",
  phone: "+27731230042",
  email: "ayesha.patel@example.com",
  headline: "Bookkeeper",
  status: "pending",
  source: "Walk-in",
  color: "#B8AEFF",
  skills: ["Excel", "SQL", "Pastel", "VAT"],
  checks: { identity: true, residence: true, phone: true, email: false },
  addresses: [{ id: "a1", line: "14 Jacaranda Ave, Fordsburg, JHB 2092", from: "Nov 2026", to: "now", proof: "City Power statement · 02 Nov 2026", verified: true }],
  jobs: [{ id: "j1", title: "Accounts Clerk", employer: "Spar Group", cvFrom: "2021-06", cvTo: "2025-10", type: "permanent", check: "unverified" }],
  createdAt: T("2026-11-28T07:52:00"),
});

const pending2 = cand({
  firstName: "Pieter", lastName: "van Wyk", headline: "Electrician", status: "pending", source: "Referral",
  idNumber: "8807155012081", phone: "+27829910231", email: "pieter.vw@example.com",
  checks: { identity: true, residence: false, phone: false, email: false }, skills: ["Three-phase", "Wireman's licence"],
  createdAt: T("2026-11-28T07:31:00"),
});
const pending3 = cand({
  firstName: "Karabo", lastName: "Dlamini", headline: "Driver", status: "pending", source: "Walk-in",
  idNumber: "9501225123080", phone: "+27845567810", email: "karabo.d@example.com",
  checks: { identity: true, residence: false, phone: true, email: true }, skills: ["Code 14", "PrDP"],
  addresses: [{ id: "a1", line: "88 Main Rd, Tembisa", from: "2020", to: "now", proof: "Municipal account · Jun 2026 (older than 3 months)", verified: false }],
  createdAt: T("2026-11-27T15:10:00"),
});

const pool = [
  cand({ firstName: "Bongani", lastName: "Mthembu", headline: "Driver", skills: ["Code 14", "PrDP"], approvedAt: T("2026-11-27T14:02:00"),
    jobs: [{ id: "j1", title: "Truck Driver", employer: "Imperial Logistics", cvFrom: "2019-04", cvTo: "2026-06", confirmedFrom: "2019-04", confirmedTo: "2026-06", type: "permanent", check: "verified", rating: 4.3, rehire: true }],
    references: [{ id: "r1", name: "Themba Zulu", role: "Fleet manager", company: "Imperial", contact: "+27 82 000 1111", status: "verified" }] }),
  cand({ firstName: "Tumelo", lastName: "Sithole", headline: "BCom Info Systems · UJ", skills: ["SQL", "Excel", "Python"],
    jobs: [{ id: "j1", title: "Data Intern", employer: "Standard Bank", cvFrom: "2024-01", cvTo: "2026-06", confirmedFrom: "2024-01", confirmedTo: "2026-06", type: "contract", check: "verified", rating: 4.8, rehire: true }],
    qualifications: [{ id: "q1", title: "BCom Info Systems", institution: "UJ", year: "2023", check: "confirmed" }],
    references: [{ id: "r1", name: "A. Naidoo", role: "Manager", company: "Standard Bank", contact: "x", status: "verified" }, { id: "r2", name: "L. Botha", role: "Lecturer", company: "UJ", contact: "x", status: "verified" }],
    courses: [{ courseId: "c-sql", progress: 100, completedAt: T("2026-07-01") }, { courseId: "c-python", progress: 100, completedAt: T("2026-07-20") }] }),
  cand({ firstName: "Naledi", lastName: "Mahlangu", headline: "BSc Stats · Wits", skills: ["R", "SQL", "Tableau"],
    jobs: [{ id: "j1", title: "Research Assistant", employer: "Wits", cvFrom: "2023-02", cvTo: "2025-12", confirmedFrom: "2023-02", confirmedTo: "2025-12", type: "contract", check: "verified", rating: 4.4, rehire: true }],
    qualifications: [{ id: "q1", title: "BSc Statistics", institution: "Wits", year: "2022", check: "confirmed" }],
    references: [{ id: "r1", name: "Prof. Dube", role: "Supervisor", company: "Wits", contact: "x", status: "verified" }] }),
  cand({ firstName: "Johan", lastName: "Botha", headline: "Diploma IT · CPUT", skills: ["Power BI", "DAX"],
    jobs: [{ id: "j1", title: "IT Support", employer: "Shoprite", cvFrom: "2022-03", cvTo: "2025-02", confirmedFrom: "2022-03", confirmedTo: "2025-02", type: "permanent", check: "verified", rating: 3.9, rehire: true }] }),
  cand({ firstName: "Zanele", lastName: "Nkosi", headline: "3 yrs · Capitec", skills: ["SQL", "Power BI", "Azure"],
    jobs: [{ id: "j1", title: "Reporting Analyst", employer: "Capitec", cvFrom: "2023-01", cvTo: "present", confirmedFrom: "2023-01", confirmedTo: "present", type: "permanent", check: "verified", rating: 4.6, rehire: true }],
    references: [{ id: "r1", name: "R. Jacobs", role: "Manager", company: "Capitec", contact: "x", status: "verified" }, { id: "r2", name: "S. Pillay", role: "Peer", company: "Capitec", contact: "x", status: "verified" }] }),
  cand({ firstName: "Lwazi", lastName: "Mabaso", headline: "3 yrs · Vodacom", skills: ["SQL", "Python"],
    jobs: [{ id: "j1", title: "Data Analyst", employer: "Vodacom", cvFrom: "2023-05", cvTo: "present", confirmedFrom: "2023-05", confirmedTo: "present", type: "permanent", check: "verified", rating: 4.1, rehire: true }] }),
  cand({ firstName: "Rudi", lastName: "Gouws", headline: "5 yrs · Sasol", skills: ["SQL", "SAS"], noShows: 1,
    jobs: [{ id: "j1", title: "Analyst", employer: "Sasol", cvFrom: "2020-01", cvTo: "2025-01", confirmedFrom: "2020-01", confirmedTo: "2025-01", type: "permanent", check: "verified", rating: 3.8, rehire: false }] }),
  cand({ firstName: "Kgothatso", lastName: "Seema", headline: "4 yrs · Standard Bank", skills: ["SQL", "Power BI", "Python"],
    jobs: [{ id: "j1", title: "BI Analyst", employer: "Standard Bank", cvFrom: "2022-08", cvTo: "present", confirmedFrom: "2022-08", confirmedTo: "present", type: "permanent", check: "verified", rating: 4.7, rehire: true }],
    references: [{ id: "r1", name: "M. Smit", role: "Head of BI", company: "Standard Bank", contact: "x", status: "verified" }, { id: "r2", name: "T. Khoza", role: "Peer", company: "Standard Bank", contact: "x", status: "verified" }, { id: "r3", name: "B. Adams", role: "Lecturer", company: "UCT", contact: "x", status: "verified" }] }),
];

function app(id: string, candidateId: string, roleId: string, stage: Stage, dates: string[], source: "app" | "recruiter" = "recruiter", interviewAt?: string): Application {
  const order: Stage[] = ["applied", "checked", "shortlisted", "interview", "offer", "placed"];
  const upto = order.indexOf(stage);
  return {
    id, candidateId, roleId, stage, source, interviewAt,
    history: order.slice(0, upto + 1).map((s, i) => ({ stage: s, at: T(dates[Math.min(i, dates.length - 1)]) })),
  };
}

const [bongani, tumelo, naledi, johan, zanele, lwazi, rudi, kgothatso] = pool;

const applications: Application[] = [
  app("ap1", thandiwe.id, "r-da-disc", "interview", ["2026-11-18", "2026-11-19", "2026-11-21", "2026-11-26"], "app", T("2026-11-28T14:00:00+02:00")),
  app("ap2", thandiwe.id, "r-bi-absa", "checked", ["2026-11-26", "2026-11-27"], "app"),
  app("ap3", tumelo.id, "r-da-disc", "applied", ["2026-11-22"]),
  app("ap4", naledi.id, "r-da-disc", "applied", ["2026-11-22"]),
  app("ap5", johan.id, "r-da-disc", "applied", ["2026-11-23"]),
  app("ap6", zanele.id, "r-da-disc", "shortlisted", ["2026-11-20", "2026-11-21", "2026-11-22"]),
  app("ap7", lwazi.id, "r-da-disc", "interview", ["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-25"]),
  app("ap8", rudi.id, "r-da-disc", "interview", ["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-24"]),
  app("ap9", kgothatso.id, "r-da-disc", "offer", ["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-24", "2026-11-26"]),
  app("ap10", bongani.id, "r-elec-eskom", "applied", ["2026-11-27"]),
];

export function seed(): Db {
  return {
    agency: { id: "ag-ut", name: "Ubuntu Talent", branch: "Sandton branch", kind: "agency" },
    recruiter: { id: "rec-nk", name: "Nomsa Khumalo", code: "#SB-014", initials: "NK" },
    candidates: [thandiwe, ayesha, pending2, pending3, ...pool],
    roles,
    applications,
    courses,
    activity: [
      { id: "ac1", at: T("2026-11-28T08:02:00+02:00"), text: "Kgothatso Seema received an offer from Discovery", sub: "Offer stage", icon: "doc" },
      { id: "ac2", at: T("2026-11-27T14:02:00+02:00"), text: "Bongani Mthembu verified · record opened", sub: "KRAAI account opened", icon: "shield" },
    ],
  };
}

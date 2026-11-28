// KRAAI works like a bank, but for recruitment. It never holds money.
// Bank -> recruitment agency or in-house team. Branch consultant -> recruiter.
// Customer -> candidate. Account -> verified career record.

export type CandidateStatus = "pending" | "approved" | "declined";

export type CheckKey = "identity" | "residence" | "phone" | "email";

export interface Address {
  id: string;
  line: string;
  from: string; // "Mar 2019"
  to: string; // "now" or "Oct 2026"
  proof: string; // "City Power bill"
  verified: boolean;
}

export type JobCheck = "verified" | "mismatch" | "unverified";

export interface WorkHistory {
  id: string;
  title: string;
  employer: string;
  // What the candidate wrote on their CV
  cvFrom: string; // YYYY-MM
  cvTo: string; // YYYY-MM or "present"
  // What the employer confirmed (only set once checked)
  confirmedFrom?: string;
  confirmedTo?: string;
  type: "permanent" | "contract" | "temporary";
  check: JobCheck;
  rating?: number; // employer rating out of 5
  rehire?: boolean;
  placedBy?: string;
  leftReason?: string;
}

export interface Qualification {
  id: string;
  title: string;
  institution: string;
  year: string;
  check: "confirmed" | "unverified";
}

export type ReferenceStatus = "new" | "checking" | "verified";

export interface Reference {
  id: string;
  name: string;
  role: string;
  company: string;
  contact: string;
  status: ReferenceStatus;
}

export interface CourseProgress {
  courseId: string;
  progress: number; // 0-100
  score?: number; // assessment %
  completedAt?: string;
}

export type RecordKind =
  | "account-opened"
  | "job-verified"
  | "qualification-confirmed"
  | "reference-verified"
  | "course-completed"
  | "placement";

/** A verified record "deposited" into the candidate's account and stamped on Solana. */
export interface ChainRecord {
  id: string;
  kind: RecordKind;
  label: string;
  /** The exact off-chain payload that was hashed. Never contains ID numbers, phone or address. */
  payload: Record<string, string | number | boolean>;
  hash: string; // sha256 hex of canonical payload
  signedBy: string; // recruiter name + code
  at: string; // ISO time
  status: "confirmed" | "queued" | "failed";
  signature?: string; // Solana tx signature
  cluster: "devnet" | "mainnet-beta";
  error?: string;
}

export interface Candidate {
  id: string;
  kraaiId: string; // like an account number
  firstName: string;
  lastName: string;
  idNumber: string;
  phone: string; // E.164 without spaces, e.g. +27824180637
  email: string;
  headline: string; // "Data Analyst"
  city: string;
  availability: string;
  status: CandidateStatus;
  source: string; // "Walk-in", "Referral"
  agencyId: string;
  checks: Record<CheckKey, boolean>;
  addresses: Address[];
  jobs: WorkHistory[];
  qualifications: Qualification[];
  references: Reference[];
  courses: CourseProgress[];
  careerPath?: { from: string; to: string };
  skills: string[];
  noShows: number;
  records: ChainRecord[];
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  declineReason?: string;
  loginCode?: { code: string; expires: number };
  color: string;
}

export type Stage = "applied" | "checked" | "shortlisted" | "interview" | "offer" | "placed" | "declined";

export const STAGES: Stage[] = ["applied", "checked", "shortlisted", "interview", "offer", "placed"];

export const STAGE_LABEL: Record<Stage, string> = {
  applied: "Applied",
  checked: "CV & references checked",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offer: "Offer",
  placed: "Placed",
  declined: "Not successful",
};

export interface Role {
  id: string;
  title: string;
  company: string;
  hiringTeam: "client" | "in-house";
  location: string;
  mode: "On-site" | "Hybrid" | "Remote";
  salary: string;
  type: "Permanent" | "Contract";
  minYears: number;
  skills: string[];
  hiringManager: string;
  openedAt: string;
  color: string;
  status: "open" | "closed";
}

export interface Application {
  id: string;
  candidateId: string;
  roleId: string;
  stage: Stage;
  history: { stage: Stage; at: string; note?: string }[];
  interviewAt?: string;
  source: "app" | "recruiter";
}

export interface Course {
  id: string;
  title: string;
  hours: number;
  lessons: number;
  points: number; // score points it adds
  paths: string[]; // career path targets it belongs to
  icon: string;
}

export interface Recruiter {
  id: string;
  name: string;
  code: string; // "#SB-014"
  initials: string;
}

export interface Agency {
  id: string;
  name: string;
  branch: string;
  kind: "agency" | "in-house";
}

export interface ActivityItem {
  id: string;
  at: string;
  text: string;
  sub: string;
  icon: "shield" | "doc" | "send" | "brief";
}

export interface Db {
  agency: Agency;
  recruiter: Recruiter;
  candidates: Candidate[];
  roles: Role[];
  applications: Application[];
  courses: Course[];
  activity: ActivityItem[];
}

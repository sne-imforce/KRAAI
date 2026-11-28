import type { Candidate, Course } from "./types.ts";

// The KRAAI score works like a credit score: 300 to 850, built from a candidate's past jobs.
export const SCORE_MIN = 300;
export const SCORE_MAX = 850;

export interface ScoreFactor {
  key: "tenure" | "ratings" | "accuracy" | "references" | "courses" | "noShows";
  label: string;
  weight: number;
  value: number; // 0..1
  display: string;
}

/** Months between two YYYY-MM values ("present" = now). */
export function monthsBetween(from: string, to: string, now = new Date()): number {
  const [fy, fm] = from.split("-").map(Number);
  let ty: number, tm: number;
  if (to === "present") {
    ty = now.getFullYear();
    tm = now.getMonth() + 1;
  } else {
    [ty, tm] = to.split("-").map(Number);
  }
  return Math.max(0, (ty - fy) * 12 + (tm - fm) + 1);
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function scoreFactors(c: Candidate, now = new Date()): ScoreFactor[] {
  const jobs = c.jobs;
  // Tenure: average months per verified job, using employer-confirmed dates. 36 months = full marks.
  // Unchecked CV claims do not count until an employer confirms them.
  const months = jobs.filter((j) => j.check !== "unverified").map((j) =>
    monthsBetween(j.confirmedFrom ?? j.cvFrom, j.confirmedTo ?? j.cvTo, now),
  );
  const avgMonths = months.length ? months.reduce((a, b) => a + b, 0) / months.length : 0;

  const rated = jobs.filter((j) => typeof j.rating === "number");
  const avgRating = rated.length ? rated.reduce((a, j) => a + (j.rating ?? 0), 0) / rated.length : 0;

  const checkable = jobs.length + c.qualifications.length;
  const accurate =
    jobs.filter((j) => j.check === "verified").length +
    c.qualifications.filter((q) => q.check === "confirmed").length;

  const refsVerified = c.references.filter((r) => r.status === "verified").length;
  const coursesDone = c.courses.filter((p) => p.completedAt).length;

  return [
    {
      key: "tenure",
      label: "Job tenure",
      weight: 0.25,
      value: clamp(avgMonths / 36),
      display: `${(avgMonths / 12).toFixed(1)} yrs`,
    },
    {
      key: "ratings",
      label: "Employer ratings",
      weight: 0.25,
      value: clamp(avgRating / 5),
      display: rated.length ? `${avgRating.toFixed(1)}/5` : "none",
    },
    {
      key: "accuracy",
      label: "CV accuracy",
      weight: 0.2,
      value: checkable ? accurate / checkable : 0,
      display: `${accurate} of ${checkable}`,
    },
    {
      key: "references",
      label: "References",
      weight: 0.15,
      value: clamp(refsVerified / 3),
      display: `${refsVerified} ✓`,
    },
    {
      key: "courses",
      label: "Short courses",
      weight: 0.1,
      value: clamp(coursesDone / 5),
      display: `${coursesDone} done`,
    },
    {
      key: "noShows",
      label: "No-shows",
      weight: 0.05,
      value: clamp(1 - c.noShows / 3),
      display: String(c.noShows),
    },
  ];
}

export function kraaiScore(c: Candidate, now = new Date()): number {
  const f = scoreFactors(c, now);
  const weighted = f.reduce((a, x) => a + x.weight * x.value, 0);
  return Math.round(SCORE_MIN + (SCORE_MAX - SCORE_MIN) * weighted);
}

export function scoreBand(score: number): { label: string; tone: "ok" | "t" | "wait" | "bad" } {
  if (score >= 730) return { label: "Very good", tone: "ok" };
  if (score >= 670) return { label: "Good", tone: "t" };
  if (score >= 580) return { label: "Fair", tone: "wait" };
  return { label: "Building", tone: "bad" };
}

/** Points a course would add if finished, so the app can show "+12 score". */
export function coursePoints(c: Candidate, course: Course, now = new Date()): number {
  if (c.courses.some((p) => p.courseId === course.id && p.completedAt)) return 0;
  const before = kraaiScore(c, now);
  const after = kraaiScore(
    { ...c, courses: [...c.courses.filter((p) => p.courseId !== course.id), { courseId: course.id, progress: 100, completedAt: now.toISOString() }] },
    now,
  );
  return after - before;
}

/** How well a candidate fits a role: skills overlap plus experience. */
export function fit(
  c: Candidate,
  role: { skills: string[]; minYears: number; title: string },
  now = new Date(),
): { label: "Great fit" | "Good fit" | "Stretch"; reasons: string[]; gaps: string[] } {
  const have = new Set(c.skills.map((s) => s.toLowerCase()));
  const matched = role.skills.filter((s) => have.has(s.toLowerCase()));
  const gaps = role.skills.filter((s) => !have.has(s.toLowerCase()));
  const verifiedMonths = c.jobs
    .filter((j) => j.check === "verified")
    .reduce((a, j) => a + monthsBetween(j.confirmedFrom ?? j.cvFrom, j.confirmedTo ?? j.cvTo, now), 0);
  const years = verifiedMonths / 12;
  const reasons: string[] = [];
  if (years > 0) reasons.push(`${Math.floor(years)} yrs experience, verified`);
  if (matched.length) reasons.push(`${matched.join(", ")}`);
  const skillRatio = role.skills.length ? matched.length / role.skills.length : 1;
  const yearsOk = years >= role.minYears;
  const label = skillRatio >= 0.66 && yearsOk ? "Great fit" : skillRatio >= 0.34 ? "Good fit" : "Stretch";
  return { label, reasons, gaps };
}

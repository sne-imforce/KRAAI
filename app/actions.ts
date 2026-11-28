"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomInt } from "node:crypto";
import type { CheckKey, Stage } from "@/lib/types";
import { STAGE_LABEL } from "@/lib/types";
import { db, save, uid, candidate, role, course, newKraaiId, logActivity, resetDemo } from "@/lib/store";
import { deposit, stampQueued } from "@/lib/records";
import { requireCrm, requireCandidate } from "@/lib/session";
import { checkSaId, normalisePhone } from "@/lib/format";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/* ---------------- CRM: sign-in ---------------- */

export async function crmLogin() {
  (await cookies()).set("kraai_crm", "1", { httpOnly: true, sameSite: "lax", path: "/" });
  redirect("/crm");
}

export async function crmLogout() {
  (await cookies()).delete("kraai_crm");
  redirect("/crm/login");
}

export async function resetDemoData() {
  await requireCrm();
  resetDemo();
  revalidatePath("/", "layout");
  redirect("/crm");
}

/* ---------------- CRM: open an account (register a candidate) ---------------- */

export async function registerCandidate(f: FormData) {
  await requireCrm();
  const idNumber = s(f, "idNumber").replace(/\s/g, "");
  const phone = normalisePhone(s(f, "phone"));
  const firstName = s(f, "firstName");
  const lastName = s(f, "lastName");
  if (!firstName || !lastName) redirect("/crm/register?err=name");
  if (!checkSaId(idNumber).valid) redirect("/crm/register?err=id");
  if (db().candidates.some((c) => c.idNumber === idNumber)) redirect("/crm/register?err=duplicate");
  if (db().candidates.some((c) => c.phone === phone)) redirect("/crm/register?err=phone");

  const c = {
    id: uid("cand"),
    kraaiId: newKraaiId(idNumber),
    firstName,
    lastName,
    idNumber,
    phone,
    email: s(f, "email"),
    headline: s(f, "headline") || "Candidate",
    city: s(f, "city") || "Johannesburg",
    availability: s(f, "availability") || "Immediate",
    status: "pending" as const,
    source: s(f, "source") || "Walk-in",
    agencyId: db().agency.id,
    checks: {
      identity: f.get("chk_identity") === "on",
      residence: f.get("chk_residence") === "on",
      phone: f.get("chk_phone") === "on",
      email: f.get("chk_email") === "on",
    },
    addresses: s(f, "address")
      ? [{ id: uid("adr"), line: s(f, "address"), from: s(f, "addressSince") || "now", to: "now", proof: s(f, "proof") || "Proof of residence", verified: f.get("chk_residence") === "on" }]
      : [],
    jobs: [],
    qualifications: [],
    references: [],
    courses: [],
    skills: s(f, "skills").split(",").map((x) => x.trim()).filter(Boolean),
    noShows: 0,
    records: [],
    createdAt: new Date().toISOString(),
    color: ["#B8AEFF", "#9FD3FF", "#7FE7C4", "#F6CB78", "#FF9AA5"][randomInt(5)],
  };
  db().candidates.unshift(c);
  logActivity(`${firstName} ${lastName} registered at the branch`, "Waiting for consultant approval", "shield");
  save();
  redirect(`/crm/candidates/${c.id}`);
}

export async function toggleCheck(candidateId: string, key: CheckKey) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c || c.status !== "pending") return;
  c.checks[key] = !c.checks[key];
  if (key === "residence") c.addresses.forEach((a) => a.to === "now" && (a.verified = c.checks.residence));
  save();
  revalidatePath(`/crm/candidates/${candidateId}`);
}

/** Like opening a bank account: only a consultant can approve, and only when every check passes. */
export async function approveCandidate(candidateId: string) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c || c.status !== "pending") redirect(`/crm/candidates/${candidateId}`);
  if (!Object.values(c.checks).every(Boolean)) redirect(`/crm/candidates/${candidateId}?err=checks`);
  const { recruiter } = db();
  c.status = "approved";
  c.approvedAt = new Date().toISOString();
  c.approvedBy = `${recruiter.name} · ${recruiter.code}`;
  logActivity(`${c.firstName} ${c.lastName} verified · record opened`, c.kraaiId, "shield");
  await deposit(c, "account-opened", "Account opened · ID, address, phone, email verified", {
    checks: "identity,residence,phone,email",
  });
  revalidatePath("/crm", "layout");
  redirect(`/crm/candidates/${candidateId}?ok=approved`);
}

export async function declineCandidate(candidateId: string, f: FormData) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  c.status = "declined";
  c.declineReason = s(f, "reason") || "Declined by consultant";
  save();
  redirect(`/crm/approvals`);
}

/* ---------------- CRM: validate the CV ---------------- */

export async function verifyJob(candidateId: string, jobId: string, f: FormData) {
  await requireCrm();
  const c = candidate(candidateId);
  const j = c?.jobs.find((x) => x.id === jobId);
  if (!c || !j) return;
  j.confirmedFrom = s(f, "from") || j.cvFrom;
  j.confirmedTo = s(f, "to") || j.cvTo;
  const rating = Number(s(f, "rating"));
  if (rating) j.rating = Math.min(5, Math.max(1, rating));
  j.rehire = f.get("rehire") === "on";
  const matches = j.confirmedFrom === j.cvFrom && j.confirmedTo === j.cvTo;
  j.check = matches ? "verified" : "mismatch";
  save();
  if (matches) {
    await deposit(c, "job-verified", `${j.title} · ${j.employer} verified with HR`, {
      employer: j.employer, title: j.title, from: j.confirmedFrom, to: j.confirmedTo, rating: j.rating ?? 0,
    });
  }
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function useEmployerDates(candidateId: string, jobId: string) {
  await requireCrm();
  const c = candidate(candidateId);
  const j = c?.jobs.find((x) => x.id === jobId);
  if (!c || !j || !j.confirmedFrom || !j.confirmedTo) return;
  j.cvFrom = j.confirmedFrom;
  j.cvTo = j.confirmedTo;
  j.check = "verified";
  save();
  await deposit(c, "job-verified", `${j.title} · ${j.employer} verified (employer dates used)`, {
    employer: j.employer, title: j.title, from: j.confirmedFrom, to: j.confirmedTo, rating: j.rating ?? 0,
  });
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function addJob(candidateId: string, f: FormData) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  c.jobs.unshift({
    id: uid("job"),
    title: s(f, "title"),
    employer: s(f, "employer"),
    cvFrom: s(f, "from"),
    cvTo: s(f, "to") || "present",
    type: (s(f, "type") as "permanent" | "contract" | "temporary") || "permanent",
    check: "unverified",
  });
  save();
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function confirmQualification(candidateId: string, qId: string) {
  await requireCrm();
  const c = candidate(candidateId);
  const q = c?.qualifications.find((x) => x.id === qId);
  if (!c || !q) return;
  q.check = "confirmed";
  save();
  await deposit(c, "qualification-confirmed", `${q.title} · ${q.institution} confirmed`, {
    title: q.title, institution: q.institution, year: q.year,
  });
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function addQualification(candidateId: string, f: FormData) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  c.qualifications.push({ id: uid("q"), title: s(f, "title"), institution: s(f, "institution"), year: s(f, "year"), check: "unverified" });
  save();
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function addAddress(candidateId: string, f: FormData) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  const now = new Date().toLocaleDateString("en-ZA", { month: "short", year: "numeric" });
  c.addresses.forEach((a) => {
    if (a.to === "now") a.to = now;
  });
  c.addresses.unshift({ id: uid("adr"), line: s(f, "line"), from: now, to: "now", proof: s(f, "proof") || "Proof of residence", verified: f.get("verified") === "on" });
  save();
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function setReferenceStatus(candidateId: string, refId: string, status: "checking" | "verified") {
  await requireCrm();
  const c = candidate(candidateId);
  const r = c?.references.find((x) => x.id === refId);
  if (!c || !r) return;
  r.status = status;
  save();
  if (status === "verified") {
    await deposit(c, "reference-verified", `Reference from ${r.role} · ${r.company} confirmed`, {
      role: r.role, company: r.company,
    });
  }
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function recordNoShow(candidateId: string) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  c.noShows++;
  save();
  revalidatePath(`/crm/candidates/${candidateId}`);
}

export async function stampAll(candidateId: string) {
  await requireCrm();
  const c = candidate(candidateId);
  if (!c) return;
  await stampQueued(c);
  revalidatePath(`/crm/candidates/${candidateId}`);
}

/* ---------------- CRM: roles and pipeline ---------------- */

export async function createRole(f: FormData) {
  await requireCrm();
  const r = {
    id: uid("role"),
    title: s(f, "title"),
    company: s(f, "company"),
    hiringTeam: (s(f, "hiringTeam") as "client" | "in-house") || "client",
    location: s(f, "location"),
    mode: (s(f, "mode") as "On-site" | "Hybrid" | "Remote") || "Hybrid",
    salary: s(f, "salary"),
    type: (s(f, "type") as "Permanent" | "Contract") || "Permanent",
    minYears: Number(s(f, "minYears")) || 0,
    skills: s(f, "skills").split(",").map((x) => x.trim()).filter(Boolean),
    hiringManager: s(f, "hiringManager"),
    openedAt: new Date().toISOString(),
    color: "#E9E6DE",
    status: "open" as const,
  };
  db().roles.unshift(r);
  logActivity(`New role: ${r.title} · ${r.company}`, r.hiringTeam === "in-house" ? "In-house team" : "Client role", "brief");
  save();
  redirect(`/crm/roles/${r.id}`);
}

export async function moveApplication(appId: string, stage: Stage) {
  await requireCrm();
  const a = db().applications.find((x) => x.id === appId);
  if (!a) return;
  a.stage = stage;
  a.history.push({ stage, at: new Date().toISOString() });
  const c = candidate(a.candidateId);
  const r = role(a.roleId);
  save();
  if (c && r) {
    logActivity(`${c.firstName} ${c.lastName} → ${STAGE_LABEL[stage]}`, `${r.title} · ${r.company}`, stage === "placed" ? "doc" : "brief");
    if (stage === "placed") {
      await deposit(c, "placement", `Placed as ${r.title} · ${r.company}`, { role: r.title, company: r.company, type: r.type });
    }
  }
  revalidatePath(`/crm/roles/${a.roleId}`);
}

export async function addToRole(roleId: string, f: FormData) {
  await requireCrm();
  const candidateId = s(f, "candidateId");
  if (!candidateId || db().applications.some((a) => a.roleId === roleId && a.candidateId === candidateId)) return;
  const now = new Date().toISOString();
  db().applications.push({ id: uid("app"), candidateId, roleId, stage: "applied", history: [{ stage: "applied", at: now, note: "Added from verified pool" }], source: "recruiter" });
  save();
  revalidatePath(`/crm/roles/${roleId}`);
}

/* ---------------- Mobile app: sign-in (approved candidates only) ---------------- */

export async function requestLoginCode(f: FormData) {
  const phone = normalisePhone(s(f, "phone"));
  const c = db().candidates.find((x) => x.phone === phone);
  if (!c) redirect(`/m/login?err=unknown&phone=${encodeURIComponent(phone)}`);
  if (c.status !== "approved") redirect(`/m/login?err=pending&phone=${encodeURIComponent(phone)}`);
  c.loginCode = { code: String(randomInt(100000, 1000000)), expires: Date.now() + 10 * 60_000 };
  save();
  // No SMS gateway in the demo: the code is shown on screen.
  redirect(`/m/login?step=code&phone=${encodeURIComponent(phone)}`);
}

export async function verifyLoginCode(f: FormData) {
  const phone = normalisePhone(s(f, "phone"));
  const code = s(f, "code");
  const c = db().candidates.find((x) => x.phone === phone);
  if (!c || c.status !== "approved" || !c.loginCode || c.loginCode.expires < Date.now() || c.loginCode.code !== code) {
    redirect(`/m/login?step=code&err=code&phone=${encodeURIComponent(phone)}`);
  }
  c.loginCode = undefined;
  save();
  (await cookies()).set("kraai_cand", c.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect("/m");
}

export async function candidateLogout() {
  (await cookies()).delete("kraai_cand");
  redirect("/m/login");
}

/* ---------------- Mobile app: candidate actions ---------------- */

export async function applyToRole(roleId: string) {
  const c = await requireCandidate();
  const r = role(roleId);
  if (!r) redirect("/m/jobs");
  if (!db().applications.some((a) => a.roleId === roleId && a.candidateId === c.id)) {
    db().applications.push({
      id: uid("app"), candidateId: c.id, roleId, stage: "applied", source: "app",
      history: [{ stage: "applied", at: new Date().toISOString(), note: "Applied with KRAAI record" }],
    });
    logActivity(`${c.firstName} ${c.lastName} applied from the app`, `${r.title} · ${r.company}`, "send");
    save();
  }
  redirect("/m/applied?ok=applied");
}

export async function addReference(f: FormData) {
  const c = await requireCandidate();
  if (!s(f, "name") || !s(f, "contact")) redirect("/m/me?err=ref");
  c.references.push({ id: uid("ref"), name: s(f, "name"), company: s(f, "company"), role: s(f, "role"), contact: s(f, "contact"), status: "new" });
  save();
  redirect("/m/me?ok=ref");
}

export async function removeReference(refId: string) {
  const c = await requireCandidate();
  c.references = c.references.filter((r) => r.id !== refId || r.status === "verified");
  save();
  redirect("/m/me");
}

export async function setCareerPath(f: FormData) {
  const c = await requireCandidate();
  const to = s(f, "to");
  if (to) c.careerPath = { from: c.headline, to };
  save();
  redirect("/m/learn");
}

/** Does one lesson. Finishing the last lesson completes the course and deposits it on the record. */
export async function studyLesson(courseId: string) {
  const c = await requireCandidate();
  const co = course(courseId);
  if (!co) redirect("/m/learn");
  let p = c.courses.find((x) => x.courseId === courseId);
  if (!p) {
    p = { courseId, progress: 0 };
    c.courses.push(p);
  }
  if (p.completedAt) redirect("/m/learn");
  p.progress = Math.min(100, Math.round(p.progress + 100 / co.lessons));
  if (p.progress >= 99) {
    p.progress = 100;
    p.score = 75 + randomInt(21);
    p.completedAt = new Date().toISOString();
    save();
    await deposit(c, "course-completed", `${co.title} · ${p.score}%`, { course: co.title, assessment: p.score });
    redirect(`/m/learn?done=${courseId}`);
  }
  save();
  redirect("/m/learn");
}

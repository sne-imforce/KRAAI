import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { candidate } from "./store.ts";

// Demo sessions. The CRM has a public demo login for the hackathon judges;
// in production it is staff-only, behind the agency's own sign-in.

export async function crmSignedIn(): Promise<boolean> {
  return (await cookies()).get("kraai_crm")?.value === "1";
}

export async function requireCrm(): Promise<void> {
  if (!(await crmSignedIn())) redirect("/crm/login");
}

export async function currentCandidate() {
  const id = (await cookies()).get("kraai_cand")?.value;
  if (!id) return undefined;
  const c = candidate(id);
  return c && c.status === "approved" ? c : undefined;
}

export async function requireCandidate() {
  const c = await currentCandidate();
  if (!c) redirect("/m/login");
  return c;
}

import Link from "next/link";
import { db } from "@/lib/store";
import { requireCandidate } from "@/lib/session";
import { fit } from "@/lib/score";

export default async function Jobs() {
  const c = await requireCandidate();
  const applied = new Set(db().applications.filter((a) => a.candidateId === c.id).map((a) => a.roleId));
  return (
    <>
      <h1 className="m-title">Jobs</h1>
      <p className="muted" style={{ marginTop: -6 }}>Apply with your verified KRAAI record. No CV upload needed.</p>
      {db().roles.filter((r) => r.status === "open").map((r) => {
        const f = fit(c, r);
        return (
          <Link key={r.id} href={`/m/jobs/${r.id}`} className="m-card row gap12">
            <span className="m-logo" style={{ background: r.color }}>{r.company[0]}</span>
            <div className="col" style={{ flex: 1, minWidth: 0 }}>
              <b style={{ color: "var(--bone)", fontSize: 16 }}>{r.title}</b>
              <span className="muted" style={{ fontSize: 13.5 }}>{r.company} · {r.location} · {r.salary}</span>
            </div>
            {applied.has(r.id) ? <span className="pill p-n">Applied</span> : <span className={`pill ${f.label === "Great fit" ? "p-ok" : f.label === "Good fit" ? "p-t" : "p-n"}`}>{f.label}</span>}
          </Link>
        );
      })}
    </>
  );
}

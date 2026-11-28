import Link from "next/link";
import { notFound } from "next/navigation";
import { db, role } from "@/lib/store";
import { requireCandidate } from "@/lib/session";
import { fit, kraaiScore } from "@/lib/score";
import { applyToRole } from "@/app/actions";
import { Icon } from "@/components/icons";

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const c = await requireCandidate();
  const { id } = await params;
  const r = role(id);
  if (!r) notFound();
  const f = fit(c, r);
  const already = db().applications.some((a) => a.roleId === r.id && a.candidateId === c.id);
  const refs = c.references.filter((x) => x.status === "verified").length;
  const course = db().courses.find((co) => f.gaps.some((g) => co.title.toLowerCase().includes(g.toLowerCase())));
  return (
    <>
      <Link href="/m/jobs" className="muted row gap4"><Icon name="back" size={20} /> Jobs</Link>
      <span className="m-logo" style={{ background: r.color, width: 64, height: 64, borderRadius: 16, fontSize: 24 }}>{r.company[0]}</span>
      <div>
        <h1 className="m-title">{r.title}</h1>
        <div className="muted" style={{ fontSize: 15, marginTop: 4 }}>{r.company} · {r.location} · {r.mode}</div>
      </div>
      <div className="row gap8" style={{ flexWrap: "wrap" }}>
        <span className="pill p-n" style={{ fontSize: 13 }}>{r.salary}</span>
        <span className="pill p-n" style={{ fontSize: 13 }}>{r.type}</span>
        <span className="pill p-n" style={{ fontSize: 13 }}>{r.minYears}+ yrs</span>
      </div>
      <div className="m-card col gap8" style={{ background: "#F1FAF5", borderColor: "#CBEBDB" }}>
        <div className="row between"><b style={{ color: "var(--bone)" }}>Why you fit</b><span className={`pill ${f.label === "Great fit" ? "p-ok" : "p-t"}`}>{f.label}</span></div>
        {f.reasons.map((x) => <span key={x} style={{ fontSize: 14 }}>✓ {x}</span>)}
        {f.gaps.map((g) => <span key={g} style={{ fontSize: 14, color: "var(--amber)" }}>○ {g} would help{course ? ` (try ${course.title})` : ""}</span>)}
      </div>
      <div className="m-card col gap4">
        <span className="dim" style={{ fontSize: 11, letterSpacing: ".1em", fontWeight: 600 }}>YOUR APPLICATION SENDS</span>
        <span style={{ color: "var(--bone)" }}>Verified CV · score {kraaiScore(c)} · {refs} reference{refs === 1 ? "" : "s"}</span>
        <span className="dim" style={{ fontSize: 13 }}>No need to upload a CV. It&apos;s already verified.</span>
      </div>
      <div style={{ marginTop: "auto" }}>
        {already ? (
          <Link href="/m/applied" className="m-btn m-btn-dark" style={{ display: "grid", placeItems: "center" }}>Applied · track it</Link>
        ) : (
          <form action={applyToRole.bind(null, r.id)}><button className="m-btn">Apply with my KRAAI record</button></form>
        )}
      </div>
    </>
  );
}

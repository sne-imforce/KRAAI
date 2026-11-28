import { notFound } from "next/navigation";
import Link from "next/link";
import { db, role, candidate } from "@/lib/store";
import { kraaiScore, fit } from "@/lib/score";
import type { Stage } from "@/lib/types";
import { STAGE_LABEL } from "@/lib/types";
import { Top } from "@/components/Top";
import { Avatar } from "@/components/Avatar";
import { Crow } from "@/components/icons";
import { initials, sajTime, shortDate } from "@/lib/format";
import { moveApplication, addToRole } from "@/app/actions";

const COLS: Stage[] = ["applied", "shortlisted", "interview", "offer", "placed"];
const NEXT: Partial<Record<Stage, Stage>> = { applied: "shortlisted", checked: "shortlisted", shortlisted: "interview", interview: "offer", offer: "placed" };

export default async function RoleBoard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = role(id);
  if (!r) notFound();
  const apps = db().applications.filter((a) => a.roleId === r.id);
  const inPipe = new Set(apps.map((a) => a.candidateId));
  const pool = db()
    .candidates.filter((c) => c.status === "approved" && !inPipe.has(c.id))
    .map((c) => ({ c, score: kraaiScore(c), f: fit(c, r) }))
    .filter((x) => x.f.label !== "Stretch")
    .sort((a, b) => b.score - a.score);
  const col = (s: Stage) => apps.filter((a) => (s === "applied" ? a.stage === "applied" || a.stage === "checked" : a.stage === s));

  return (
    <>
      <Top crumbs={[{ label: "Roles", href: "/crm/roles" }, { label: `${r.title} · ${r.company}` }]} />
      <div className="content col" style={{ gap: 16 }}>
        <div className="row between">
          <div className="col gap4">
            <div className="row gap12">
              <h1 style={{ fontSize: 30 }}>{r.title}</h1>
              <span className="pill p-t"><span className="dot" />Open</span>
              <span className="pill p-n">{r.hiringTeam === "in-house" ? "In-house" : "Client"} · {r.company}</span>
            </div>
            <span className="muted">{r.location} · {r.mode} · {r.salary} · Hiring manager: {r.hiringManager || "—"}</span>
          </div>
          <form action={addToRole.bind(null, r.id)} className="row gap8">
            <select className="input" name="candidateId" style={{ width: 260, background: "#fff" }}>
              {pool.length === 0 && <option value="">No other matches in the pool</option>}
              {pool.map(({ c, score, f }) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} · {score} · {f.label}</option>)}
            </select>
            <button className="btn btn-sheen" disabled={pool.length === 0}>+ Add from verified pool</button>
          </form>
        </div>
        <div className="row gap8" style={{ fontSize: 13 }}>
          <span className="pill p-ok">✓ Verified only</span>
          {r.skills.map((s) => <span key={s} className="pill p-n">{s}</span>)}
          <span className="pill p-n">{r.minYears}+ yrs</span>
          <span className="muted">· {apps.length} in pipeline</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 12, alignItems: "start" }}>
          {COLS.map((s) => (
            <div key={s} className="col" style={{ gap: 10, background: s === "interview" ? "#F2FAFB" : "#EFEDE8", border: `1px solid ${s === "interview" ? "#BFE3EA" : "var(--line)"}`, borderRadius: 14, padding: 12, minHeight: 420 }}>
              <div className="row between" style={{ padding: "2px 4px" }}><b style={{ color: "var(--bone)" }}>{s === "applied" ? "Matched & applied" : STAGE_LABEL[s]}</b><span className="pill p-n">{col(s).length}</span></div>
              {col(s).map((a) => {
                const c = candidate(a.candidateId)!;
                const latest = c.jobs[0];
                const next = NEXT[a.stage];
                return (
                  <div key={a.id} className="card" style={{ padding: 12 }}>
                    <Link href={`/crm/candidates/${c.id}`} className="row gap8">
                      <Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={30} />
                      <div className="col" style={{ minWidth: 0 }}>
                        <span style={{ color: "var(--bone)", fontWeight: 600 }} className="trunc">{c.firstName} {c.lastName}</span>
                        <span className="dim trunc" style={{ fontSize: 12 }}>{latest ? `${latest.title} · ${latest.employer}` : c.headline}</span>
                      </div>
                    </Link>
                    <div className="row gap4" style={{ marginTop: 8, flexWrap: "wrap" }}>{c.skills.slice(0, 3).map((x) => <span key={x} className="pill p-n" style={{ fontSize: 10.5 }}>{x}</span>)}</div>
                    {a.interviewAt && a.stage === "interview" && <div style={{ color: "var(--t)", fontSize: 12.5, marginTop: 8 }}>◷ Interview {shortDate(a.interviewAt)} · {sajTime(a.interviewAt)}</div>}
                    <div className="row between" style={{ marginTop: 8, fontSize: 12 }}>
                      <span style={{ color: "var(--g)" }}>✓ Verified</span>
                      <span className="mono dim">Score {kraaiScore(c)}</span>
                    </div>
                    {a.source === "app" && <div className="dim" style={{ fontSize: 11.5, marginTop: 4 }}>Applied from the app</div>}
                    {a.stage !== "placed" && (
                      <div className="row gap4" style={{ marginTop: 10 }}>
                        {next && <form action={moveApplication.bind(null, a.id, next)} style={{ flex: 1 }}><button className="btn btn-sm" style={{ width: "100%" }}>{next === "placed" ? "Place ✓" : `→ ${STAGE_LABEL[next]}`}</button></form>}
                        <form action={moveApplication.bind(null, a.id, "declined")}><button className="btn btn-sm" title="Not successful">✕</button></form>
                      </div>
                    )}
                    {a.stage === "placed" && <div className="pill p-ok" style={{ marginTop: 10 }}>Placement stamped on record</div>}
                  </div>
                );
              })}
              {s === "placed" && col(s).length === 0 && (
                <div className="col" style={{ alignItems: "center", gap: 10, textAlign: "center", border: "1px dashed var(--line2)", borderRadius: 12, padding: "40px 12px", color: "var(--muted)" }}>
                  <Crow size={40} />
                  <span style={{ fontSize: 13, lineHeight: 1.5 }}>Placing a candidate stamps the placement on their record, on Solana.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

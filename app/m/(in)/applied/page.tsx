import { db, role } from "@/lib/store";
import { requireCandidate } from "@/lib/session";
import { STAGES, STAGE_LABEL } from "@/lib/types";
import { shortDate, sajTime } from "@/lib/format";

export default async function Applied({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const c = await requireCandidate();
  const { ok } = await searchParams;
  const apps = db().applications.filter((a) => a.candidateId === c.id).sort((a, b) => (b.history.at(-1)?.at ?? "").localeCompare(a.history.at(-1)?.at ?? ""));
  const active = apps.filter((a) => a.stage !== "declined" && a.stage !== "placed");
  return (
    <>
      <h1 className="m-title">My applications</h1>
      <div className="row gap8"><span className="pill p-v">Active {active.length}</span><span className="pill p-n">Closed {apps.length - active.length}</span></div>
      {ok === "applied" && <div className="ok">Application sent with your verified record.</div>}
      {apps.length === 0 && <div className="m-card muted">No applications yet. Find a job that fits you in Jobs.</div>}
      {apps.map((a, i) => {
        const r = role(a.roleId)!;
        const idx = STAGES.indexOf(a.stage);
        const open = i === 0 || a.stage === "interview";
        return (
          <div key={a.id} className="m-card" style={open ? { borderColor: "#BFE3EA", boxShadow: "0 0 0 3px rgba(47,185,207,.08)" } : undefined}>
            <div className="row gap12">
              <span className="m-logo" style={{ background: r.color }}>{r.company[0]}</span>
              <div className="col" style={{ flex: 1 }}><b style={{ color: "var(--bone)", fontSize: 16 }}>{r.title}</b><span className="muted" style={{ fontSize: 13.5 }}>{r.company} · {shortDate(a.history[0].at)}</span></div>
              <span className={`pill ${a.stage === "declined" ? "p-bad" : a.stage === "placed" ? "p-ok" : a.stage === "interview" ? "p-t" : "p-n"}`}>{STAGE_LABEL[a.stage]}</span>
            </div>
            {open && a.stage !== "declined" ? (
              <div className="timeline" style={{ marginTop: 14 }}>
                {STAGES.map((s, si) => {
                  const h = a.history.find((x) => x.stage === s);
                  const done = si < idx || (si === idx && s !== "interview");
                  const now = si === idx;
                  return (
                    <div key={s} className="tl">
                      <span className="d" style={{ background: done ? "var(--g)" : now ? "linear-gradient(135deg,#6A5AF0,#2FB9CF)" : "#ECEAE5" }} />
                      {si < STAGES.length - 1 && <span className="l" />}
                      <div className="col">
                        <span style={{ color: si <= idx ? "var(--bone)" : "var(--dim)", fontWeight: now ? 600 : 400 }}>
                          {s === "interview" && a.interviewAt ? `Interview · ${shortDate(a.interviewAt)} ${sajTime(a.interviewAt)}` : STAGE_LABEL[s]}
                          {h && s !== "interview" ? ` · ${shortDate(h.at)}` : ""}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              a.stage !== "declined" && <div className="progress" style={{ marginTop: 12 }}><i style={{ width: `${((idx + 1) / STAGES.length) * 100}%` }} /></div>
            )}
          </div>
        );
      })}
    </>
  );
}

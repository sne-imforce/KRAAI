import Link from "next/link";
import { db } from "@/lib/store";
import { kraaiScore } from "@/lib/score";
import { STAGES, STAGE_LABEL } from "@/lib/types";
import { Top } from "@/components/Top";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/icons";
import { initials, timeAgo } from "@/lib/format";

export default function Dashboard() {
  const d = db();
  const approved = d.candidates.filter((c) => c.status === "approved");
  const pending = d.candidates.filter((c) => c.status === "pending");
  const avg = approved.length ? Math.round(approved.reduce((a, c) => a + kraaiScore(c), 0) / approved.length) : 0;
  const open = d.roles.filter((r) => r.status === "open");
  const inHouse = open.filter((r) => r.hiringTeam === "in-house").length;
  const byStage = STAGES.map((s) => ({ s, n: d.applications.filter((a) => a.stage === s).length }));
  const max = Math.max(1, ...byStage.map((x) => x.n));
  const interviews = d.applications.filter((a) => a.stage === "interview").length;
  const placed = d.applications.filter((a) => a.stage === "placed").length;
  const onChain = d.candidates.reduce((a, c) => a + c.records.filter((r) => r.status === "confirmed").length, 0);
  const today = new Date().toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Johannesburg" });
  const colors = ["#7B6CFF", "#5B8DEF", "#2FB9CF", "#2FCFB0", "#3FE0A2", "#3FE0A2"];

  return (
    <>
      <Top crumbs={[{ label: "Branch" }, { label: "Dashboard" }]} />
      <div className="content col" style={{ gap: 18 }}>
        <div className="row between">
          <div className="col gap4">
            <span className="muted">{today}</span>
            <h1 style={{ fontSize: 30 }}>Good day, {d.recruiter.name.split(" ")[0]}</h1>
          </div>
          <div className="row gap12">
            <Link className="btn" href="/crm/roles/new">+ New role</Link>
            <Link className="btn btn-sheen" href="/crm/register">+ Register candidate</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
          <div className="card sec" style={{ background: "linear-gradient(145deg,#F3F0FF,#FFFFFF)", borderColor: "#DAD5FB" }}>
            <div className="row between"><span className="muted">Verified candidates</span><span className="pill p-v">On-chain</span></div>
            <div className="disp" style={{ fontSize: 34, fontWeight: 600, color: "var(--bone)", margin: "8px 0 4px" }}>{approved.length}</div>
            <div className="muted" style={{ fontSize: 12.5 }}><span style={{ color: "var(--g)" }}>{onChain} records</span> on Solana · avg score {avg}</div>
          </div>
          <div className="card sec">
            <span className="muted">Open roles</span>
            <div className="disp" style={{ fontSize: 34, fontWeight: 600, color: "var(--bone)", margin: "8px 0 4px" }}>{open.length}</div>
            <div className="muted" style={{ fontSize: 12.5 }}>{open.length - inHouse} client roles · {inHouse} in-house</div>
          </div>
          <div className="card sec">
            <span className="muted">In interview</span>
            <div className="disp" style={{ fontSize: 34, fontWeight: 600, color: "var(--bone)", margin: "8px 0 4px" }}>{interviews}</div>
            <div className="muted" style={{ fontSize: 12.5 }}>across all roles</div>
          </div>
          <div className="card sec">
            <span className="muted">Placements</span>
            <div className="disp" style={{ fontSize: 34, fontWeight: 600, color: "var(--bone)", margin: "8px 0 4px" }}>{placed}</div>
            <div className="muted" style={{ fontSize: 12.5 }}>each one stamped on the candidate&apos;s record</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 400px", gap: 14 }}>
          <div className="col" style={{ gap: 14 }}>
            <div className="card sec">
              <h2>Branch pipeline</h2>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 3 }}>All open roles, candidates by stage</div>
              <div className="col" style={{ gap: 12, marginTop: 16 }}>
                {byStage.map((x, i) => (
                  <div key={x.s} className="row gap12">
                    <span style={{ width: 170 }} className="muted">{STAGE_LABEL[x.s]}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ width: `${Math.max(6, (x.n / max) * 100)}%`, background: colors[i], height: 30, borderRadius: 6, color: "#06070A", fontWeight: 600, display: "flex", alignItems: "center", paddingLeft: 10, fontSize: 13 }}>{x.n}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <div className="row between sec"><h2>Hot roles</h2><Link className="link" href="/crm/roles" style={{ fontSize: 13 }}>All roles →</Link></div>
              <table>
                <thead><tr><th>Role</th><th>Hiring team</th><th>Pipeline</th><th>Min. yrs</th></tr></thead>
                <tbody>
                  {open.slice(0, 5).map((r) => {
                    const apps = d.applications.filter((a) => a.roleId === r.id);
                    return (
                      <tr key={r.id}>
                        <td><Link href={`/crm/roles/${r.id}`} style={{ color: "var(--bone)", fontWeight: 500 }}>{r.title}</Link></td>
                        <td>{r.company} {r.hiringTeam === "in-house" && <span className="pill p-n">in-house</span>}</td>
                        <td className="mono-sm">{apps.length} in pipeline</td>
                        <td>{r.minYears}+</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col" style={{ gap: 14 }}>
            <div className="card">
              <div className="row between sec">
                <div className="row gap8"><h2>Approvals queue</h2><span className="pill p-wait">{pending.length} waiting</span></div>
                <Link className="link" href="/crm/approvals" style={{ fontSize: 13 }}>Open →</Link>
              </div>
              <div className="dim" style={{ fontSize: 10.5, textAlign: "right", padding: "0 18px 6px", letterSpacing: ".08em" }}>ID · POR · TEL · MAIL</div>
              {pending.length === 0 && <div className="muted sec">Nobody waiting. 🎉</div>}
              {pending.map((c) => (
                <Link key={c.id} href={`/crm/candidates/${c.id}`} className="row gap12" style={{ padding: "12px 18px", borderTop: "1px solid var(--line)" }}>
                  <Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={36} />
                  <div className="col" style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ color: "var(--bone)", fontWeight: 600 }}>{c.firstName} {c.lastName}</span>
                    <span className="muted trunc" style={{ fontSize: 12 }}>{c.source} · {timeAgo(c.createdAt)} · {c.headline}</span>
                  </div>
                  <div className="row gap4">
                    {(["identity", "residence", "phone", "email"] as const).map((k) => (
                      <span key={k} className={`check ${c.checks[k] ? "on" : "off"}`}>{c.checks[k] ? "✓" : "–"}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
            <div className="card">
              <div className="row between sec"><h2>Record activity</h2><span className="pill p-n mono">solana</span></div>
              {d.activity.slice(0, 6).map((a) => (
                <div key={a.id} className="row gap12" style={{ padding: "12px 18px", borderTop: "1px solid var(--line)", alignItems: "flex-start" }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: "#F0EEFF", color: "#5B4CE0", display: "grid", placeItems: "center", flex: "none" }}><Icon name={a.icon} size={16} /></span>
                  <div className="col gap4">
                    <span style={{ color: "var(--bone)" }}>{a.text}</span>
                    <span className="mono-sm dim">{a.sub} · {timeAgo(a.at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

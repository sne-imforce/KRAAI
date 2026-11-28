import Link from "next/link";
import { db } from "@/lib/store";
import { Top } from "@/components/Top";

export default function Roles() {
  const d = db();
  return (
    <>
      <Top crumbs={[{ label: "Roles & pipelines" }]} />
      <div className="content col" style={{ gap: 16 }}>
        <div className="row between">
          <div>
            <h1>Roles & pipelines</h1>
            <p className="muted" style={{ marginTop: 4 }}>Client roles and roles for in-house hiring teams, all filled from the verified pool.</p>
          </div>
          <Link className="btn btn-sheen" href="/crm/roles/new">+ New role</Link>
        </div>
        <div className="card">
          <table>
            <thead><tr><th>Role</th><th>Hiring team</th><th>Where</th><th>Salary</th><th>Skills</th><th>Pipeline</th></tr></thead>
            <tbody>
              {d.roles.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/crm/roles/${r.id}`} style={{ color: "var(--bone)", fontWeight: 600 }}>{r.title}</Link></td>
                  <td>{r.company} {r.hiringTeam === "in-house" && <span className="pill p-n">in-house</span>}</td>
                  <td className="muted">{r.location} · {r.mode}</td>
                  <td className="muted">{r.salary}</td>
                  <td><div className="row gap4">{r.skills.map((s) => <span key={s} className="pill p-n">{s}</span>)}</div></td>
                  <td>{d.applications.filter((a) => a.roleId === r.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

import Link from "next/link";
import { db } from "@/lib/store";
import { Top } from "@/components/Top";
import { Avatar } from "@/components/Avatar";
import { initials, timeAgo } from "@/lib/format";

export default function Approvals() {
  const d = db();
  const pending = d.candidates.filter((c) => c.status === "pending");
  const declined = d.candidates.filter((c) => c.status === "declined");
  return (
    <>
      <Top crumbs={[{ label: "Branch" }, { label: "Approvals queue" }]} />
      <div className="content col" style={{ gap: 16 }}>
        <div>
          <h1>Approvals queue</h1>
          <p className="muted" style={{ marginTop: 4 }}>New accounts wait here until a consultant has checked ID, proof of residence, phone and email.</p>
        </div>
        <div className="card">
          <table>
            <thead><tr><th>Candidate</th><th>Came in</th><th>ID</th><th>Residence</th><th>Phone</th><th>Email</th><th></th></tr></thead>
            <tbody>
              {pending.length === 0 && <tr><td colSpan={7} className="muted">Nobody waiting.</td></tr>}
              {pending.map((c) => (
                <tr key={c.id}>
                  <td><div className="row gap8"><Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={28} /><span style={{ color: "var(--bone)", fontWeight: 500 }}>{c.firstName} {c.lastName}</span><span className="muted">· {c.headline}</span></div></td>
                  <td className="muted">{c.source} · {timeAgo(c.createdAt)}</td>
                  {(["identity", "residence", "phone", "email"] as const).map((k) => (
                    <td key={k}><span className={`pill ${c.checks[k] ? "p-ok" : "p-wait"}`}>{c.checks[k] ? "✓ Done" : "Open"}</span></td>
                  ))}
                  <td><Link className="btn btn-sm" href={`/crm/candidates/${c.id}`}>Review →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {declined.length > 0 && (
          <div className="card sec">
            <h2>Declined</h2>
            {declined.map((c) => <div key={c.id} className="muted" style={{ marginTop: 8 }}>{c.firstName} {c.lastName} · {c.declineReason}</div>)}
          </div>
        )}
      </div>
    </>
  );
}

import Link from "next/link";
import { requireCandidate } from "@/lib/session";
import { addReference, removeReference, candidateLogout } from "@/app/actions";
import { explorerTx } from "@/lib/solana";
import { prettyPhone, shortDate } from "@/lib/format";

export default async function Me({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const c = await requireCandidate();
  const { ok, err } = await searchParams;
  return (
    <>
      <h1 className="m-title">My references</h1>
      <p className="muted" style={{ marginTop: -6, lineHeight: 1.5 }}>Recruiters call these people to confirm your work history. Verified ones raise your score.</p>
      {ok === "ref" && <div className="ok">Reference saved. Your recruiter will call them.</div>}
      {err === "ref" && <div className="err">Please add a name and a phone or email.</div>}
      <div className="col">
        {c.references.map((r) => (
          <div key={r.id} className="row gap12" style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
            <span className="avatar" style={{ background: "#9FD3FF", width: 40, height: 40 }}>{r.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>
            <div className="col" style={{ flex: 1 }}><b style={{ color: "var(--bone)" }}>{r.name}</b><span className="muted" style={{ fontSize: 13 }}>{r.role} · {r.company}</span></div>
            {r.status === "verified" ? <span className="pill p-ok">✓ Verified</span> : (
              <div className="row gap6">
                <span className="pill p-wait">{r.status === "checking" ? "Checking" : "New"}</span>
                <form action={removeReference.bind(null, r.id)}><button className="btn btn-sm" title="Remove">✕</button></form>
              </div>
            )}
          </div>
        ))}
      </div>
      <form action={addReference} className="m-card col gap8" style={{ borderStyle: "dashed" }}>
        <b style={{ color: "var(--bone)" }}>Add a reference</b>
        <input className="m-input" name="name" placeholder="Full name" required />
        <div className="row gap8">
          <input className="m-input" name="company" placeholder="Company" />
          <input className="m-input" name="role" placeholder="Relationship" />
        </div>
        <input className="m-input" name="contact" placeholder="Phone or email" required />
        <button className="m-btn m-btn-dark">Save reference</button>
      </form>

      <b style={{ color: "var(--bone)", fontSize: 17, marginTop: 8 }}>My verified record</b>
      <div className="m-card col gap4">
        <span className="muted" style={{ fontSize: 13 }}>KRAAI ID <span className="mono" style={{ color: "var(--bone)" }}>{c.kraaiId}</span> · {prettyPhone(c.phone)}</span>
        {c.records.slice(0, 6).map((r) => (
          <div key={r.id} className="row between gap8" style={{ padding: "8px 0", borderTop: "1px solid var(--line)", fontSize: 13.5 }}>
            <span>{r.label}<span className="dim"> · {shortDate(r.at)}</span></span>
            {r.signature ? <a className="pill p-ok" href={explorerTx(r.signature)} target="_blank" rel="noreferrer">On Solana ↗</a> : <span className="pill p-wait">Queued</span>}
          </div>
        ))}
        <Link className="link" href={`/verify/${c.kraaiId}`} style={{ marginTop: 6, fontSize: 14 }}>Share a link employers can check →</Link>
      </div>
      <form action={candidateLogout}><button className="btn" style={{ width: "100%" }}>Sign out</button></form>
    </>
  );
}

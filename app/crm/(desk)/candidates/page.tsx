import Link from "next/link";
import { db } from "@/lib/store";
import { kraaiScore, scoreBand } from "@/lib/score";
import { Top } from "@/components/Top";
import { Avatar } from "@/components/Avatar";
import { initials } from "@/lib/format";

export default async function Candidates({ searchParams }: { searchParams: Promise<{ q?: string; skill?: string }> }) {
  const { q = "", skill = "" } = await searchParams;
  const needle = q.toLowerCase().trim();
  const list = db()
    .candidates.filter((c) => c.status === "approved")
    .filter((c) => !needle || `${c.firstName} ${c.lastName} ${c.kraaiId} ${c.headline} ${c.skills.join(" ")}`.toLowerCase().includes(needle))
    .filter((c) => !skill || c.skills.some((s) => s.toLowerCase() === skill.toLowerCase()))
    .map((c) => ({ c, score: kraaiScore(c) }))
    .sort((a, b) => b.score - a.score);
  return (
    <>
      <Top crumbs={[{ label: "Candidates" }]} />
      <div className="content col" style={{ gap: 16 }}>
        <div className="row between">
          <div>
            <h1>Verified candidates</h1>
            <p className="muted" style={{ marginTop: 4 }}>Find candidates by name, KRAAI ID or skill. Sorted by KRAAI score.</p>
          </div>
          <form className="row gap8">
            <input className="input" name="q" defaultValue={q} placeholder="Search, e.g. SQL or Thandiwe" style={{ width: 280, background: "#fff" }} />
            <button className="btn">Search</button>
          </form>
        </div>
        <div className="card">
          <table>
            <thead><tr><th>Candidate</th><th>KRAAI ID</th><th>Skills</th><th>Verified jobs</th><th>Records on Solana</th><th>Score</th></tr></thead>
            <tbody>
              {list.map(({ c, score }) => {
                const band = scoreBand(score);
                return (
                  <tr key={c.id}>
                    <td><Link href={`/crm/candidates/${c.id}`} className="row gap8"><Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={28} /><span className="col"><span style={{ color: "var(--bone)", fontWeight: 500 }}>{c.firstName} {c.lastName}</span><span className="dim" style={{ fontSize: 12 }}>{c.headline}</span></span></Link></td>
                    <td className="mono-sm">{c.kraaiId}</td>
                    <td><div className="row gap4">{c.skills.slice(0, 3).map((s) => <span key={s} className="pill p-n">{s}</span>)}</div></td>
                    <td>{c.jobs.filter((j) => j.check === "verified").length} of {c.jobs.length}</td>
                    <td>{c.records.filter((r) => r.status === "confirmed").length} / {c.records.length}</td>
                    <td><span className="row gap8"><b style={{ color: "var(--bone)", fontSize: 15 }}>{score}</b><span className={`pill p-${band.tone}`}>{band.label}</span></span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

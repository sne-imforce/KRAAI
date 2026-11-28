import Link from "next/link";
import { db } from "@/lib/store";
import { explorerAddress, explorerTx, kraaiSigner, rpcLabel, CLUSTER } from "@/lib/solana";
import { Top } from "@/components/Top";
import { shortDate, sajTime } from "@/lib/format";

export default function Records() {
  const d = db();
  const rows = d.candidates
    .flatMap((c) => c.records.map((r) => ({ c, r })))
    .sort((a, b) => b.r.at.localeCompare(a.r.at));
  const signer = kraaiSigner().publicKey.toBase58();
  return (
    <>
      <Top crumbs={[{ label: "On-chain records" }]} />
      <div className="content col" style={{ gap: 16 }}>
        <div>
          <h1>On-chain records</h1>
          <p className="muted" style={{ marginTop: 4, maxWidth: 760, lineHeight: 1.5 }}>
            Every verified item is written to Solana {CLUSTER} as a memo that holds only the record&apos;s sha256 fingerprint and the KRAAI ID. No names, ID numbers, phone numbers or addresses go on-chain (POPIA).
          </p>
        </div>
        <div className="card sec row gap24">
          <div className="col gap4"><span className="dim" style={{ fontSize: 11 }}>KRAAI SIGNER</span><a className="mono-sm link" href={explorerAddress(signer)} target="_blank" rel="noreferrer">{signer}</a></div>
          <div className="col gap4"><span className="dim" style={{ fontSize: 11 }}>RPC</span><span>{rpcLabel()}</span></div>
          <div className="col gap4"><span className="dim" style={{ fontSize: 11 }}>STAMPED</span><span>{rows.filter((x) => x.r.status === "confirmed").length} of {rows.length}</span></div>
        </div>
        <div className="card">
          <table>
            <thead><tr><th>When</th><th>Candidate</th><th>Record</th><th>Fingerprint</th><th>Solana</th></tr></thead>
            <tbody>
              {rows.map(({ c, r }) => (
                <tr key={r.id}>
                  <td className="muted">{shortDate(r.at)} · {sajTime(r.at)}</td>
                  <td><Link href={`/crm/candidates/${c.id}`} style={{ color: "var(--bone)" }}>{c.firstName} {c.lastName}</Link> <span className="mono-sm dim">{c.kraaiId}</span></td>
                  <td style={{ whiteSpace: "normal" }}>{r.label}</td>
                  <td className="mono-sm dim">{r.hash ? `${r.hash.slice(0, 10)}…` : "—"}</td>
                  <td>{r.signature ? <a className="pill p-ok" href={explorerTx(r.signature)} target="_blank" rel="noreferrer">✓ View tx ↗</a> : <span className="pill p-wait" title={r.error}>Queued</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

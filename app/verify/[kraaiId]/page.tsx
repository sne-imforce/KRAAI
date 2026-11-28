import Link from "next/link";
import { notFound } from "next/navigation";
import { candidateByKraaiId } from "@/lib/store";
import { readStamp, explorerTx, explorerAddress, kraaiSigner } from "@/lib/solana";
import { sha256 } from "@/lib/hash";
import { kraaiScore, scoreBand } from "@/lib/score";
import { Crow } from "@/components/icons";
import { shortDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function VerifyRecord({ params }: { params: Promise<{ kraaiId: string }> }) {
  const { kraaiId } = await params;
  const c = candidateByKraaiId(decodeURIComponent(kraaiId));
  if (!c || c.status !== "approved") notFound();
  const signer = kraaiSigner().publicKey.toBase58();
  // For every record: recompute the hash from the stored data and compare it with what is on Solana.
  const checks = await Promise.all(
    c.records.map(async (r) => {
      const recomputed = r.hash ? sha256(r.payload) : "";
      if (!r.signature) return { r, state: "queued" as const, recomputed };
      const onChain = await readStamp(r.signature);
      if (!onChain.ok) return { r, state: "unreachable" as const, recomputed, error: onChain.error };
      const match = onChain.hash === recomputed && onChain.kraaiId === c.kraaiId && onChain.signer === signer;
      return { r, state: match ? ("match" as const) : ("tampered" as const), recomputed };
    }),
  );
  const score = kraaiScore(c);
  const matched = checks.filter((x) => x.state === "match").length;
  return (
    <div className="m-wrap">
      <div style={{ width: "100%", maxWidth: 860, padding: "32px 20px" }} className="col gap16">
        <Link href="/" className="row gap8"><Crow size={34} /><b className="disp" style={{ fontSize: 20, letterSpacing: ".16em", color: "var(--bone)" }}>KRAAI</b><span className="muted" style={{ marginLeft: 6 }}>Record checker</span></Link>
        <div className="card sec row between" style={{ padding: 22 }}>
          <div className="col gap4">
            <span className="dim" style={{ fontSize: 11, letterSpacing: ".12em" }}>KRAAI ID</span>
            <span className="mono" style={{ fontSize: 20, color: "var(--bone)" }}>{c.kraaiId}</span>
            <span style={{ fontSize: 18, color: "var(--bone)", fontWeight: 600, marginTop: 6 }}>{c.firstName} {c.lastName[0]}. · {c.headline}</span>
          </div>
          <div className="col" style={{ alignItems: "flex-end", gap: 6 }}>
            <span className="disp" style={{ fontSize: 40, fontWeight: 700, color: "var(--bone)", lineHeight: 1 }}>{score}</span>
            <span className={`pill p-${scoreBand(score).tone}`}>KRAAI score · {scoreBand(score).label}</span>
          </div>
        </div>
        <div className={matched === checks.length && checks.length ? "ok" : "note"}>
          {matched} of {checks.length} records match their fingerprint on Solana{matched < checks.length ? ". Records still queued have not been written to Solana yet." : ", so none of them has been changed since it was verified."}
        </div>
        <div className="card">
          <table>
            <thead><tr><th>Verified record</th><th>Date</th><th>Fingerprint (sha256)</th><th>Solana check</th></tr></thead>
            <tbody>
              {checks.map(({ r, state }) => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: "normal" }}>{r.label}<div className="dim" style={{ fontSize: 12 }}>by {r.signedBy}</div></td>
                  <td className="muted">{shortDate(r.at)}</td>
                  <td className="mono-sm dim">{r.hash ? `${r.hash.slice(0, 12)}…` : "—"}</td>
                  <td>
                    {state === "match" && <a className="pill p-ok" href={explorerTx(r.signature!)} target="_blank" rel="noreferrer">✓ Matches on-chain ↗</a>}
                    {state === "tampered" && <span className="pill p-bad">✕ Does not match</span>}
                    {state === "queued" && <span className="pill p-wait">Not on Solana yet</span>}
                    {state === "unreachable" && <span className="pill p-n">Solana unreachable</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
          How this works: KRAAI recomputes each record&apos;s sha256 fingerprint from the data it holds and compares it with the memo written to Solana by the KRAAI signer{" "}
          <a className="link mono-sm" href={explorerAddress(signer)} target="_blank" rel="noreferrer">{signer.slice(0, 6)}…{signer.slice(-4)}</a>. Only the fingerprint and KRAAI ID are on-chain, never personal data.
        </p>
      </div>
    </div>
  );
}

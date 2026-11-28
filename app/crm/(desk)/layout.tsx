import Link from "next/link";
import { db } from "@/lib/store";
import { requireCrm } from "@/lib/session";
import { networkHealth, rpcLabel, CLUSTER } from "@/lib/solana";
import { CrmNav } from "@/components/CrmNav";
import { Crow, Icon } from "@/components/icons";
import { crmLogout } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  await requireCrm();
  const d = db();
  const health = await networkHealth();
  const counts = {
    candidates: d.candidates.filter((c) => c.status === "approved").length,
    pending: d.candidates.filter((c) => c.status === "pending").length,
    roles: d.roles.filter((r) => r.status === "open").length,
  };
  return (
    <>
      <div className="desktop-only">
        <div className="col" style={{ alignItems: "center", gap: 14, maxWidth: 380 }}>
          <Crow size={56} />
          <h1>KRAAI CRM is available on desktop only</h1>
          <p className="muted" style={{ lineHeight: 1.5 }}>
            The CRM is the branch system recruiters use to open and verify candidate records. Please open it on a laptop or desktop.
          </p>
          <Link className="btn" href="/m">Open the candidate app instead</Link>
        </div>
      </div>
      <div className="shell">
        <aside className="side">
          <div className="brand"><Crow size={32} /><b>KRAAI</b></div>
          <div className="row gap8" style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 10, marginBottom: 8, background: "var(--panel)" }}>
            <div className="avatar" style={{ background: "#EDEAE2", borderRadius: 8, width: 30, height: 30 }}>UT</div>
            <div className="col" style={{ lineHeight: 1.25 }}>
              <span style={{ color: "var(--bone)", fontWeight: 600, fontSize: 13 }}>{d.agency.name}</span>
              <span className="dim" style={{ fontSize: 11 }}>{d.agency.branch}</span>
            </div>
          </div>
          <CrmNav counts={counts} />
          <div style={{ marginTop: "auto", paddingTop: 16 }} className="col gap8">
            <div className="card" style={{ padding: 12, background: "linear-gradient(160deg,rgba(123,108,255,.14),rgba(47,185,207,.06))", borderColor: "#DAD5FB" }}>
              <div className="row gap6" style={{ fontSize: 11, color: "#5B4CE0", fontWeight: 600 }}>
                <span className="sol" style={{ width: 12, height: 12, borderRadius: 3 }} />
                Solana {CLUSTER === "devnet" ? "Devnet" : "Mainnet"}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6, lineHeight: 1.45 }}>
                RPC via {rpcLabel()} · {health.ok ? `${health.ms}ms · healthy` : "unreachable, records will queue"}
              </div>
            </div>
            <div className="row gap8" style={{ padding: "8px 6px" }}>
              <div className="avatar" style={{ background: "linear-gradient(135deg,#F2B33D,#FF8A5B)" }}>{d.recruiter.initials}</div>
              <div className="col" style={{ lineHeight: 1.25, flex: 1 }}>
                <span style={{ color: "var(--bone)", fontSize: 13, fontWeight: 600 }}>{d.recruiter.name}</span>
                <span className="dim" style={{ fontSize: 11 }}>Consultant · {d.recruiter.code}</span>
              </div>
              <form action={crmLogout}>
                <button className="btn btn-sm" title="Sign out" style={{ padding: "0 8px" }}><Icon name="logout" size={15} /></button>
              </form>
            </div>
          </div>
        </aside>
        <div className="main">{children}</div>
      </div>
    </>
  );
}

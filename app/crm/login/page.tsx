import Link from "next/link";
import { crmLogin } from "@/app/actions";
import { Crow } from "@/components/icons";

export default function CrmLogin() {
  return (
    <div className="m-wrap" style={{ alignItems: "center" }}>
      <div className="card" style={{ width: 440, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="row gap12"><Crow size={40} /><b className="disp" style={{ fontSize: 22, letterSpacing: ".16em", color: "var(--bone)" }}>KRAAI</b></div>
        <div>
          <h1>Branch sign-in</h1>
          <p className="muted" style={{ marginTop: 6, lineHeight: 1.5 }}>
            The CRM is the internal system recruiters use, like a bank&apos;s branch system. In production it is staff-only.
          </p>
        </div>
        <div className="note">Hackathon demo: sign in as consultant Nomsa Khumalo at Ubuntu Talent, Sandton branch.</div>
        <form action={crmLogin}>
          <button className="btn btn-sheen" style={{ width: "100%", height: 46 }}>Enter the demo branch</button>
        </form>
        <Link href="/" className="muted" style={{ fontSize: 13, textAlign: "center" }}>← Back to kraai</Link>
      </div>
    </div>
  );
}

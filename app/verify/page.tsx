import { redirect } from "next/navigation";
import Link from "next/link";
import { Crow } from "@/components/icons";

async function go(f: FormData) {
  "use server";
  const id = String(f.get("id") ?? "").trim().toUpperCase();
  if (id) redirect(`/verify/${encodeURIComponent(id)}`);
}

export default function VerifyHome() {
  return (
    <div className="m-wrap" style={{ alignItems: "center" }}>
      <div className="card" style={{ width: 520, padding: 32 }} >
        <Link href="/" className="row gap8"><Crow size={34} /><b className="disp" style={{ fontSize: 20, letterSpacing: ".16em", color: "var(--bone)" }}>KRAAI</b></Link>
        <h1 style={{ marginTop: 18 }}>Check a KRAAI record</h1>
        <p className="muted" style={{ marginTop: 6, lineHeight: 1.5 }}>Any employer or recruiter can confirm that a candidate&apos;s verified record is genuine and unchanged, straight from Solana.</p>
        <form action={go} className="row gap8" style={{ marginTop: 18 }}>
          <input className="input mono" name="id" placeholder="KR-9803-2217" required />
          <button className="btn btn-primary" style={{ height: 42 }}>Check</button>
        </form>
      </div>
    </div>
  );
}

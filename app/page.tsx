import Link from "next/link";
import { Crow } from "@/components/icons";

export default function Landing() {
  return (
    <div style={{ background: "radial-gradient(1200px 700px at 50% -20%,#ECE8FF 0%,transparent 60%),radial-gradient(900px 500px at 100% 40%,#E3F6EE 0%,transparent 60%),var(--bg)", minHeight: "100vh" }}>
      <div className="site">
        <nav className="site-nav">
          <Link href="/" className="row gap8"><Crow size={34} /><b className="disp" style={{ fontSize: 20, letterSpacing: ".16em", color: "var(--bone)" }}>KRAAI</b></Link>
          <div className="row gap24 muted" style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>
            <a href="#how">How it works</a><a href="#agencies">For recruiters</a><a href="#candidates">For candidates</a><Link href="/verify">Check a record</Link>
          </div>
          <Link href="/crm" className="btn">Branch login</Link>
          <Link href="/m" className="btn btn-primary">Candidate app</Link>
        </nav>

        <section className="hero col" style={{ alignItems: "center", textAlign: "center", padding: "70px 0 40px" }}>
          <span className="pill p-v" style={{ padding: "6px 14px", fontSize: 13 }}><span className="sol" style={{ width: 12, height: 12 }} /> Built on Solana · Verified CVs, scores and records</span>
          <h1 style={{ marginTop: 22, color: "var(--bone)" }}>Recruitment that works<br /><span className="sheen-text">like a bank.</span></h1>
          <p className="muted" style={{ fontSize: 19, lineHeight: 1.55, maxWidth: 660, marginTop: 22 }}>
            Banks verify you, keep your records and score your history. KRAAI does the same for careers: verified CVs, a KRAAI score from past jobs, and one app where candidates apply, track and grow.
          </p>
          <div className="row gap12" style={{ marginTop: 28 }}>
            <Link href="/crm" className="btn btn-sheen" style={{ height: 48, padding: "0 22px", fontSize: 15 }}>Try the branch CRM</Link>
            <Link href="/m" className="btn" style={{ height: 48, padding: "0 22px", fontSize: 15 }}>Open the candidate app</Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 56, width: "100%" }} className="cols3">
            {[
              ["742", "a KRAAI score, built from past jobs"],
              ["Every claim", "on a CV checked with the employer"],
              ["Any recruiter", "agencies and in-house teams"],
              ["0 bytes", "of personal data on-chain"],
            ].map(([a, b]) => (
              <div key={a} className="card sec" style={{ textAlign: "left" }}>
                <div className="disp" style={{ fontSize: 26, fontWeight: 700, color: "var(--bone)" }}>{a}</div>
                <div className="muted" style={{ marginTop: 4 }}>{b}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="how" style={{ padding: "60px 0" }}>
          <h2 className="disp" style={{ fontSize: 44, letterSpacing: "-.025em", lineHeight: 1.1 }}>Works like a bank.<br />Feels like a CRM.</h2>
          <p className="muted" style={{ fontSize: 17, marginTop: 12, maxWidth: 640 }}>Recruiter = branch consultant. Candidate = account holder. Their record = the statement. Nobody signs themselves up.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginTop: 30 }} className="cols3">
            {[
              ["01 · BRANCH", "Verify in person", "Consultants register candidates with ID and proof of residence, confirm phone and email, then approve. That opens their KRAAI record, proven on Solana."],
              ["02 · SCORE", "A score built on real jobs", "Like a credit score for careers. Every CV claim is checked with the employer, and tenure, ratings and references add up to a KRAAI score."],
              ["03 · APP", "Apply, track and grow", "Candidates apply with their verified record, follow every stage, keep references up to date and take short courses for the career path they want."],
            ].map(([k, t, d]) => (
              <div key={k} className="card feature">
                <div className="dim mono" style={{ fontSize: 12 }}>{k}</div>
                <h3 className="disp" style={{ fontSize: 21, color: "var(--bone)", margin: "10px 0 8px" }}>{t}</h3>
                <p className="muted" style={{ lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="agencies" style={{ padding: "40px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="cols2">
          <div className="card feature">
            <h3 className="disp" style={{ fontSize: 22, color: "var(--bone)" }}>For agencies and in-house teams</h3>
            <ul className="muted" style={{ lineHeight: 1.9, marginTop: 10, paddingLeft: 18 }}>
              <li>Register and verify candidates at the branch</li>
              <li>Validate CVs job by job, with the employer&apos;s own dates</li>
              <li>Score candidates on tenure, ratings, references and courses</li>
              <li>Run every role on a pipeline board filled from the verified pool</li>
              <li>Trust records verified by other agencies: check them on Solana</li>
            </ul>
          </div>
          <div id="candidates" className="card feature">
            <h3 className="disp" style={{ fontSize: 22, color: "var(--bone)" }}>For candidates</h3>
            <ul className="muted" style={{ lineHeight: 1.9, marginTop: 10, paddingLeft: 18 }}>
              <li>Apply with one tap using your verified record</li>
              <li>Track every application stage, live from the recruiter&apos;s CRM</li>
              <li>Keep your reference list up to date</li>
              <li>Take short courses for the career path you want, and grow your score</li>
              <li>Your record follows you to any agency, like a credit history</li>
            </ul>
          </div>
        </section>

        <section className="card" style={{ margin: "40px 0 30px", padding: 40, textAlign: "center", background: "linear-gradient(145deg,#EFEBFF 0%,#E7F5F8 55%,#E6F7EF 100%)", borderColor: "#DAD5FB" }}>
          <h2 className="disp" style={{ fontSize: 40, letterSpacing: "-.02em" }}>Open your first branch this week.</h2>
          <p className="muted" style={{ fontSize: 17, marginTop: 12 }}>KRAAI is rented per branch, whether you are an agency or an in-house talent team.</p>
          <div className="row gap12" style={{ justifyContent: "center", marginTop: 22 }}>
            <Link href="/crm" className="btn btn-primary" style={{ height: 46 }}>Try the demo branch</Link>
            <Link href="/verify" className="btn" style={{ height: 46 }}>Check a record on Solana</Link>
          </div>
        </section>
        <footer className="row between muted" style={{ padding: "20px 0 40px", fontSize: 13 }}>
          <span>© 2026 KRAAI · Johannesburg · POPIA: no personal data on-chain</span>
          <span>Built for the Dev3pack Global Hackathon</span>
        </footer>
      </div>
    </div>
  );
}

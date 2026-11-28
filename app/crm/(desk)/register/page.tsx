import { Top } from "@/components/Top";
import { registerCandidate } from "@/app/actions";

const ERR: Record<string, string> = {
  name: "Please enter first names and surname.",
  id: "That SA ID number is not valid. Check the 13 digits.",
  duplicate: "A candidate with this ID number already has a KRAAI account.",
  phone: "This mobile number is already linked to another KRAAI account.",
};

const CHECKS = [
  { k: "chk_identity", label: "ID document checked against the person" },
  { k: "chk_residence", label: "Proof of residence less than 3 months old" },
  { k: "chk_phone", label: "Mobile number confirmed with a code" },
  { k: "chk_email", label: "Email address confirmed" },
];

export default async function Register({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  return (
    <>
      <Top crumbs={[{ label: "Candidates", href: "/crm/candidates" }, { label: "Register" }]} />
      <form action={registerCandidate} className="content col" style={{ gap: 16 }}>
        <div className="row between">
          <div>
            <h1>Open a KRAAI account</h1>
            <p className="muted" style={{ marginTop: 4 }}>Like opening a bank account: candidates can only be registered in person, by a consultant.</p>
          </div>
          <button className="btn btn-primary">Save and continue to approval →</button>
        </div>
        {err && <div className="err">{ERR[err] ?? "Something went wrong."}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="card sec col" style={{ gap: 12 }}>
            <h2>Personal details</h2>
            <div className="grid2">
              <label className="field">First names<input className="input" name="firstName" required /></label>
              <label className="field">Surname<input className="input" name="lastName" required /></label>
            </div>
            <label className="field">SA ID number<input className="input mono" name="idNumber" inputMode="numeric" placeholder="13 digits" required /></label>
            <div className="grid2">
              <label className="field">Role sought<input className="input" name="headline" placeholder="e.g. Bookkeeper" /></label>
              <label className="field">Availability
                <select className="input" name="availability"><option>Immediate</option><option>1 month notice</option><option>2 months notice</option></select>
              </label>
            </div>
            <div className="grid2">
              <label className="field">City<input className="input" name="city" defaultValue="Johannesburg" /></label>
              <label className="field">How they came in
                <select className="input" name="source"><option>Walk-in</option><option>Referral</option><option>Sourced</option><option>In-house request</option></select>
              </label>
            </div>
            <label className="field">Skills (comma separated)<input className="input" name="skills" placeholder="Excel, SQL, Pastel" /></label>
          </div>
          <div className="col" style={{ gap: 14 }}>
            <div className="card sec col" style={{ gap: 12 }}>
              <h2>Contact</h2>
              <div className="grid2">
                <label className="field">Mobile<input className="input mono" name="phone" placeholder="082 418 0637" required /></label>
                <label className="field">Email<input className="input" name="email" type="email" required /></label>
              </div>
            </div>
            <div className="card sec col" style={{ gap: 12 }}>
              <h2>Address record</h2>
              <label className="field">Residential address<input className="input" name="address" placeholder="14 Jacaranda Ave, Fordsburg, JHB 2092" /></label>
              <div className="grid2">
                <label className="field">Living there since<input className="input" name="addressSince" placeholder="Nov 2026" /></label>
                <label className="field">Proof of residence<input className="input" name="proof" placeholder="City Power statement · 02 Nov 2026" /></label>
              </div>
            </div>
            <div className="card sec col" style={{ gap: 10 }}>
              <h2>Checks done at the branch</h2>
              {CHECKS.map((c) => (
                <label key={c.k} className="row gap8" style={{ fontSize: 13.5 }}>
                  <input type="checkbox" name={c.k} style={{ width: 16, height: 16, accentColor: "#0F9F70" }} />
                  {c.label}
                </label>
              ))}
              <div className="dim" style={{ fontSize: 12 }}>You can finish any open checks on the next screen before approving.</div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}

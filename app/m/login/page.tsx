import Link from "next/link";
import { db } from "@/lib/store";
import { requestLoginCode, verifyLoginCode } from "@/app/actions";
import { Crow } from "@/components/icons";
import { prettyPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

const ERR: Record<string, string> = {
  unknown: "This number has no KRAAI account. Accounts are opened in person by a KRAAI recruiter, like at a bank branch.",
  pending: "Your account is waiting for a consultant's approval. You can sign in as soon as they approve your phone and email.",
  code: "That code is wrong or expired. Try again.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ step?: string; phone?: string; err?: string }> }) {
  const { step, phone = "", err } = await searchParams;
  const c = phone ? db().candidates.find((x) => x.phone === phone) : undefined;
  const demoCode = step === "code" && c?.loginCode && c.loginCode.expires > Date.now() ? c.loginCode.code : null;
  return (
    <div className="m-wrap">
      <div className="m-app">
        <div className="m-body" style={{ paddingTop: 56, paddingBottom: 28 }}>
          <div style={{ alignSelf: "center", borderRadius: 26, boxShadow: "0 10px 30px rgba(106,90,240,.18)" }}><Crow size={104} /></div>
          <div className="col gap8" style={{ alignItems: "center", textAlign: "center", margin: "10px 0 14px" }}>
            <h1 style={{ fontSize: 32 }}>{step === "code" ? "Enter your code" : "Welcome back"}</h1>
            <p className="muted" style={{ fontSize: 15, lineHeight: 1.5, maxWidth: 300 }}>
              {step === "code" ? `We sent a 6-digit code to ${prettyPhone(phone)}.` : "Sign in with the number your recruiter verified at the branch."}
            </p>
          </div>
          {err && <div className="err">{ERR[err]}</div>}
          {step === "code" ? (
            <form action={verifyLoginCode} className="col gap12">
              <input type="hidden" name="phone" value={phone} />
              <input className="m-input mono" name="code" inputMode="numeric" maxLength={6} placeholder="••••••" autoFocus style={{ textAlign: "center", letterSpacing: ".4em", fontSize: 22 }} />
              {demoCode && <div className="note">Demo mode (no SMS gateway): your code is <b className="mono">{demoCode}</b></div>}
              <button className="m-btn">Sign in</button>
              <Link href="/m/login" className="muted" style={{ textAlign: "center", fontSize: 14 }}>Use another number</Link>
            </form>
          ) : (
            <form action={requestLoginCode} className="col gap12">
              <label className="field" style={{ fontSize: 14 }}>Mobile number
                <div className="row gap8 m-input" style={{ padding: "0 14px" }}>
                  <span>🇿🇦 +27</span><span style={{ width: 1, height: 22, background: "var(--line2)" }} />
                  <input name="phone" inputMode="tel" placeholder="82 418 0637" defaultValue={phone ? phone.replace("+27", "") : ""} style={{ border: 0, outline: "none", flex: 1, fontSize: 17, fontFamily: "JetBrains Mono, monospace" }} required />
                </div>
              </label>
              <button className="m-btn">Send login code</button>
            </form>
          )}
          <div className="m-card row gap12" style={{ marginTop: "auto", alignItems: "flex-start" }}>
            <span style={{ fontSize: 20 }}>🛡️</span>
            <span className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}><b style={{ color: "var(--bone)" }}>No app sign-ups.</b> Records are opened in person by a KRAAI recruiter, like a bank branch.</span>
          </div>
          <div className="dim" style={{ fontSize: 12, textAlign: "center" }}>Demo: try Thandiwe on 082 418 0637</div>
        </div>
      </div>
    </div>
  );
}

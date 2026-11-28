import Link from "next/link";
import { notFound } from "next/navigation";
import { db, candidate, role } from "@/lib/store";
import { kraaiScore, scoreFactors, monthsBetween } from "@/lib/score";
import { STAGE_LABEL } from "@/lib/types";
import type { CheckKey } from "@/lib/types";
import { explorerTx } from "@/lib/solana";
import { Top } from "@/components/Top";
import { Avatar } from "@/components/Avatar";
import { ScoreGauge } from "@/components/Score";
import { Crow } from "@/components/icons";
import { checkSaId, initials, prettyPhone, ym, shortDate } from "@/lib/format";
import {
  approveCandidate, declineCandidate, toggleCheck, verifyJob, useEmployerDates, addJob,
  confirmQualification, addQualification, addAddress, setReferenceStatus, stampAll, recordNoShow,
} from "@/app/actions";

const CHECK_LABEL: Record<CheckKey, string> = {
  identity: "Identity verified",
  residence: "Proof of residence < 3 months",
  phone: "Phone confirmed",
  email: "Email confirmed",
};

const tenure = (from: string, to: string) => {
  const m = monthsBetween(from, to);
  const y = Math.floor(m / 12);
  return `${y ? `${y} yr${y > 1 ? "s" : ""} ` : ""}${m % 12 ? `${m % 12} mo` : ""}`.trim();
};

export default async function CandidatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  const { id } = await params;
  const { err, ok } = await searchParams;
  const c = candidate(id);
  if (!c) notFound();
  const name = `${c.firstName} ${c.lastName}`;
  const crumbs = [{ label: "Candidates", href: "/crm/candidates" }, { label: name }];

  if (c.status !== "approved") {
    const sa = checkSaId(c.idNumber);
    const allOk = Object.values(c.checks).every(Boolean);
    return (
      <>
        <Top crumbs={crumbs} />
        <div className="content col" style={{ gap: 16 }}>
          <div className="row gap16">
            <Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={56} />
            <div className="col gap4" style={{ flex: 1 }}>
              <h1 style={{ fontSize: 30 }}>{name}</h1>
              <span className="muted">{c.source} at {db().agency.branch} · Ref <span className="mono">{c.kraaiId}</span> (reserved)</span>
            </div>
            {c.status === "declined" && <span className="pill p-bad">Declined · {c.declineReason}</span>}
          </div>
          {err === "checks" && <div className="err">Every check must pass before the account can be opened.</div>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.1fr", gap: 14 }}>
            <div className="card sec col" style={{ gap: 10 }}>
              <div className="row between"><h2>Personal details</h2>{sa.valid && <span className="pill p-ok">ID valid</span>}</div>
              <Row k="SA ID number" v={<span className="mono">{c.idNumber}</span>} />
              <Row k="Date of birth" v={sa.birth ?? "invalid ID"} />
              <Row k="Role sought" v={c.headline} />
              <Row k="Availability" v={c.availability} />
              <Row k="Mobile" v={<span className="mono">{prettyPhone(c.phone)}</span>} />
              <Row k="Email" v={c.email} />
            </div>
            <div className="card sec col" style={{ gap: 10 }}>
              <h2>Address record</h2>
              {c.addresses.length === 0 && <span className="muted">No address captured.</span>}
              {c.addresses.map((a) => (
                <div key={a.id} className="col gap4" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span style={{ color: "var(--bone)", fontWeight: 500 }}>{a.line}</span>
                  <span className="muted" style={{ fontSize: 12.5 }}>{a.proof}</span>
                  <span className={`pill ${a.verified ? "p-ok" : "p-bad"}`} style={{ alignSelf: "flex-start" }}>{a.verified ? "✓ Address matches" : "! Proof needs updating"}</span>
                </div>
              ))}
            </div>
            <div className="card sec col" style={{ gap: 12, background: "linear-gradient(160deg,#F3F0FF,#FFFFFF 60%)", borderColor: "#DAD5FB" }}>
              <div className="row gap8"><Crow size={28} /><h2 style={{ fontSize: 17 }}>Approve & open account</h2></div>
              <p className="muted" style={{ lineHeight: 1.5, fontSize: 13 }}>
                Like opening a bank account: your approval gives the candidate a KRAAI ID and a verified record any recruiter can trust. They can then sign in to the app.
              </p>
              {(Object.keys(CHECK_LABEL) as CheckKey[]).map((k) => (
                <form key={k} action={toggleCheck.bind(null, c.id, k)} className="row between" style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                  <span className="row gap8"><span className={`check ${c.checks[k] ? "on" : "off"}`}>{c.checks[k] ? "✓" : "–"}</span>{CHECK_LABEL[k]}</span>
                  {c.status === "pending" && <button className="btn btn-sm">{c.checks[k] ? "Undo" : "Mark done"}</button>}
                </form>
              ))}
              <div className="card" style={{ padding: 14, background: "#fff" }}>
                <div className="dim" style={{ fontSize: 10.5, letterSpacing: ".12em", fontWeight: 600 }}>WILL BE RECORDED ON SOLANA</div>
                <Row k="KRAAI ID" v={<span className="mono">{c.kraaiId}</span>} />
                <Row k="Verified checks" v="ID · address · phone · email" />
                <Row k="Signed by" v={`${db().recruiter.name} · ${db().recruiter.code}`} />
                <div style={{ fontSize: 12, color: "#5B4CE0", marginTop: 8 }}>🔒 No personal data goes on-chain, only a fingerprint (hash) of the record.</div>
              </div>
              {c.status === "pending" && (
                <>
                  <form action={approveCandidate.bind(null, c.id)}>
                    <button className="btn btn-sheen" style={{ width: "100%", height: 46 }} disabled={!allOk}>
                      {allOk ? "Approve & create on-chain record" : "Finish the checks to approve"}
                    </button>
                  </form>
                  <form action={declineCandidate.bind(null, c.id)} className="row gap8">
                    <input className="input" name="reason" placeholder="Reason to decline" style={{ height: 34, fontSize: 13 }} />
                    <button className="btn btn-sm btn-danger">Decline</button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  const score = kraaiScore(c);
  const factors = scoreFactors(c);
  const verified = c.jobs.filter((j) => j.check === "verified").length + c.qualifications.filter((q) => q.check === "confirmed").length;
  const mismatches = c.jobs.filter((j) => j.check === "mismatch").length;
  const apps = db().applications.filter((a) => a.candidateId === c.id);
  const queued = c.records.filter((r) => r.status !== "confirmed").length;
  const barColor = (v: number) => (v >= 0.75 ? "var(--g)" : v >= 0.5 ? "var(--amber)" : "var(--red)");

  return (
    <>
      <Top crumbs={crumbs} />
      <div className="content col" style={{ gap: 14 }}>
        {ok === "approved" && <div className="ok">Account opened. {c.firstName} can now sign in to the KRAAI app with {prettyPhone(c.phone)}.</div>}
        <div style={{ display: "grid", gridTemplateColumns: "330px minmax(0,1fr) 330px", gap: 14, alignItems: "start" }}>
          {/* Left: identity + score */}
          <div className="col" style={{ gap: 14 }}>
            <div style={{ borderRadius: 16, padding: 18, background: "linear-gradient(145deg,#EFEBFF 0%,#E7F5F8 55%,#E6F7EF 100%)", border: "1px solid #DAD5FB" }}>
              <div className="row gap12">
                <Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={46} />
                <div className="col gap4"><span className="disp" style={{ fontSize: 19, fontWeight: 600, color: "var(--bone)" }}>{name}</span><span className="muted" style={{ fontSize: 12.5 }}>{c.headline} · {c.city}</span></div>
              </div>
              <div className="row between" style={{ marginTop: 16 }}>
                <div className="col gap4"><span className="dim" style={{ fontSize: 10, letterSpacing: ".12em" }}>KRAAI ID</span><span className="mono" style={{ color: "var(--bone)", letterSpacing: ".05em" }}>{c.kraaiId}</span></div>
                <span className="pill p-ok">✓ Identity verified</span>
              </div>
            </div>
            <div className="card sec">
              <div className="row between"><h2>KRAAI score</h2><span className="muted" style={{ fontSize: 12 }}>live</span></div>
              <ScoreGauge score={score} />
              <div className="dim" style={{ fontSize: 10.5, letterSpacing: ".1em", fontWeight: 600, marginTop: 12 }}>BUILT FROM PAST JOBS</div>
              {factors.map((f) => (
                <div key={f.key} className="row gap8" style={{ padding: "7px 0", fontSize: 12.5 }}>
                  <span style={{ width: 112 }} className="muted">{f.label}</span>
                  <div className="progress" style={{ flex: 1, height: 5 }}><i style={{ width: `${Math.round(f.value * 100)}%`, background: barColor(f.value) }} /></div>
                  <span style={{ width: 54, textAlign: "right", color: "var(--bone)" }}>{f.display}</span>
                </div>
              ))}
              <form action={recordNoShow.bind(null, c.id)} style={{ marginTop: 8 }}><button className="btn btn-sm">Record a no-show</button></form>
            </div>
          </div>

          {/* Middle: CV validation + on-chain records */}
          <div className="col" style={{ gap: 14, minWidth: 0 }}>
            <div className="card sec">
              <div className="row between">
                <div><h2 style={{ fontSize: 17 }}>CV validation</h2><div className="muted" style={{ fontSize: 12, marginTop: 3 }}>Each job checked with the employer, each qualification with the school</div></div>
                <div className="row gap8"><span className="pill p-ok">{verified} verified</span>{mismatches > 0 && <span className="pill p-wait">{mismatches} mismatch</span>}</div>
              </div>
              <div style={{ marginTop: 10 }}>
                {c.jobs.map((j) => (
                  <div key={j.id} className="row gap12" style={{ padding: "13px 0", borderTop: "1px solid var(--line)", alignItems: "flex-start", background: j.check === "mismatch" ? "rgba(242,179,61,.06)" : undefined }}>
                    <span className="m-logo" style={{ width: 38, height: 38, borderRadius: 10, background: "#E9E6DE", fontSize: 13 }}>{j.employer.slice(0, 2).toUpperCase()}</span>
                    <div className="col gap4" style={{ flex: 1 }}>
                      <div className="row between gap8">
                        <span style={{ color: "var(--bone)", fontWeight: 600 }}>{j.title} · {j.employer}</span>
                        {j.check === "verified" && <span className="pill p-ok">✓ Verified with HR</span>}
                        {j.check === "mismatch" && <span className="pill p-wait">! Dates differ</span>}
                        {j.check === "unverified" && <span className="pill p-n">Not checked yet</span>}
                      </div>
                      {j.check === "mismatch" ? (
                        <span className="muted" style={{ fontSize: 12 }}>CV says <b style={{ color: "var(--bone)" }}>{ym(j.cvFrom)} – {ym(j.cvTo)}</b> · employer confirms <b style={{ color: "var(--amber)" }}>{ym(j.confirmedFrom)} – {ym(j.confirmedTo)}</b></span>
                      ) : (
                        <span className="muted" style={{ fontSize: 12 }}>{ym(j.cvFrom)} – {ym(j.cvTo)} · {tenure(j.confirmedFrom ?? j.cvFrom, j.confirmedTo ?? j.cvTo)} · {j.type}</span>
                      )}
                      {j.check === "verified" && (
                        <div className="row gap16" style={{ fontSize: 12 }}>
                          {j.rating && <span><span className="dim">Rating</span> <b style={{ color: "var(--bone)", fontWeight: 600 }}>{j.rating} / 5</b></span>}
                          <span><span className="dim">Would rehire</span> <b style={{ color: j.rehire ? "var(--g)" : "var(--red)", fontWeight: 600 }}>{j.rehire ? "Yes" : "No"}</b></span>
                          {j.placedBy && <span><span className="dim">Placed by</span> {j.placedBy}</span>}
                        </div>
                      )}
                      {j.check === "mismatch" && (
                        <form action={useEmployerDates.bind(null, c.id, j.id)} className="row gap8" style={{ marginTop: 4 }}>
                          <button className="btn btn-sm">Use employer dates</button>
                          <span className="dim" style={{ fontSize: 12 }}>or ask {c.firstName} to correct the CV</span>
                        </form>
                      )}
                      {j.check === "unverified" && (
                        <details>
                          <summary className="link" style={{ fontSize: 12.5 }}>Record the employer&apos;s answer</summary>
                          <form action={verifyJob.bind(null, c.id, j.id)} className="row gap8" style={{ marginTop: 8, flexWrap: "wrap" }}>
                            <input className="input" name="from" defaultValue={j.cvFrom} placeholder="YYYY-MM" style={{ width: 110, height: 32 }} />
                            <input className="input" name="to" defaultValue={j.cvTo} placeholder="YYYY-MM or present" style={{ width: 140, height: 32 }} />
                            <input className="input" name="rating" type="number" min={1} max={5} step={0.1} placeholder="Rating /5" style={{ width: 100, height: 32 }} />
                            <label className="row gap4" style={{ fontSize: 12.5 }}><input type="checkbox" name="rehire" defaultChecked /> Would rehire</label>
                            <button className="btn btn-sm btn-primary">Save check</button>
                          </form>
                        </details>
                      )}
                    </div>
                  </div>
                ))}
                {c.qualifications.map((q) => (
                  <div key={q.id} className="row gap12" style={{ padding: "13px 0", borderTop: "1px solid var(--line)" }}>
                    <span className="m-logo" style={{ width: 38, height: 38, borderRadius: 10, background: "#B8AEFF", fontSize: 13 }}>🎓</span>
                    <div className="col gap4" style={{ flex: 1 }}>
                      <div className="row between"><span style={{ color: "var(--bone)", fontWeight: 600 }}>{q.title} · {q.institution}</span>
                        {q.check === "confirmed" ? <span className="pill p-ok">✓ Confirmed</span> : (
                          <form action={confirmQualification.bind(null, c.id, q.id)}><button className="btn btn-sm">Confirm with registrar</button></form>
                        )}
                      </div>
                      <span className="muted" style={{ fontSize: 12 }}>Graduated {q.year}</span>
                    </div>
                  </div>
                ))}
                {c.courses.filter((p) => p.completedAt).map((p) => {
                  const co = db().courses.find((x) => x.id === p.courseId);
                  return (
                    <div key={p.courseId} className="row gap12" style={{ padding: "13px 0", borderTop: "1px solid var(--line)" }}>
                      <span className="m-logo" style={{ width: 38, height: 38, borderRadius: 10, background: "#7FE7C4", fontSize: 13 }}>K</span>
                      <div className="col gap4" style={{ flex: 1 }}>
                        <div className="row between"><span style={{ color: "var(--bone)", fontWeight: 600 }}>{co?.title} · KRAAI course</span><span className="pill p-ok">✓ Completed</span></div>
                        <span className="muted" style={{ fontSize: 12 }}>Short course · {p.completedAt && shortDate(p.completedAt)} · assessment {p.score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="row gap12" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                <details style={{ flex: 1 }}>
                  <summary className="link" style={{ fontSize: 13 }}>+ Add a job from the CV</summary>
                  <form action={addJob.bind(null, c.id)} className="row gap8" style={{ marginTop: 8, flexWrap: "wrap" }}>
                    <input className="input" name="title" placeholder="Job title" required style={{ width: 160, height: 34 }} />
                    <input className="input" name="employer" placeholder="Employer" required style={{ width: 150, height: 34 }} />
                    <input className="input" name="from" placeholder="From YYYY-MM" required pattern="\d{4}-\d{2}" style={{ width: 120, height: 34 }} />
                    <input className="input" name="to" placeholder="To YYYY-MM / present" style={{ width: 150, height: 34 }} />
                    <button className="btn btn-sm btn-primary">Add</button>
                  </form>
                </details>
                <details style={{ flex: 1 }}>
                  <summary className="link" style={{ fontSize: 13 }}>+ Add a qualification</summary>
                  <form action={addQualification.bind(null, c.id)} className="row gap8" style={{ marginTop: 8, flexWrap: "wrap" }}>
                    <input className="input" name="title" placeholder="Qualification" required style={{ width: 150, height: 34 }} />
                    <input className="input" name="institution" placeholder="Institution" required style={{ width: 130, height: 34 }} />
                    <input className="input" name="year" placeholder="Year" style={{ width: 70, height: 34 }} />
                    <button className="btn btn-sm btn-primary">Add</button>
                  </form>
                </details>
              </div>
            </div>

            <div className="card sec">
              <div className="row between">
                <div><h2 style={{ fontSize: 17 }}>Verified record on Solana</h2><div className="muted" style={{ fontSize: 12, marginTop: 3 }}>Like a bank statement: every verified item, stamped by the recruiter who checked it</div></div>
                <div className="row gap8">
                  <Link className="btn btn-sm" href={`/verify/${c.kraaiId}`}>Public check ↗</Link>
                  {queued > 0 && <form action={stampAll.bind(null, c.id)}><button className="btn btn-sm btn-primary">Stamp {queued} queued</button></form>}
                </div>
              </div>
              <table style={{ marginTop: 8 }}>
                <tbody>
                  {c.records.map((r) => (
                    <tr key={r.id}>
                      <td style={{ whiteSpace: "normal" }}><span style={{ color: "var(--bone)" }}>{r.label}</span><div className="dim mono-sm">{shortDate(r.at)} · {r.signedBy}</div></td>
                      <td className="mono-sm dim">sha256: {r.hash ? `${r.hash.slice(0, 6)}…${r.hash.slice(-4)}` : "pending"}</td>
                      <td style={{ textAlign: "right" }}>
                        {r.status === "confirmed" && r.signature ? (
                          <a className="pill p-ok" href={explorerTx(r.signature)} target="_blank" rel="noreferrer">✓ On Solana ↗</a>
                        ) : (
                          <span className="pill p-wait" title={r.error}>Queued</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: addresses, references, applications */}
          <div className="col" style={{ gap: 14 }}>
            <div className="card sec">
              <div className="row between" style={{ marginBottom: 14 }}><h2>Address records</h2><span className="muted" style={{ fontSize: 12 }}>{c.addresses.length} on file</span></div>
              {c.addresses.map((a, i) => (
                <div key={a.id} className="tl">
                  <span className="d" style={{ background: i === 0 ? "var(--g)" : "var(--line2)", boxShadow: i === 0 ? "0 0 0 4px rgba(63,224,162,.15)" : undefined }} />
                  {i < c.addresses.length - 1 && <span className="l" />}
                  <div className="col gap4" style={{ flex: 1 }}>
                    <span style={{ color: i === 0 ? "var(--bone)" : undefined, fontWeight: i === 0 ? 500 : 400 }}>{a.line}</span>
                    <span className="muted" style={{ fontSize: 12 }}>{a.from} – {a.to} · {a.proof}</span>
                    {i === 0 && <span className={`pill ${a.verified ? "p-ok" : "p-wait"}`} style={{ alignSelf: "flex-start", fontSize: 10.5 }}>{a.verified ? "✓ Current · verified" : "Current · not verified"}</span>}
                  </div>
                </div>
              ))}
              <details>
                <summary className="link" style={{ fontSize: 13 }}>+ New address</summary>
                <form action={addAddress.bind(null, c.id)} className="col gap8" style={{ marginTop: 8 }}>
                  <input className="input" name="line" placeholder="Street, suburb" required style={{ height: 34 }} />
                  <input className="input" name="proof" placeholder="Proof, e.g. City Power bill" style={{ height: 34 }} />
                  <label className="row gap4" style={{ fontSize: 12.5 }}><input type="checkbox" name="verified" defaultChecked /> Proof checked (less than 3 months old)</label>
                  <button className="btn btn-sm btn-primary">Save address</button>
                </form>
              </details>
            </div>
            <div className="card sec">
              <div className="row between" style={{ marginBottom: 6 }}><h2>References</h2><span className="muted" style={{ fontSize: 12 }}>kept by candidate</span></div>
              {c.references.length === 0 && <div className="muted" style={{ fontSize: 12.5 }}>No references yet. The candidate adds them in the app.</div>}
              {c.references.map((r, i) => (
                <div key={r.id} className="row gap8" style={{ padding: "9px 0", borderTop: i ? "1px solid var(--line)" : 0, fontSize: 12.5 }}>
                  <Avatar text={r.name.split(" ").map((x) => x[0]).join("").slice(0, 2)} color="#9FD3FF" size={28} />
                  <div className="col" style={{ flex: 1, minWidth: 0 }}><span style={{ color: "var(--bone)" }}>{r.name}</span><span className="dim trunc" style={{ fontSize: 11.5 }}>{r.role} · {r.company} · {r.contact}</span></div>
                  {r.status === "verified" ? <span className="pill p-ok" style={{ fontSize: 10.5 }}>✓ Called</span> : (
                    <form action={setReferenceStatus.bind(null, c.id, r.id, "verified")}><button className="btn btn-sm">{r.status === "new" ? "Called ✓" : "Confirm"}</button></form>
                  )}
                </div>
              ))}
            </div>
            <div className="card sec">
              <div className="row between" style={{ marginBottom: 8 }}><h2>Applications</h2><span className="muted" style={{ fontSize: 12 }}>from app and recruiters</span></div>
              {apps.length === 0 && <div className="muted" style={{ fontSize: 12.5 }}>No applications yet.</div>}
              {apps.map((a) => {
                const r = role(a.roleId);
                return (
                  <Link key={a.id} href={`/crm/roles/${a.roleId}`} className="row between" style={{ fontSize: 12.5, padding: "6px 0" }}>
                    <span style={{ color: "var(--bone)" }}>{r?.title} · {r?.company}</span>
                    <span className={`pill ${a.stage === "placed" ? "p-ok" : a.stage === "interview" ? "p-t" : "p-n"}`} style={{ fontSize: 10.5 }}>{STAGE_LABEL[a.stage]}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="row between" style={{ fontSize: 13, padding: "4px 0" }}>
      <span className="muted">{k}</span>
      <span style={{ color: "var(--bone)" }}>{v}</span>
    </div>
  );
}

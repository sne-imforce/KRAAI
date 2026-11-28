import { db } from "@/lib/store";
import { requireCandidate } from "@/lib/session";
import { coursePoints } from "@/lib/score";
import { setCareerPath, studyLesson } from "@/app/actions";

const PATHS = ["BI Developer", "Data Analyst", "Data Engineer", "Bookkeeper", "Electrician", "Driver", "Store Supervisor"];

export default async function Learn({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const c = await requireCandidate();
  const { done } = await searchParams;
  const target = c.careerPath?.to ?? c.headline;
  const onPath = db().courses.filter((co) => co.paths.includes(target));
  const prog = (id: string) => c.courses.find((p) => p.courseId === id);
  const doneCount = onPath.filter((co) => prog(co.id)?.completedAt).length;
  const inProgress = onPath.filter((co) => { const p = prog(co.id); return p && !p.completedAt && p.progress > 0; });
  const next = onPath.filter((co) => !prog(co.id) || prog(co.id)!.progress === 0);
  const finished = onPath.filter((co) => prog(co.id)?.completedAt);
  const justDone = done && db().courses.find((x) => x.id === done);
  return (
    <>
      <h1 className="m-title">Learn</h1>
      {justDone && <div className="ok">🎉 {justDone.title} completed. It&apos;s now on your verified record and your score went up.</div>}
      <div style={{ borderRadius: 18, padding: 16, background: "linear-gradient(145deg,#EFEBFF,#E7F5F8)", border: "1px solid #DAD5FB" }}>
        <details>
          <summary className="row between"><span className="muted">My career path</span><span className="muted">Change</span></summary>
          <form action={setCareerPath} className="row gap8" style={{ marginTop: 10 }}>
            <select name="to" className="m-input" style={{ height: 42, fontSize: 15 }} defaultValue={target}>
              {PATHS.map((p) => <option key={p}>{p}</option>)}
            </select>
            <button className="btn">Save</button>
          </form>
        </details>
        <b style={{ display: "block", color: "var(--bone)", fontSize: 19, margin: "6px 0 12px" }}>{c.careerPath ? `${c.careerPath.from} → ${c.careerPath.to}` : target}</b>
        <div className="row gap6">
          {onPath.map((co) => <span key={co.id} style={{ flex: 1, height: 6, borderRadius: 4, background: prog(co.id)?.completedAt ? "var(--g)" : "#DCD9D2" }} />)}
        </div>
        <div className="muted" style={{ fontSize: 13.5, marginTop: 10 }}>{doneCount} of {onPath.length} courses done · each one adds to your score</div>
      </div>
      {inProgress.length > 0 && <b style={{ color: "var(--bone)", fontSize: 17 }}>Continue</b>}
      {inProgress.map((co) => {
        const p = prog(co.id)!;
        return (
          <form key={co.id} action={studyLesson.bind(null, co.id)} className="m-card col gap8">
            <div className="row gap12">
              <span className="m-logo" style={{ background: "#E7F5F8" }}>{co.icon}</span>
              <div className="col" style={{ flex: 1 }}><b style={{ color: "var(--bone)" }}>{co.title}</b><span className="muted" style={{ fontSize: 13 }}>{co.hours} hrs · {co.lessons} lessons · +{coursePoints(c, co)} score</span></div>
              <span className="muted">{p.progress}%</span>
            </div>
            <div className="progress"><i style={{ width: `${p.progress}%` }} /></div>
            <button className="btn btn-sm" style={{ alignSelf: "flex-start" }}>Do next lesson</button>
          </form>
        );
      })}
      {next.length > 0 && <b style={{ color: "var(--bone)", fontSize: 17 }}>Next on your path</b>}
      {next.map((co) => (
        <form key={co.id} action={studyLesson.bind(null, co.id)} className="m-card row gap12">
          <span className="m-logo" style={{ background: "#F0EEFF" }}>{co.icon}</span>
          <div className="col" style={{ flex: 1 }}><b style={{ color: "var(--bone)" }}>{co.title}</b><span className="muted" style={{ fontSize: 13 }}>{co.hours} hrs · free · +{coursePoints(c, co)} score</span></div>
          <button className="btn btn-sm">Start</button>
        </form>
      ))}
      {finished.map((co) => (
        <div key={co.id} className="m-card row gap12">
          <span className="m-logo" style={{ background: "#E8F6EF", color: "var(--g)" }}>✓</span>
          <div className="col" style={{ flex: 1 }}><b style={{ color: "var(--bone)" }}>{co.title}</b><span className="muted" style={{ fontSize: 13 }}>Completed · {prog(co.id)?.score}%</span></div>
          <span className="pill p-ok">Done</span>
        </div>
      ))}
    </>
  );
}

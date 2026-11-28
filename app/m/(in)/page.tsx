import Link from "next/link";
import { db } from "@/lib/store";
import { requireCandidate } from "@/lib/session";
import { kraaiScore, scoreBand, fit } from "@/lib/score";
import { ScoreRing } from "@/components/Score";
import { Avatar } from "@/components/Avatar";
import { initials } from "@/lib/format";

export default async function Home() {
  const c = await requireCandidate();
  const score = kraaiScore(c);
  const band = scoreBand(score);
  const lastCourse = c.courses.filter((p) => p.completedAt).sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""))[0];
  const lastCourseTitle = lastCourse && db().courses.find((x) => x.id === lastCourse.courseId)?.title;
  const applied = new Set(db().applications.filter((a) => a.candidateId === c.id).map((a) => a.roleId));
  const jobs = db().roles.filter((r) => r.status === "open" && !applied.has(r.id)).map((r) => ({ r, f: fit(c, r) })).filter((x) => x.f.label !== "Stretch");
  const order = { "Great fit": 0, "Good fit": 1, Stretch: 2 };
  jobs.sort((a, b) => order[a.f.label] - order[b.f.label]);
  return (
    <>
      <div className="row between">
        <div className="row gap12">
          <Avatar text={initials(c.firstName, c.lastName)} color={c.color} size={44} />
          <div className="col"><span className="muted" style={{ fontSize: 14 }}>Sawubona,</span><b style={{ color: "var(--bone)", fontSize: 17 }}>{c.firstName}</b></div>
        </div>
        <span className="mono dim" style={{ fontSize: 12 }}>{c.kraaiId}</span>
      </div>
      <div className="row gap16" style={{ borderRadius: 20, padding: 18, background: "linear-gradient(145deg,#EFEBFF 0%,#E7F5F8 55%,#E6F7EF 100%)", border: "1px solid #DAD5FB" }}>
        <ScoreRing score={score} />
        <div className="col gap4">
          <span className="muted">My KRAAI score</span>
          <b style={{ color: band.tone === "ok" ? "var(--g)" : "var(--t)", fontSize: 21 }}>{band.label}</b>
          <span style={{ fontSize: 13.5, lineHeight: 1.45 }}>
            {lastCourseTitle ? <>Recently boosted by finishing <b style={{ color: "var(--bone)" }}>{lastCourseTitle}</b></> : "Finish a short course to grow your score"}
          </span>
        </div>
      </div>
      <div className="row between"><b style={{ color: "var(--bone)", fontSize: 17 }}>Jobs that fit you</b><Link href="/m/jobs" className="muted">See all {db().roles.length}</Link></div>
      {jobs.slice(0, 4).map(({ r, f }) => (
        <Link key={r.id} href={`/m/jobs/${r.id}`} className="m-card row gap12">
          <span className="m-logo" style={{ background: r.color }}>{r.company[0]}</span>
          <div className="col" style={{ flex: 1, minWidth: 0 }}>
            <b style={{ color: "var(--bone)", fontSize: 16 }}>{r.title}</b>
            <span className="muted" style={{ fontSize: 13.5 }}>{r.company} · {r.location} · {r.mode}</span>
          </div>
          <span className={`pill ${f.label === "Great fit" ? "p-ok" : "p-t"}`}>{f.label}</span>
        </Link>
      ))}
      {jobs.length === 0 && <div className="m-card muted">You&apos;ve applied to every job that fits. Check your applications.</div>}
    </>
  );
}

import { SCORE_MAX, SCORE_MIN, scoreBand } from "@/lib/score";

/** Half-circle gauge for the CRM, like a credit score dial. */
export function ScoreGauge({ score }: { score: number }) {
  const frac = (score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN);
  const len = 377;
  const band = scoreBand(score);
  const color = band.tone === "ok" ? "var(--g)" : band.tone === "t" ? "var(--t)" : band.tone === "wait" ? "var(--amber)" : "var(--red)";
  return (
    <div>
      <div style={{ position: "relative", height: 140, marginTop: 6, display: "flex", justifyContent: "center" }}>
        <svg width="294" height="140" viewBox="0 0 294 140">
          <defs>
            <linearGradient id="gg" x1="0" x2="1">
              <stop offset="0" stopColor="#FF5E6E" />
              <stop offset=".45" stopColor="#F2B33D" />
              <stop offset="1" stopColor="#3FE0A2" />
            </linearGradient>
          </defs>
          <path d="M27 130 A120 120 0 0 1 267 130" fill="none" stroke="#ECEAE5" strokeWidth="14" strokeLinecap="round" />
          <path d="M27 130 A120 120 0 0 1 267 130" fill="none" stroke="url(#gg)" strokeWidth="14" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - frac)} />
        </svg>
        <div className="col" style={{ position: "absolute", left: 0, right: 0, top: 56, alignItems: "center" }}>
          <span className="disp" style={{ fontSize: 44, fontWeight: 600, color: "var(--bone)", letterSpacing: "-.02em", lineHeight: 1 }}>{score}</span>
          <span style={{ color, fontSize: 13, fontWeight: 600, marginTop: 4 }}>{band.label}</span>
        </div>
      </div>
      <div className="row between dim" style={{ fontSize: 11, padding: "0 18px" }}>
        <span>{SCORE_MIN}</span>
        <span>{SCORE_MAX}</span>
      </div>
    </div>
  );
}

/** Ring for the mobile home screen. */
export function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const frac = (score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN);
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3FE0A2" />
            <stop offset=".5" stopColor="#2FB9CF" />
            <stop offset="1" stopColor="#6A5AF0" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ECEAE5" strokeWidth="9" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#rg)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}>
        <span className="disp" style={{ fontSize: size * 0.28, fontWeight: 700, color: "var(--bone)", lineHeight: 1 }}>{score}</span>
        <span className="dim" style={{ fontSize: 11 }}>of {SCORE_MAX}</span>
      </div>
    </div>
  );
}

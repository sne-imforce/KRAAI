import { test } from "node:test";
import assert from "node:assert/strict";
import { kraaiScore, scoreFactors, monthsBetween, fit, SCORE_MIN, SCORE_MAX } from "../lib/score.ts";
import { seed } from "../lib/seed.ts";
import { sha256, memoFor, parseMemo, canonical } from "../lib/hash.ts";
import { checkSaId, normalisePhone } from "../lib/format.ts";

const now = new Date("2026-11-28T10:00:00+02:00");
const db = seed();
const thandiwe = db.candidates.find((c) => c.firstName === "Thandiwe")!;

test("monthsBetween counts both ends and handles present", () => {
  assert.equal(monthsBetween("2025-01", "2025-12"), 12);
  assert.equal(monthsBetween("2025-02", "present", now), 22);
});

test("score stays between 300 and 850", () => {
  for (const c of db.candidates) {
    const s = kraaiScore(c, now);
    assert.ok(s >= SCORE_MIN && s <= SCORE_MAX, `${c.firstName}: ${s}`);
  }
  const empty = { ...thandiwe, jobs: [], qualifications: [], references: [], courses: [], noShows: 5 };
  assert.equal(kraaiScore(empty, now), SCORE_MIN);
});

test("verifying more and finishing courses raises the score", () => {
  const before = kraaiScore(thandiwe, now);
  const fixed = { ...thandiwe, jobs: thandiwe.jobs.map((j) => ({ ...j, check: "verified" as const })) };
  assert.ok(kraaiScore(fixed, now) > before);
  const more = { ...thandiwe, courses: [...thandiwe.courses, { courseId: "c-sql", progress: 100, completedAt: now.toISOString() }] };
  assert.ok(kraaiScore(more, now) > before);
});

test("unverified CV claims do not count towards tenure", () => {
  const c = { ...thandiwe, jobs: [{ ...thandiwe.jobs[0], check: "unverified" as const }] };
  assert.equal(scoreFactors(c, now).find((f) => f.key === "tenure")!.value, 0);
});

test("no-shows lower the score", () => {
  assert.ok(kraaiScore({ ...thandiwe, noShows: 2 }, now) < kraaiScore(thandiwe, now));
});

test("fit uses skills and verified years", () => {
  const role = db.roles.find((r) => r.id === "r-da-voda")!;
  assert.equal(fit(thandiwe, role, now).label, "Great fit");
  const eskom = db.roles.find((r) => r.id === "r-elec-eskom")!;
  assert.equal(fit(thandiwe, eskom, now).label, "Stretch");
});

test("hash is stable regardless of key order", () => {
  assert.equal(sha256({ a: 1, b: "x" }), sha256({ b: "x", a: 1 }));
  assert.equal(canonical({ b: 1, a: 2 }), '{"a":2,"b":1}');
});

test("memo round-trips and holds no personal data", () => {
  const h = sha256({ kraaiId: "KR-9803-2217", kind: "job-verified" });
  const memo = memoFor("job-verified", "KR-9803-2217", h);
  assert.deepEqual(parseMemo(`Program log: Memo (len 98): "${memo}"`), { kind: "job-verified", kraaiId: "KR-9803-2217", hash: h });
  assert.ok(!memo.includes(thandiwe.idNumber) && !memo.includes(thandiwe.phone));
  assert.ok(Buffer.byteLength(memo) < 566, "fits in a memo instruction");
});

test("SA ID numbers are checked with the Luhn digit", () => {
  assert.deepEqual(checkSaId("9406120184080"), { valid: true, birth: "12 Jun 1994" });
  assert.equal(checkSaId("9406120184081").valid, false);
  assert.equal(checkSaId("1234").valid, false);
  for (const c of db.candidates.filter((x) => x.idNumber)) assert.ok(checkSaId(c.idNumber).valid, c.firstName);
});

test("phone numbers are normalised", () => {
  assert.equal(normalisePhone("082 418 0637"), "+27824180637");
  assert.equal(normalisePhone("+27 82 418 0637"), "+27824180637");
  assert.equal(normalisePhone("82 418 0637"), "+27824180637");
});

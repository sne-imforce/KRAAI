import "server-only";
import type { Candidate, ChainRecord, RecordKind } from "./types.ts";
import { sha256 } from "./hash.ts";
import { CLUSTER, stampRecord } from "./solana.ts";
import { db, save, uid } from "./store.ts";

/**
 * "Deposits" a verified record into a candidate's account, like a bank posts a transaction.
 * The payload never holds the ID number, phone, email or address: only what was verified, by whom, and when.
 * Its sha256 hash is written to Solana, so anyone can later prove the record was not changed.
 */
export async function deposit(
  c: Candidate,
  kind: RecordKind,
  label: string,
  details: Record<string, string | number | boolean>,
): Promise<ChainRecord> {
  const { agency, recruiter } = db();
  const at = new Date().toISOString();
  const payload = {
    kraaiId: c.kraaiId,
    kind,
    agency: agency.name,
    verifiedBy: recruiter.code,
    at,
    ...details,
  };
  const r: ChainRecord = {
    id: uid("rec"),
    kind,
    label,
    payload,
    hash: sha256(payload),
    signedBy: `${recruiter.name.split(" ")[0]} ${recruiter.name.split(" ")[1]?.[0] ?? ""}. · ${recruiter.code}`,
    at,
    status: "queued",
    cluster: CLUSTER,
  };
  c.records.unshift(r);
  save();
  await stamp(c, r);
  return r;
}

const STAMP_TIMEOUT_MS = 20_000;

/** Tries to write a record to Solana. Leaves it "queued" with the reason if the network is unreachable. */
export async function stamp(c: Candidate, r: ChainRecord): Promise<void> {
  if (!r.hash) {
    // Seed records are created without a payload; give them one now.
    r.payload = { kraaiId: c.kraaiId, kind: r.kind, label: r.label, agency: db().agency.name, at: r.at };
    r.hash = sha256(r.payload);
  }
  try {
    const sig = await Promise.race([
      stampRecord(r.kind, c.kraaiId, r.hash),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("Solana did not answer in time")), STAMP_TIMEOUT_MS)),
    ]);
    r.signature = sig;
    r.status = "confirmed";
    r.error = undefined;
  } catch (e) {
    r.status = "queued";
    r.error = e instanceof Error ? e.message.slice(0, 200) : String(e);
  }
  save();
}

export async function stampQueued(c: Candidate): Promise<number> {
  let done = 0;
  for (const r of c.records.filter((x) => x.status !== "confirmed")) {
    await stamp(c, r);
    if (r.status === "confirmed") done++;
    else break; // network is down; no point trying the rest
  }
  return done;
}

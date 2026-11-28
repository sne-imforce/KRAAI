import { createHash } from "node:crypto";

/** Stable JSON: keys sorted, so the same record always gives the same hash. */
export function canonical(payload: Record<string, unknown>): string {
  const keys = Object.keys(payload).sort();
  return JSON.stringify(Object.fromEntries(keys.map((k) => [k, payload[k]])));
}

export function sha256(payload: Record<string, unknown>): string {
  return createHash("sha256").update(canonical(payload)).digest("hex");
}

/** The memo written to Solana. Only the hash and public labels go on-chain, never personal data. */
export function memoFor(kind: string, kraaiId: string, hash: string): string {
  return `KRAAI|v1|${kind}|${kraaiId}|sha256:${hash}`;
}

export function parseMemo(memo: string): { kind: string; kraaiId: string; hash: string } | null {
  // Memo logs may be wrapped like: Program log: Memo (len 98): "KRAAI|v1|..."
  const m = memo.match(/KRAAI\|v1\|([a-z-]+)\|([A-Z0-9-]+)\|sha256:([0-9a-f]{64})/);
  return m ? { kind: m[1], kraaiId: m[2], hash: m[3] } : null;
}

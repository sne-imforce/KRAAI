import "server-only";
import fs from "node:fs";
import path from "node:path";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import { memoFor, parseMemo } from "./hash.ts";

// Verified records are stamped on Solana with the SPL Memo program.
// No custom program to deploy, and anyone can read the record on Solana Explorer.
export const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
export const CLUSTER = (process.env.SOLANA_CLUSTER as "devnet" | "mainnet-beta") || "devnet";

export function rpcUrl(): string {
  return process.env.SOLANA_RPC_URL || (CLUSTER === "devnet" ? "https://api.devnet.solana.com" : "https://api.mainnet-beta.solana.com");
}

export function rpcLabel(): string {
  const url = rpcUrl();
  if (url.includes("quiknode") || url.includes("quicknode")) return "QuickNode";
  if (url.includes("solana.com")) return "public RPC";
  return "custom RPC";
}

let conn: Connection | null = null;
export function connection(): Connection {
  if (!conn) conn = new Connection(rpcUrl(), "confirmed");
  return conn;
}

function dataDir(): string {
  return process.env.KRAAI_DATA_DIR || path.join(process.cwd(), ".data");
}

let signer: Keypair | null = null;
/** The KRAAI signer that stamps records. In production each agency would sign with its own key. */
export function kraaiSigner(): Keypair {
  if (signer) return signer;
  const fromEnv = process.env.KRAAI_SIGNER_SECRET_KEY;
  if (fromEnv) {
    signer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fromEnv)));
    return signer;
  }
  const file = path.join(dataDir(), "signer.json");
  if (fs.existsSync(file)) {
    signer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(file, "utf8"))));
  } else {
    signer = Keypair.generate();
    fs.mkdirSync(dataDir(), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(Array.from(signer.secretKey)), { mode: 0o600 });
  }
  return signer;
}

export function explorerTx(sig: string): string {
  return `https://explorer.solana.com/tx/${sig}${CLUSTER === "devnet" ? "?cluster=devnet" : ""}`;
}
export function explorerAddress(addr: string): string {
  return `https://explorer.solana.com/address/${addr}${CLUSTER === "devnet" ? "?cluster=devnet" : ""}`;
}

async function ensureFunded(kp: Keypair): Promise<void> {
  const c = connection();
  const bal = await c.getBalance(kp.publicKey);
  if (bal >= 0.002 * LAMPORTS_PER_SOL || CLUSTER !== "devnet") return;
  const sig = await c.requestAirdrop(kp.publicKey, LAMPORTS_PER_SOL);
  const bh = await c.getLatestBlockhash();
  await c.confirmTransaction({ signature: sig, ...bh }, "confirmed");
}

/** Writes the record's hash to Solana. Returns the transaction signature. */
export async function stampRecord(kind: string, kraaiId: string, hash: string): Promise<string> {
  const kp = kraaiSigner();
  await ensureFunded(kp);
  const ix = new TransactionInstruction({
    keys: [{ pubkey: kp.publicKey, isSigner: true, isWritable: false }],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(memoFor(kind, kraaiId, hash), "utf8"),
  });
  const tx = new Transaction().add(ix);
  return sendAndConfirmTransaction(connection(), tx, [kp], { commitment: "confirmed" });
}

/** Reads a stamped record back from Solana, for the public checker. */
export async function readStamp(signature: string): Promise<
  { ok: true; hash: string; kind: string; kraaiId: string; signer: string; slot: number; blockTime: number | null } | { ok: false; error: string }
> {
  try {
    const tx = await connection().getTransaction(signature, { maxSupportedTransactionVersion: 0, commitment: "confirmed" });
    if (!tx) return { ok: false, error: "Transaction not found on Solana" };
    const logs = tx.meta?.logMessages ?? [];
    const parsed = logs.map(parseMemo).find(Boolean);
    if (!parsed) return { ok: false, error: "No KRAAI memo in this transaction" };
    const keys = tx.transaction.message.getAccountKeys();
    return { ok: true, ...parsed, signer: keys.get(0)?.toBase58() ?? "", slot: tx.slot, blockTime: tx.blockTime ?? null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

let healthCache: { at: number; v: { ok: boolean; ms: number; slot?: number } } | null = null;
export async function networkHealth(): Promise<{ ok: boolean; ms: number; slot?: number }> {
  if (healthCache && Date.now() - healthCache.at < 30_000) return healthCache.v;
  const v = await checkHealth();
  healthCache = { at: Date.now(), v };
  return v;
}

async function checkHealth(): Promise<{ ok: boolean; ms: number; slot?: number }> {
  const t = Date.now();
  try {
    const slot = await Promise.race([
      connection().getSlot(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500)),
    ]);
    return { ok: true, ms: Date.now() - t, slot };
  } catch {
    return { ok: false, ms: Date.now() - t };
  }
}

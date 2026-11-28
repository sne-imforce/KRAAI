import "server-only";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Db } from "./types.ts";
import { seed } from "./seed.ts";

// A tiny JSON-file database, good enough for a hackathon demo on one server.
// Swap for Supabase (a Dev3pack sponsor) in production.

function dataDir(): string {
  return process.env.KRAAI_DATA_DIR || path.join(process.cwd(), ".data");
}
const file = () => path.join(dataDir(), "db.json");

const g = globalThis as unknown as { __kraaiDb?: Db };

export function db(): Db {
  if (g.__kraaiDb) return g.__kraaiDb;
  try {
    g.__kraaiDb = JSON.parse(fs.readFileSync(file(), "utf8")) as Db;
  } catch {
    g.__kraaiDb = seed();
    save();
  }
  return g.__kraaiDb!;
}

export function save(): void {
  if (!g.__kraaiDb) return;
  try {
    fs.mkdirSync(dataDir(), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(g.__kraaiDb, null, 1));
  } catch {
    // Read-only filesystems (some serverless hosts) keep the data in memory only.
  }
}

export function resetDemo(): void {
  g.__kraaiDb = seed();
  save();
}

export const uid = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;

export function candidate(id: string) {
  return db().candidates.find((c) => c.id === id);
}
export function candidateByKraaiId(kraaiId: string) {
  return db().candidates.find((c) => c.kraaiId.toLowerCase() === kraaiId.toLowerCase());
}
export function role(id: string) {
  return db().roles.find((r) => r.id === id);
}
export function course(id: string) {
  return db().courses.find((c) => c.id === id);
}

export function newKraaiId(idNumber: string): string {
  const yymm = idNumber.slice(0, 4) || String(Math.floor(1000 + Math.random() * 9000));
  let id: string;
  do {
    id = `KR-${yymm}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  } while (candidateByKraaiId(id));
  return id;
}

export function logActivity(text: string, sub: string, icon: Db["activity"][number]["icon"]) {
  db().activity.unshift({ id: uid("ac"), at: new Date().toISOString(), text, sub, icon });
  db().activity = db().activity.slice(0, 40);
}

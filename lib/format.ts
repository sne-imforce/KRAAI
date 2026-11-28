export function initials(first: string, last: string): string {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2025-02" -> "Feb 2025", "present" -> "present" */
export function ym(v?: string): string {
  if (!v) return "";
  if (v === "present") return "present";
  const [y, m] = v.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : String(y);
}

export function prettyPhone(p: string): string {
  const m = p.match(/^\+27(\d{2})(\d{3})(\d{4})$/);
  return m ? `+27 ${m[1]} ${m[2]} ${m[3]}` : p;
}

/** Accepts "082 418 0637", "+27 82 418 0637", "27824180637" and returns "+27824180637". */
export function normalisePhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("27")) return `+${d}`;
  if (d.startsWith("0")) return `+27${d.slice(1)}`;
  return `+27${d}`;
}

/** Validates a South African ID number (13 digits, Luhn check digit). Returns the birth date if valid. */
export function checkSaId(id: string): { valid: boolean; birth?: string } {
  const d = id.replace(/\s/g, "");
  if (!/^\d{13}$/.test(d)) return { valid: false };
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    let n = Number(d[12 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  if (sum % 10 !== 0) return { valid: false };
  const yy = Number(d.slice(0, 2));
  const mm = Number(d.slice(2, 4));
  const dd = Number(d.slice(4, 6));
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return { valid: false };
  const year = yy + (yy > Number(String(new Date().getFullYear()).slice(2)) ? 1900 : 2000);
  return { valid: true, birth: `${dd} ${MONTHS[mm - 1]} ${year}` };
}

export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function sajTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg" });
}

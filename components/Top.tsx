import Link from "next/link";
import { Icon } from "./icons";
import { sajTime } from "@/lib/format";

export function Top({ crumbs }: { crumbs: { label: string; href?: string }[] }) {
  return (
    <header className="top">
      <div className="row gap8 muted" style={{ fontSize: 13 }}>
        {crumbs.map((c, i) => (
          <span key={i} className="row gap8">
            {i > 0 && <span className="dim">/</span>}
            {c.href ? <Link href={c.href}>{c.label}</Link> : <span style={{ color: "var(--bone)" }}>{c.label}</span>}
          </span>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <form action="/crm/candidates" className="search">
        <Icon name="search" size={16} />
        <input name="q" placeholder="Search candidates or KRAAI IDs…" style={{ border: 0, outline: "none", background: "transparent", flex: 1, fontSize: 13 }} />
      </form>
      <div className="net"><span className="dot" style={{ color: "var(--g)" }} />Branch open · {sajTime(new Date().toISOString())}</div>
    </header>
  );
}

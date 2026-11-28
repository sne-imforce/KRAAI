"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

type Item = { href: string; label: string; icon: string; ct?: string | number; match?: (p: string) => boolean };

export function CrmNav({ counts }: { counts: { candidates: number; pending: number; roles: number } }) {
  const p = usePathname();
  const groups: { label: string; items: Item[] }[] = [
    {
      label: "Branch",
      items: [
        { href: "/crm", label: "Dashboard", icon: "home", match: (x) => x === "/crm" },
        { href: "/crm/register", label: "Register candidate", icon: "plus" },
        { href: "/crm/candidates", label: "Candidates", icon: "users", ct: counts.candidates.toLocaleString("en-ZA") },
        { href: "/crm/approvals", label: "Approvals queue", icon: "shield", ct: counts.pending || undefined },
      ],
    },
    {
      label: "Recruitment",
      items: [
        { href: "/crm/roles", label: "Roles & pipelines", icon: "brief", ct: counts.roles },
        { href: "/crm/records", label: "On-chain records", icon: "link" },
      ],
    },
    {
      label: "Public",
      items: [
        { href: "/verify", label: "Record checker", icon: "search" },
        { href: "/m", label: "Candidate app", icon: "send" },
      ],
    },
  ];
  return (
    <>
      {groups.map((g) => (
        <div key={g.label} className="col" style={{ gap: 4 }}>
          <div className="navlabel">{g.label}</div>
          {g.items.map((it) => {
            const on = it.match ? it.match(p) : p.startsWith(it.href);
            return (
              <Link key={it.href} href={it.href} className={`nav ${on ? "on" : ""}`}>
                <Icon name={it.icon} />
                <span>{it.label}</span>
                {it.ct ? <span className="ct">{it.ct}</span> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

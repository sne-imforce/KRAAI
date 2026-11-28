"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const TABS = [
  { href: "/m", label: "Home", icon: "home" },
  { href: "/m/jobs", label: "Jobs", icon: "brief" },
  { href: "/m/applied", label: "Applied", icon: "doc" },
  { href: "/m/learn", label: "Learn", icon: "chart" },
  { href: "/m/me", label: "Me", icon: "users" },
];

export function MobileTabs() {
  const p = usePathname();
  return (
    <nav className="m-tabs">
      {TABS.map((t) => {
        const on = t.href === "/m" ? p === "/m" : p.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={`m-tab ${on ? "on" : ""}`}>
            <Icon name={t.icon} size={22} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeToggle } from "../../motion";
import { Wordmark } from "../../site-chrome";
import { Icon, PrototypeNotice, type IconName } from "./ui";
import type { Role } from "../_data/types";
import { BASE } from "./routes";

// The two interfaces share a shell but not their navigation: reasoning never appears for patients.
const NAV: Record<Role, [string, string, IconName][]> = {
  patient: [["", "Overview", "overview"], ["/records", "Medical records", "records"], ["/graph", "Health map", "graph"]],
  doctor: [["", "Patient overview", "overview"], ["/records", "Records", "records"], ["/graph", "Knowledge graph", "graph"], ["/reasoning", "Clinical reasoning", "reasoning"]],
};

export function AppShell({ role, patient, clinician, children }: { role: Role; patient: { name: string; recordNumber: string }; clinician: string; children: ReactNode }) {
  const pathname = usePathname();
  const base = BASE[role];
  return <div className={`app-shell role-${role}`}>
    <aside className="side">
      <div className="side-top"><Wordmark /><ThemeToggle /></div>
      <div className="side-context">
        <p className="label">{role === "patient" ? "Patient view" : "Clinician view"}</p>
        <p className="side-name">{role === "patient" ? patient.name : clinician}</p>
        <p className="side-meta">{role === "patient" ? `Record ${patient.recordNumber}` : <>Selected patient: <span>{patient.name}</span></>}</p>
      </div>
      <nav className="side-nav" aria-label={role === "patient" ? "Patient navigation" : "Clinician navigation"}>
        {NAV[role].map(([path, label, icon]) => {
          const href = base + path;
          const active = path === "" ? pathname === base : pathname.startsWith(href);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined}><Icon name={icon} />{label}</Link>;
        })}
      </nav>
      <div className="side-foot">
        <p>Synthetic example data. Not for clinical use.</p>
        <Link href="/demo"><Icon name="exit" size={16} />Switch view</Link>
      </div>
    </aside>
    <main className="app-main" id="main"><PrototypeNotice role={role} />{children}</main>
  </div>;
}

import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "../../site-chrome";
import type { NodeType, RecordKind } from "../_data/types";

const ICONS = {
  overview: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  records: "M6 3h9l4 4v14H6V3Zm8 0v5h5M9 12h7M9 16h5",
  graph: "M6 7a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M17 18a2 2 0 1 0 0-.01M7.8 7.5l8.4-1.8M7.6 8.3l7.9 8.6M18 7.1l-.8 8.8",
  reasoning: "M5 4v6a4 4 0 0 0 4 4h6M15 10l4 4-4 4M5 20v-2",
  calendar: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5",
  source: "M6 3h9l4 4v14H6V3Zm8 0v5h5M9 13h7M9 17h4",
  alert: "M12 4 2.5 20h19L12 4Zm0 6v4m0 3v.01",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5v-5m0-3v-.01",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  back: "M20 12H4m6-6-6 6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  check: "m5 12 4.5 4.5L19 7",
  exit: "M14 4h6v16h-6M10 8l-4 4 4 4M6 12h10",
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;
}

export { Arrow };

/** Repeated on every screen: nothing here is a real record or a real model output. */
export function PrototypeNotice({ role }: { role: "patient" | "doctor" }) {
  return <p className="prototype-notice"><span className="example-label"><span /> Prototype</span><span>Synthetic patient record{role === "doctor" ? " · Simulated outputs" : ""} · Not for clinical use</span></p>;
}

export function PageHeader({ label, title, children, aside }: { label: string; title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return <header className="page-header">
    <div><p className="label">{label}</p><h1>{title}</h1>{children && <div className="page-lead">{children}</div>}</div>
    {aside && <div className="page-aside">{aside}</div>}
  </header>;
}

export function Card({ title, label, action, className = "", children }: { title?: ReactNode; label?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return <section className={`card ${className}`}>
    {(title || label || action) && <div className="card-head">
      <div>{label && <p className="visual-label">{label}</p>}{title && <h2>{title}</h2>}</div>
      {action}
    </div>}
    {children}
  </section>;
}

export function CardLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="card-link" href={href}>{children}<Arrow /></Link>;
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "amber" | "iris" | "high" | "low"; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

/** Marks simulated clinical outputs wherever they appear. */
export function SimulatedBadge({ children = "Simulated" }: { children?: ReactNode }) {
  return <span className="badge badge-simulated"><Icon name="info" size={12} />{children}</span>;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="state" role="status"><p className="state-title">{title}</p>{children && <p>{children}</p>}{action}</div>;
}

export function ErrorState({ title = "This view could not be loaded.", children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="state state-error" role="alert"><Icon name="alert" /><p className="state-title">{title}</p>{children && <p>{children}</p>}{action}</div>;
}

export function Skeleton({ lines = 3, block = false }: { lines?: number; block?: boolean }) {
  return <div className="skeleton" aria-hidden="true">{block && <span className="skeleton-block" />}{Array.from({ length: lines }, (_, i) => <span key={i} style={{ width: `${92 - i * 14}%` }} />)}</div>;
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return <div className="loading-state" role="status" aria-live="polite"><span className="visually-hidden">{label}…</span><Skeleton lines={2} /><div className="loading-grid"><Skeleton lines={4} block /><Skeleton lines={4} block /><Skeleton lines={4} block /></div></div>;
}

export const KIND_LABEL: Record<RecordKind, string> = { diagnosis: "Diagnosis", medication: "Medication", lab: "Lab result", visit: "Visit" };
export const SECTION_LABEL: Record<RecordKind, string> = { diagnosis: "Diagnoses", medication: "Medications", lab: "Lab results", visit: "Visits" };

export const NODE_TYPE_LABEL: Record<NodeType, string> = { condition: "Condition", symptom: "Symptom", medication: "Medication", finding: "Lab or exam finding", event: "Clinical event" };

/** Shape per node type, so identity never depends on color alone. */
export function NodeGlyph({ type, size = 12, dashed = false }: { type: NodeType; size?: number; dashed?: boolean }) {
  const s = size;
  const c = s / 2;
  const common = { className: `glyph glyph-${type}${dashed ? " is-knowledge" : ""}` };
  return <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-hidden="true">
    {type === "condition" && <circle cx={c} cy={c} r={c - 1.5} {...common} />}
    {type === "medication" && <rect x={1.5} y={1.5} width={s - 3} height={s - 3} rx={s / 4} {...common} />}
    {type === "finding" && <path d={`M${c} 1 L${s - 1} ${c} L${c} ${s - 1} L1 ${c}Z`} {...common} />}
    {type === "symptom" && <path d={`M${c} 1.5 L${s - 1.5} ${s - 1.5} L1.5 ${s - 1.5}Z`} {...common} />}
    {type === "event" && <rect x={2} y={2} width={s - 4} height={s - 4} {...common} />}
  </svg>;
}

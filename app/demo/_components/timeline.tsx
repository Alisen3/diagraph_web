"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "../_data/format";
import type { TimelineEvent, TimelineKind } from "../_data/types";
import { EmptyState } from "./ui";

const KINDS: [TimelineKind | "all", string][] = [["all", "All"], ["visit", "Visits"], ["diagnosis", "Diagnoses"], ["medication", "Medications"], ["lab", "Lab results"]];
const SINGULAR: Record<TimelineKind, string> = { visit: "Visit", diagnosis: "Diagnosis", medication: "Medication", lab: "Lab results" };

/** Dated events newest first, grouped by year, each linking to the record behind it. */
export function Timeline({ events, base, limit, filters = false, flagLabel = "Outside reference range" }: { events: TimelineEvent[]; base: string; limit?: number; filters?: boolean; flagLabel?: string }) {
  const [kind, setKind] = useState<TimelineKind | "all">("all");
  const [expanded, setExpanded] = useState(false);
  const matching = kind === "all" ? events : events.filter((e) => e.kind === kind);
  const shown = limit && !expanded ? matching.slice(0, limit) : matching;
  const years = [...new Set(shown.map((e) => e.date.slice(0, 4)))];
  return <div className="timeline">
    {filters && <div className="chips" role="group" aria-label="Filter timeline">
      {KINDS.map(([k, label]) => {
        const count = k === "all" ? events.length : events.filter((e) => e.kind === k).length;
        return <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => { setKind(k); setExpanded(false); }}>{label}<span>{count}</span></button>;
      })}
    </div>}
    {shown.length === 0 ? <EmptyState title="No events of this type">Choose another filter to see the rest of the history.</EmptyState> :
      years.map((year) => <section key={year} className="timeline-year" aria-label={year}>
        <h3>{year}</h3>
        <ol>{shown.filter((e) => e.date.startsWith(year)).map((e) => <li key={e.id} className={`timeline-item kind-${e.kind}`}>
          <span className="timeline-marker" aria-hidden="true" />
          <div className="timeline-body">
            <p className="timeline-meta"><time dateTime={e.date}>{formatDate(e.date)}</time><span>{SINGULAR[e.kind]}</span>{e.flagged && <span className="timeline-flag">{flagLabel}</span>}</p>
            <Link className="timeline-title" href={`${base}/records?record=${e.recordId}`}>{e.title}</Link>
            <p className="timeline-detail">{e.detail}</p>
          </div>
        </li>)}</ol>
      </section>)}
    {limit !== undefined && matching.length > limit && <button type="button" className="ghost show-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? "Show fewer events" : `Show all ${matching.length} events`}
    </button>}
  </div>;
}

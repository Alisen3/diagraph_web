"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { formatDate, labFlag, latest, withUnit } from "../_data/format";
import type { Finding, LabSeries, MedicalRecord, RecordKind, Role, SourceDocument } from "../_data/types";
import { TrendChart } from "./trend-chart";
import { Arrow, Badge, EmptyState, Icon, KIND_LABEL, SECTION_LABEL } from "./ui";
import { useQueryState } from "./use-query-state";

const SECTIONS: RecordKind[] = ["diagnosis", "medication", "lab", "visit"];
const isSection = (value: string | null): value is RecordKind => SECTIONS.includes(value as RecordKind);

/** Patient-facing title where one exists; clinical title otherwise. */
function titleFor(record: MedicalRecord, role: Role) {
  if (role === "patient" && (record.kind === "diagnosis" || record.kind === "lab")) return record.patientTitle;
  return record.title;
}

function recordDate(record: MedicalRecord) {
  if (record.kind === "diagnosis") return record.onset;
  if (record.kind === "medication") return record.started;
  if (record.kind === "lab") return latest(record).date;
  return record.date;
}

interface BrowserProps {
  role: Role;
  base: string;
  records: MedicalRecord[];
  sources: SourceDocument[];
  findings: Finding[];
  graphNodeIds: string[];
}

export function RecordBrowser({ role, base, records, sources, findings, graphNodeIds }: BrowserProps) {
  const [params, setParams] = useQueryState();
  const [query, setQuery] = useState("");
  const recordId = params.get("record");
  const selected = recordId ? records.find((r) => r.id === recordId) : undefined;
  const sectionParam = params.get("section");
  const section: RecordKind = selected?.kind ?? (isSection(sectionParam) ? sectionParam : "diagnosis");

  const q = query.trim().toLowerCase();
  const inSection = records.filter((r) => r.kind === section);
  if (section === "visit") inSection.sort((a, b) => recordDate(b).localeCompare(recordDate(a)));
  const listed = q ? inSection.filter((r) => `${r.title} ${titleFor(r, role)} ${role === "doctor" ? r.clinical : r.plain}`.toLowerCase().includes(q)) : inSection;

  const choose = (event: MouseEvent, changes: Record<string, string | null>) => {
    // keep modified clicks (new tab, new window) working as ordinary links
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setParams(changes);
  };

  return <div className={`records${recordId ? " has-selection" : ""}`}>
    <div className="records-list">
      <nav className="tabs" aria-label="Record sections">
        {SECTIONS.map((kind) => <a key={kind} aria-current={section === kind ? "true" : undefined} href={`?section=${kind}`}
          onClick={(e) => { setQuery(""); choose(e, { section: kind, record: null }); }}>
          {SECTION_LABEL[kind]}<span>{records.filter((r) => r.kind === kind).length}</span>
        </a>)}
      </nav>
      <label className="search"><Icon name="search" size={16} /><span className="visually-hidden">Search {SECTION_LABEL[section].toLowerCase()}</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${SECTION_LABEL[section].toLowerCase()}`} />
      </label>
      {listed.length === 0
        ? <EmptyState title="No matching records" action={<button type="button" className="ghost" onClick={() => setQuery("")}>Clear search</button>}>Nothing in {SECTION_LABEL[section].toLowerCase()} matches “{query.trim()}”.</EmptyState>
        : <ul className="record-items" aria-label={SECTION_LABEL[section]}>
          {listed.map((r) => <li key={r.id}>
            <a href={`?record=${r.id}`} aria-current={r.id === recordId ? "true" : undefined} onClick={(e) => choose(e, { record: r.id, section: null })}>
              <RecordSummary record={r} role={role} />
            </a>
          </li>)}
        </ul>}
    </div>
    <div className="records-detail">
      {!recordId && <EmptyState title="Select a record">Choose an item from {SECTION_LABEL[section].toLowerCase()} to see its details and where it came from.</EmptyState>}
      {recordId && !selected && <EmptyState title="Record not found" action={<a className="text-link" href={`?section=${section}`} onClick={(e) => choose(e, { record: null })}>Back to records <Arrow /></a>}>
        There is no record with the reference “{recordId}” in this example.
      </EmptyState>}
      {selected && <RecordDetail key={selected.id} record={selected} role={role} base={base} records={records} sources={sources} findings={findings} inGraph={graphNodeIds.includes(selected.id)}
        onBack={(e) => choose(e, { record: null, section: selected.kind })} onOpen={(e, id) => choose(e, { record: id, section: null })} />}
    </div>
  </div>;
}

function RecordSummary({ record, role }: { record: MedicalRecord; role: Role }) {
  let meta: string;
  let badge: ReactNode = null;
  if (record.kind === "diagnosis") meta = `Since ${formatDate(record.onset, "month")}${role === "doctor" ? ` · ICD-10 ${record.code}` : ""}`;
  else if (record.kind === "medication") meta = `${record.dose} · ${record.frequency}`;
  else if (record.kind === "lab") {
    const last = latest(record);
    const flag = labFlag(record, last);
    meta = `${withUnit(record, last.value)} · ${formatDate(last.date)}`;
    if (flag) badge = <Badge tone={flag}>{flag === "high" ? "Above range" : "Below range"}</Badge>;
  } else meta = `${formatDate(record.date)} · ${record.type}`;
  return <><span className="record-item-title">{titleFor(record, role)}</span><span className="record-item-meta">{meta}{badge}</span></>;
}

interface DetailProps {
  record: MedicalRecord;
  role: Role;
  base: string;
  records: MedicalRecord[];
  sources: SourceDocument[];
  findings: Finding[];
  inGraph: boolean;
  onBack: (e: MouseEvent) => void;
  onOpen: (e: MouseEvent, id: string) => void;
}

function RecordDetail({ record, role, base, records, sources, findings, inGraph, onBack, onOpen }: DetailProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const doctor = role === "doctor";
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 900px)").matches) heading.current?.closest(".records-detail")?.scrollIntoView({ block: "start" });
  }, []);
  const byId = (id: string) => records.find((r) => r.id === id);
  const recordLink = (id: string) => {
    const target = byId(id);
    return target ? <a key={id} href={`?record=${id}`} onClick={(e) => onOpen(e, id)}>{titleFor(target, role)}</a> : null;
  };
  const docs = sources.filter((s) => record.sourceIds.includes(s.id)).sort((a, b) => b.date.localeCompare(a.date));

  return <article className="record-detail swap" aria-labelledby="record-title">
    <a className="back-link" href={`?section=${record.kind}`} onClick={onBack}><Icon name="back" size={16} />All {SECTION_LABEL[record.kind].toLowerCase()}</a>
    <p className="visual-label">{KIND_LABEL[record.kind]}</p>
    <h2 id="record-title" ref={heading} tabIndex={-1}>{titleFor(record, role)}</h2>
    <p className="record-text">{doctor ? record.clinical : record.plain}</p>

    {record.kind === "diagnosis" && <dl className="facts">
      <div><dt>Status</dt><dd>{record.status}</dd></div>
      <div><dt>Since</dt><dd>{formatDate(record.onset)}</dd></div>
      <div><dt>Diagnosed at</dt><dd>{recordLink(record.visitId)}</dd></div>
      {doctor && <div><dt>ICD-10</dt><dd>{record.code} · {record.codeDisplay}</dd></div>}
      <div><dt>{doctor ? "Treatment" : "Medications"}</dt><dd className="link-list">{records.filter((r) => r.kind === "medication" && r.forDiagnosisId === record.id).map((r) => recordLink(r.id))}</dd></div>
      <div><dt>{doctor ? "Monitoring" : "Followed with"}</dt><dd className="link-list">{records.filter((r) => r.kind === "lab" && r.followsDiagnosisId === record.id).map((r) => recordLink(r.id))}</dd></div>
    </dl>}

    {record.kind === "medication" && <>
      <dl className="facts">
        <div><dt>Dose</dt><dd>{record.dose}</dd></div>
        <div><dt>{doctor ? "Frequency" : "How to take"}</dt><dd>{record.frequency}</dd></div>
        <div><dt>Started</dt><dd>{formatDate(record.started)}</dd></div>
        <div><dt>Prescribed for</dt><dd>{recordLink(record.forDiagnosisId)}</dd></div>
      </dl>
      <h3>Dose history</h3>
      <ol className="history">{record.history.map((h) => <li key={h.date}><time dateTime={h.date}>{formatDate(h.date)}</time><span>{h.change}</span></li>)}</ol>
    </>}

    {record.kind === "lab" && <LabDetail lab={record} role={role} />}

    {record.kind === "visit" && <>
      <dl className="facts">
        <div><dt>Date</dt><dd>{formatDate(record.date)}</dd></div>
        <div><dt>Type</dt><dd>{record.type}</dd></div>
        <div><dt>Clinician</dt><dd>{record.clinician}</dd></div>
        <div><dt>Plan</dt><dd>{record.plan}</dd></div>
      </dl>
      {record.findingIds.length > 0 && <>
        <h3>{doctor ? "Findings recorded" : "What was noted"}</h3>
        <ul className="finding-list">{findings.filter((f) => record.findingIds.includes(f.id)).map((f) => <li key={f.id}>
          <strong>{doctor ? f.label : f.patientLabel}</strong><span>{doctor ? f.clinical : f.plain}</span>
        </li>)}</ul>
      </>}
    </>}

    <h3>{doctor ? "Source documents" : "Where this comes from"}</h3>
    <ul className="sources">{docs.map((doc) => <SourceCard key={doc.id} doc={doc} />)}</ul>

    {inGraph && <Link className="text-link" href={`${base}/graph?node=${record.id}`}>{doctor ? "Open in knowledge graph" : "See it in your health map"} <Arrow /></Link>}
  </article>;
}

function LabDetail({ lab, role }: { lab: LabSeries; role: Role }) {
  const rows = [...lab.results].reverse();
  return <>
    <TrendChart lab={lab} title={role === "doctor" ? lab.title : lab.patientTitle} />
    <table className="data-table">
      <caption className="visually-hidden">All {lab.title} results</caption>
      <thead><tr><th scope="col">Date</th><th scope="col">Result</th><th scope="col">Reference</th></tr></thead>
      <tbody>{rows.map((r) => {
        const flag = labFlag(lab, r);
        return <tr key={r.date}><td>{formatDate(r.date)}</td><td>{withUnit(lab, r.value)}{flag && <Badge tone={flag}>{flag === "high" ? "Above" : "Below"}</Badge>}</td><td>{lab.range}</td></tr>;
      })}</tbody>
    </table>
    {role === "patient" && rows.some((r) => labFlag(lab, r)) && <p className="note">A result outside the lab’s reference range is not a diagnosis on its own. Your doctor can explain what it means for you.</p>}
    {role === "doctor" && lab.loinc && <p className="note">LOINC {lab.loinc}</p>}
  </>;
}

export function SourceCard({ doc }: { doc: SourceDocument }) {
  const [open, setOpen] = useState(false);
  return <li className="source-card">
    <div className="source-head">
      <Icon name="source" />
      <div><strong>{doc.kind}</strong><span>{formatDate(doc.date)} · {doc.author}{doc.author !== doc.facility ? ` · ${doc.facility}` : ""}</span></div>
      <button type="button" className="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide text" : "View source"}</button>
    </div>
    {open && <div className="source-text swap">
      <p className="source-id">Synthetic document {doc.id.replace("src-", "").toUpperCase()} · {doc.language}</p>
      <blockquote lang={doc.language === "Turkish" ? "tr" : "en"}>{doc.text}</blockquote>
      {doc.translation && <><p className="source-id">English translation, written by hand for this example</p><blockquote>{doc.translation}</blockquote></>}
    </div>}
  </li>;
}

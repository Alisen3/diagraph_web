"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "../_data/format";
import type { EvidenceItem, GraphNode, Hypothesis, Reasoning, SourceDocument } from "../_data/types";
import { Arrow, Badge, Card, Icon, NodeGlyph, SimulatedBadge } from "./ui";

type Review = "open" | "consider" | "set-aside";
const REVIEW_LABEL: Record<Review, string> = { open: "Not reviewed", consider: "Keep under consideration", "set-aside": "Set aside" };

interface Props {
  reasoning: Reasoning;
  nodes: GraphNode[];
  sources: SourceDocument[];
  base: string;
}

export function ReasoningView({ reasoning, nodes, sources, base }: Props) {
  const [active, setActive] = useState(reasoning.hypotheses[0].id);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [plan, setPlan] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const hypothesis = reasoning.hypotheses.find((h) => h.id === active)!;
  const title = (id: string) => reasoning.hypotheses.find((h) => h.id === id)?.title ?? id;

  return <div className="reasoning">
    <div className="reasoning-banner" role="note">
      <Icon name="info" />
      <div><strong>Simulated diagnostic reasoning.</strong> This page is a hand-written example of what DiaGraph could show. No model produced it, it contains no probabilities, and nothing here is a diagnosis. The treating clinician reviews the evidence and makes every decision.</div>
    </div>

    <Card label="Clinical question" className="question-card">
      <p className="question">{reasoning.question}</p>
      <ul className="key-findings">{reasoning.findings.map((f) => <li key={f.text}><Evidence item={f} byId={byId} sources={sources} base={base} /></li>)}</ul>
    </Card>

    <section className="hypotheses" aria-labelledby="hypotheses-title">
      <div className="section-title"><h2 id="hypotheses-title">Possible explanations</h2><SimulatedBadge>Simulated, ordered by supporting evidence</SimulatedBadge></div>
      <div className="hypothesis-layout">
        <ol className="hypothesis-list">{reasoning.hypotheses.map((h, i) => <li key={h.id}>
          <button type="button" aria-pressed={h.id === active} onClick={() => setActive(h.id)}>
            <span className="hypothesis-index">0{i + 1}</span>
            <span className="hypothesis-name">{h.title}</span>
            <span className="hypothesis-support">{h.support}</span>
            <span className="hypothesis-counts">{h.supporting.length} supporting · {h.against.length} against · {h.missing.length} missing</span>
            {reviews[h.id] && reviews[h.id] !== "open" && <span className="hypothesis-review"><Icon name="check" size={14} />{REVIEW_LABEL[reviews[h.id]]}</span>}
          </button>
        </li>)}</ol>
        <HypothesisDetail key={hypothesis.id} hypothesis={hypothesis} byId={byId} sources={sources} base={base}
          review={reviews[hypothesis.id] ?? "open"} onReview={(r) => setReviews({ ...reviews, [hypothesis.id]: r })} />
      </div>
    </section>

    <section aria-labelledby="investigations-title">
      <div className="section-title"><h2 id="investigations-title">Suggested next investigations</h2><SimulatedBadge /></div>
      <ul className="investigations">{reasoning.investigations.map((inv) => {
        const added = plan.includes(inv.id);
        return <li key={inv.id} className={`card investigation${added ? " is-added" : ""}`}>
          <h3>{inv.title}</h3>
          <p>{inv.why}</p>
          <p className="distinguishes"><span className="visual-label">Helps distinguish</span>{inv.distinguishes.map((id) => <button key={id} type="button" className="tag" onClick={() => setActive(id)}>{title(id)}</button>)}</p>
          <button type="button" className={added ? "ghost plan-toggle" : "pill plan-toggle"} aria-pressed={added} onClick={() => setPlan(added ? plan.filter((p) => p !== inv.id) : [...plan, inv.id])}>
            {added ? <><Icon name="check" size={16} />Added to draft plan</> : "Add to draft plan"}
          </button>
        </li>;
      })}</ul>
    </section>

    <Card label="Clinician decision" title="Your assessment" className="decision-card">
      <p className="panel-text">DiaGraph would support, not replace, your judgment. Draft plan: {plan.length === 0 ? "nothing selected yet." : plan.map((id) => reasoning.investigations.find((i) => i.id === id)!.title).join("; ") + "."}</p>
      <label className="field"><span>Notes</span><textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Record your own assessment and plan." /></label>
      <p className="note">Prototype only: reviews, plan selections and notes stay on this page. Nothing is saved, ordered or sent.</p>
    </Card>
  </div>;
}

function Evidence({ item, byId, sources, base }: { item: EvidenceItem; byId: Map<string, GraphNode>; sources: SourceDocument[]; base: string }) {
  const node = item.nodeId ? byId.get(item.nodeId) : undefined;
  const docs = sources.filter((s) => item.sourceIds.includes(s.id));
  return <div className="evidence">
    <p>{node && <NodeGlyph type={node.type} dashed={node.layer === "knowledge"} />}{item.text}</p>
    {item.knowledge && <p className="evidence-knowledge"><span>Knowledge</span>{item.knowledge}</p>}
    <p className="evidence-meta">
      {docs.map((d) => <span key={d.id}>{d.kind} · {formatDate(d.date)}</span>)}
      {node?.recordId && <Link href={`${base}/records?record=${node.recordId}`}>Record</Link>}
      {node && <Link href={`${base}/graph?node=${node.id}`}>Graph</Link>}
    </p>
  </div>;
}

function HypothesisDetail({ hypothesis: h, byId, sources, base, review, onReview }: { hypothesis: Hypothesis; byId: Map<string, GraphNode>; sources: SourceDocument[]; base: string; review: Review; onReview: (r: Review) => void }) {
  return <article className="card hypothesis-detail swap" aria-labelledby="hypothesis-title">
    <p className="visual-label">Simulated hypothesis · {h.support}</p>
    <h3 id="hypothesis-title">{h.title}</h3>
    <p className="panel-text">{h.summary}</p>

    <h4>Path through the graph</h4>
    <ol className="trace">{h.path.map((id) => {
      const n = byId.get(id);
      return n ? <li key={id}><Link href={`${base}/graph?node=${id}`} className={`trace-node layer-${n.layer}`}><NodeGlyph type={n.type} dashed={n.layer === "knowledge"} />{n.label}</Link></li> : null;
    })}</ol>

    <div className="evidence-columns">
      <div><h4>Supporting evidence</h4>{h.supporting.length ? <ul className="evidence-list">{h.supporting.map((e) => <li key={e.text}><Evidence item={e} byId={byId} sources={sources} base={base} /></li>)}</ul> : <p className="note">None recorded.</p>}</div>
      <div><h4>Against, or not explained</h4>{h.against.length ? <ul className="evidence-list">{h.against.map((e) => <li key={e.text}><Evidence item={e} byId={byId} sources={sources} base={base} /></li>)}</ul> : <p className="note">Nothing in the record argues against this.</p>}</div>
    </div>

    <h4>Missing information</h4>
    {h.missing.length ? <ul className="missing">{h.missing.map((m) => <li key={m}><Icon name="alert" size={14} />{m}</li>)}</ul> : <p className="note">No gaps identified for this explanation.</p>}

    <fieldset className="review">
      <legend>Your review</legend>
      {(Object.keys(REVIEW_LABEL) as Review[]).map((r) => <label key={r}><input type="radio" name={`review-${h.id}`} checked={review === r} onChange={() => onReview(r)} />{REVIEW_LABEL[r]}</label>)}
    </fieldset>
    <p className="evidence-meta"><Badge>Not saved</Badge><Link href={`${base}/graph?node=${h.path.find((id) => byId.get(id)?.layer === "knowledge") ?? h.path[0]}`}>Open this path in the knowledge graph <Arrow /></Link></p>
  </article>;
}

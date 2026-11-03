"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import { formatDate } from "../_data/format";
import type { EdgeBasis, Graph, GraphEdge, GraphNode, Layer, NodeType, Role, SourceDocument } from "../_data/types";
import { SourceCard } from "./record-browser";
import { Arrow, Badge, EmptyState, Icon, NODE_TYPE_LABEL, NodeGlyph, SimulatedBadge } from "./ui";
import { useQueryState } from "./use-query-state";

const TYPES: NodeType[] = ["condition", "symptom", "medication", "finding", "event"];
const BASIS_LABEL: Record<EdgeBasis, string> = { record: "From the record", knowledge: "General knowledge", mapping: "Simulated mapping" };

function Shape({ type }: { type: NodeType }) {
  if (type === "condition") return <circle r={13} />;
  if (type === "medication") return <rect x={-12} y={-12} width={24} height={24} rx={7} />;
  if (type === "finding") return <path d="M0 -15 L15 0 L0 15 L-15 0Z" />;
  if (type === "symptom") return <path d="M0 -14 L14 11 L-14 11Z" />;
  return <rect x={-11} y={-11} width={22} height={22} rx={2} />;
}

interface Props {
  graph: Graph;
  role: Role;
  base: string;
  sources: SourceDocument[];
  /** x position dividing record from knowledge, doctor view only. */
  divider?: number;
}

export function GraphView({ graph, role, base, sources, divider }: Props) {
  const doctor = role === "doctor";
  const [params, setParams] = useQueryState();
  const [hovered, setHovered] = useState<string | null>(null);
  const [hiddenTypes, setHiddenTypes] = useState<NodeType[]>([]);
  const [layers, setLayers] = useState<Record<Layer | "mapping", boolean>>({ patient: true, knowledge: true, mapping: true });

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const requested = params.get("node");
  const selected = requested ? byId.get(requested) ?? null : null;

  const visible = graph.nodes.filter((n) => !hiddenTypes.includes(n.type) && layers[n.layer]);
  const visibleIds = new Set(visible.map((n) => n.id));
  const edges = graph.edges.filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to) && (e.basis !== "mapping" || layers.mapping) && (e.basis !== "knowledge" || layers.knowledge));

  const focus = hovered ?? (selected && visibleIds.has(selected.id) ? selected.id : null);
  const touching = (e: GraphEdge, id: string | null) => id !== null && (e.from === id || e.to === id);
  const neighbours = new Set(focus ? edges.filter((e) => touching(e, focus)).flatMap((e) => [e.from, e.to]) : []);

  const select = (id: string | null) => setParams({ node: id }, "replace");
  // when the panel floats over the graph on smaller screens, Escape closes it from anywhere
  useEffect(() => {
    if (!selected) return;
    const close = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") setParams({ node: null }, "replace"); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [selected, setParams]);
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(selected?.id === id ? null : id); }
    if (e.key === "Escape") select(null);
  };
  const toggleType = (type: NodeType) => setHiddenTypes((h) => h.includes(type) ? h.filter((t) => t !== type) : [...h, type]);
  const filtered = hiddenTypes.length > 0 || !layers.patient || !layers.knowledge || !layers.mapping;
  const reset = () => { setHiddenTypes([]); setLayers({ patient: true, knowledge: true, mapping: true }); select(null); };

  return <div className={`graph-layout${doctor ? " is-wide" : ""}`}>
    <div className="graph-stage">
      <div className="graph-controls">
        <div className="chips" role="group" aria-label="Show node types">
          {TYPES.map((type) => <button key={type} type="button" className="chip" aria-pressed={!hiddenTypes.includes(type)} onClick={() => toggleType(type)}>
            <NodeGlyph type={type} />{NODE_TYPE_LABEL[type]}
          </button>)}
        </div>
        {doctor && <div className="chips" role="group" aria-label="Show layers">
          <button type="button" className="chip" aria-pressed={layers.patient} onClick={() => setLayers({ ...layers, patient: !layers.patient })}><span className="layer-key layer-patient" />Patient record</button>
          <button type="button" className="chip" aria-pressed={layers.knowledge} onClick={() => setLayers({ ...layers, knowledge: !layers.knowledge })}><span className="layer-key layer-knowledge" />Medical knowledge</button>
          <button type="button" className="chip" aria-pressed={layers.mapping} onClick={() => setLayers({ ...layers, mapping: !layers.mapping })}><span className="layer-key layer-mapping" />Simulated mappings</button>
        </div>}
        {filtered && <button type="button" className="ghost" onClick={reset}>Reset view</button>}
      </div>

      <div className="graph-canvas">
        {visible.length === 0 ? <EmptyState title="Nothing to show" action={<button type="button" className="ghost" onClick={reset}>Show everything</button>}>All node types are hidden. Turn a type back on to see the map.</EmptyState> :
          <svg viewBox={`0 0 ${graph.width} ${graph.height}`} style={{ minWidth: doctor ? 860 : 560 }} role="group" aria-label={doctor ? "Knowledge graph for the selected patient" : "Your health map"}
            onClick={(e) => { if (e.target === e.currentTarget) select(null); }}>
            {divider !== undefined && layers.knowledge && layers.patient && <g className="graph-regions" aria-hidden="true">
              <rect className="region-knowledge" x={divider} y={0} width={graph.width - divider} height={graph.height} />
              <line x1={divider} x2={divider} y1={0} y2={graph.height} />
              <text x={16} y={26}>Patient record</text>
              <text x={divider + 16} y={26}>General medical knowledge · illustrative</text>
            </g>}
            <g className="graph-edges">{edges.map((e) => {
              const a = byId.get(e.from)!, b = byId.get(e.to)!;
              const on = touching(e, focus);
              return <line key={e.id} className={`edge edge-${e.basis}${on ? " is-on" : focus ? " is-dim" : ""}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}</g>
            <g className="graph-nodes">{visible.map((n) => {
              const state = selected?.id === n.id ? " is-selected" : focus && !neighbours.has(n.id) && focus !== n.id ? " is-dim" : "";
              const count = edges.filter((e) => touching(e, n.id)).length;
              return <g key={n.id} className={`node node-${n.type} layer-${n.layer}${state}`} transform={`translate(${n.x} ${n.y})`}
                role="button" tabIndex={0} aria-pressed={selected?.id === n.id}
                aria-label={`${NODE_TYPE_LABEL[n.type]}${n.layer === "knowledge" ? ", general knowledge" : ""}: ${n.label}${n.meta ? `, ${n.meta}` : ""}. ${count} connection${count === 1 ? "" : "s"}.`}
                onClick={() => select(selected?.id === n.id ? null : n.id)} onKeyDown={(e) => onKey(e, n.id)}
                onMouseEnter={() => setHovered(n.id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(n.id)} onBlur={() => setHovered(null)}>
                <circle className="node-hit" r={24} />
                <circle className="node-ring" r={21} />
                <g className="node-shape"><Shape type={n.type} /></g>
                <text className="node-label" y={32}>{n.label}</text>
                {n.meta && <text className="node-meta" y={46}>{n.meta}</text>}
              </g>;
            })}</g>
            <g className="graph-edge-labels" aria-hidden="true">{focus && edges.filter((e) => touching(e, focus)).map((e) => {
              const a = byId.get(e.from)!, b = byId.get(e.to)!;
              return <text key={e.id} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6}>{e.label}</text>;
            })}</g>
          </svg>}
      </div>
      <p className="graph-hint">{doctor ? "Select a node to inspect its connections and evidence. Solid lines come from the record, dashed lines from general medical knowledge, dotted lines are simulated mappings." : "Select an item to see what it is and how it connects. This map only shows what is written in your record."}</p>
    </div>

    <aside className={`panel graph-panel${selected ? " has-selection" : ""}`} aria-live="polite">
      {selected ? <NodeDetail key={selected.id} node={selected} graph={graph} edges={edges} role={role} base={base} sources={sources} onSelect={select} onClose={() => select(null)} /> : <GraphIntro graph={graph} role={role} />}
      {requested && !selected && <p className="note">The item “{requested}” is not in this map.</p>}
    </aside>
  </div>;
}

function GraphIntro({ graph, role }: { graph: Graph; role: Role }) {
  const doctor = role === "doctor";
  const count = (layer: Layer) => graph.nodes.filter((n) => n.layer === layer).length;
  return <div className="swap">
    <p className="visual-label">{doctor ? "How to read this graph" : "How to read your map"}</p>
    <h2>{doctor ? "Record and knowledge, kept apart." : "Your record, connected."}</h2>
    <p className="panel-text">{doctor
      ? `${count("patient")} items come from this patient’s record. ${count("knowledge")} are general medical concepts, written by hand for this prototype to show how knowledge sources would connect.`
      : `${graph.nodes.length} items from your record, with ${graph.edges.length} connections between them. Each connection is written in one of your records.`}</p>
    <ul className="legend">
      {TYPES.map((t) => <li key={t}><NodeGlyph type={t} size={14} />{NODE_TYPE_LABEL[t]}</li>)}
      {doctor && <>
        <li><NodeGlyph type="condition" size={14} dashed />Dashed outline: general knowledge</li>
        <li><span className="line-key edge-record" />From the record</li>
        <li><span className="line-key edge-knowledge" />General knowledge</li>
        <li><span className="line-key edge-mapping" />Simulated mapping</li>
      </>}
    </ul>
  </div>;
}

function NodeDetail({ node, graph, edges, role, base, sources, onSelect, onClose }: { node: GraphNode; graph: Graph; edges: GraphEdge[]; role: Role; base: string; sources: SourceDocument[]; onSelect: (id: string) => void; onClose: () => void }) {
  const doctor = role === "doctor";
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const links = edges.filter((e) => e.from === node.id || e.to === node.id);
  const docs = sources.filter((s) => node.sourceIds.includes(s.id)).sort((a, b) => b.date.localeCompare(a.date));
  const knowledge = node.layer === "knowledge";
  return <div className="swap">
    <div className="panel-top">
      <p className="visual-label"><NodeGlyph type={node.type} dashed={knowledge} />{NODE_TYPE_LABEL[node.type]}</p>
      <button type="button" className="ghost panel-close" onClick={() => onClose()} aria-label="Close details"><Icon name="close" size={16} /></button>
    </div>
    <h2>{node.label}</h2>
    <p className="panel-badges">
      {knowledge ? <Badge tone="iris">General medical knowledge</Badge> : <Badge tone="amber">{doctor ? "Patient record" : "From your record"}</Badge>}
      {node.meta && <span className="dim">{node.meta}</span>}
    </p>
    <p className="panel-text">{node.description}</p>

    <h3>Connections <span className="dim">{links.length}</span></h3>
    {links.length === 0 ? <p className="note">No visible connections. Some may be hidden by the current filters.</p> :
      <ul className="connections">{links.map((e) => {
        const other = byId.get(e.from === node.id ? e.to : e.from)!;
        const docsForEdge = sources.filter((s) => e.sourceIds.includes(s.id));
        return <li key={e.id}>
          <button type="button" onClick={() => onSelect(other.id)}>
            <span className="connection-phrase">{e.from === node.id ? <>{e.label} <strong>{other.label}</strong></> : <><strong>{other.label}</strong> {e.label} this</>}</span>
            <Arrow />
          </button>
          {doctor && <p className="connection-meta">
            {e.basis === "mapping" ? <SimulatedBadge>Simulated mapping</SimulatedBadge> : <Badge tone={e.basis === "record" ? "amber" : "iris"}>{BASIS_LABEL[e.basis]}</Badge>}
            {docsForEdge.map((d) => <span key={d.id}>{d.kind} · {formatDate(d.date)}</span>)}
            {e.knowledge?.map((k) => <span key={k.name}>{k.name}</span>)}
          </p>}
          {doctor && e.note && <p className="connection-note">{e.note}</p>}
        </li>;
      })}</ul>}

    {knowledge ? <>
      <h3>Knowledge sources</h3>
      <p className="note">Illustrative entry written for this prototype. In DiaGraph, concepts and links like this would come from the sources below and be reviewed by clinicians. Nothing here was retrieved from them.</p>
      <ul className="source-names">{node.knowledge?.map((k) => <li key={k.name}>{k.url ? <a href={k.url} target="_blank" rel="noreferrer">{k.name}<Arrow diagonal /></a> : k.name}</li>)}</ul>
    </> : <>
      <h3>{doctor ? "Source documents" : "Where this comes from"}</h3>
      <ul className="sources">{docs.map((doc) => <SourceCard key={doc.id} doc={doc} />)}</ul>
      {node.recordId && <Link className="text-link" href={`${base}/records?record=${node.recordId}`}>{node.recordId !== node.id ? "Open the visit where this was noted" : "Open the full record"} <Arrow /></Link>}
    </>}
  </div>;
}

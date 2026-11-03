import type { Metadata } from "next";
import { Suspense } from "react";
import { getGraph, getSources } from "../../_data/api";
import { KNOWLEDGE_X } from "../../_data/graph";
import { GraphView } from "../../_components/graph-view";
import { BASE } from "../../_components/routes";
import { PageHeader, SimulatedBadge, Skeleton } from "../../_components/ui";

export const metadata: Metadata = { title: "Knowledge graph — DiaGraph prototype" };

export default async function DoctorGraph() {
  const [graph, sources] = await Promise.all([getGraph("doctor"), getSources()]);
  return <>
    <PageHeader label="Knowledge graph" title="Record and medical knowledge." aside={<SimulatedBadge>Knowledge layer and mappings are illustrative</SimulatedBadge>}>
      <p>Findings from this patient’s record on the left, general medical concepts on the right. Every record entry traces to its source document; every knowledge link names the kind of source it would come from.</p>
    </PageHeader>
    <Suspense fallback={<div className="graph-layout is-wide" aria-busy="true"><Skeleton lines={8} block /><Skeleton lines={5} /></div>}>
      <GraphView graph={graph} role="doctor" base={BASE.doctor} sources={sources} divider={KNOWLEDGE_X} />
    </Suspense>
  </>;
}

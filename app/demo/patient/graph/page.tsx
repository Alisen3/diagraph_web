import type { Metadata } from "next";
import { Suspense } from "react";
import { getGraph, getSources } from "../../_data/api";
import { GraphView } from "../../_components/graph-view";
import { BASE } from "../../_components/routes";
import { PageHeader, Skeleton } from "../../_components/ui";

export const metadata: Metadata = { title: "Your health map — DiaGraph prototype" };

export default async function PatientGraph() {
  // the patient graph contains record entries only: no medical knowledge, mappings or reasoning
  const [graph, sources] = await Promise.all([getGraph("patient"), getSources()]);
  return <>
    <PageHeader label="Health map" title="How your record connects."><p>Conditions, medications, results, symptoms and visits from your record, linked the way your records link them.</p></PageHeader>
    <Suspense fallback={<div className="graph-layout" aria-busy="true"><Skeleton lines={8} block /><Skeleton lines={5} /></div>}>
      <GraphView graph={graph} role="patient" base={BASE.patient} sources={sources} />
    </Suspense>
  </>;
}

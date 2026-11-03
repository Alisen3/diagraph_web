import type { Metadata } from "next";
import { getGraph, getReasoning, getSources } from "../../_data/api";
import { ReasoningView } from "../../_components/reasoning-view";
import { BASE } from "../../_components/routes";
import { PageHeader, SimulatedBadge } from "../../_components/ui";

export const metadata: Metadata = { title: "Clinical reasoning — DiaGraph prototype" };

export default async function ClinicalReasoning() {
  const [reasoning, graph, sources] = await Promise.all([getReasoning(), getGraph("doctor"), getSources()]);
  return <>
    <PageHeader label="Clinical reasoning" title="Evidence, gaps and next steps." aside={<SimulatedBadge>Simulated example</SimulatedBadge>}>
      <p>How DiaGraph could organize the record and medical knowledge around a clinical question. You decide what, if anything, to act on.</p>
    </PageHeader>
    <ReasoningView reasoning={reasoning} nodes={graph.nodes} sources={sources} base={BASE.doctor} />
  </>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllRecords, getFindings, getGraph, getSources } from "../../_data/api";
import { RecordBrowser } from "../../_components/record-browser";
import { BASE } from "../../_components/routes";
import { PageHeader, Skeleton } from "../../_components/ui";

export const metadata: Metadata = { title: "Records — DiaGraph prototype" };

export default async function Records() {
  const [records, sources, findings, graph] = await Promise.all([getAllRecords("doctor"), getSources(), getFindings("doctor"), getGraph("doctor")]);
  return <>
    <PageHeader label="Patient record" title="Structured record"><p>Diagnoses, medications, results and visits with codes, clinical summaries and the source document behind each entry.</p></PageHeader>
    {/* the selected section and record live in the URL, which is only known in the browser */}
    <Suspense fallback={<div className="records" aria-busy="true"><div className="records-list"><Skeleton lines={6} /></div><div className="records-detail"><Skeleton lines={5} block /></div></div>}>
      <RecordBrowser role="doctor" base={BASE.doctor} records={records} sources={sources} findings={findings} graphNodeIds={graph.nodes.map((n) => n.id)} />
    </Suspense>
  </>;
}

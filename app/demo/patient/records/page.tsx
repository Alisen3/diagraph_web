import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllRecords, getFindings, getGraph, getSources } from "../../_data/api";
import { RecordBrowser } from "../../_components/record-browser";
import { BASE } from "../../_components/routes";
import { PageHeader, Skeleton } from "../../_components/ui";

export const metadata: Metadata = { title: "Your medical records — DiaGraph prototype" };

export default async function Records() {
  const [records, sources, findings, graph] = await Promise.all([getAllRecords("patient"), getSources(), getFindings("patient"), getGraph("patient")]);
  return <>
    <PageHeader label="Medical records" title="Your records, with their sources."><p>Diagnoses, medications, lab results and visits, each explained in plain language and linked to the original document.</p></PageHeader>
    {/* the selected section and record live in the URL, which is only known in the browser */}
    <Suspense fallback={<div className="records" aria-busy="true"><div className="records-list"><Skeleton lines={6} /></div><div className="records-detail"><Skeleton lines={5} block /></div></div>}>
      <RecordBrowser role="patient" base={BASE.patient} records={records} sources={sources} findings={findings} graphNodeIds={graph.nodes.map((n) => n.id)} />
    </Suspense>
  </>;
}

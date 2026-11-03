import type { Metadata } from "next";
import Link from "next/link";
import { getClinicalFlags, getPatient, getRecords, getTimeline } from "../_data/api";
import { ageOn, formatDate } from "../_data/format";
import { Timeline } from "../_components/timeline";
import { TrendChart } from "../_components/trend-chart";
import { BASE } from "../_components/routes";
import { Arrow, Badge, Card, CardLink, Icon, PageHeader, SimulatedBadge } from "../_components/ui";

export const metadata: Metadata = { title: "Patient overview — DiaGraph prototype" };

const base = BASE.doctor;

export default async function DoctorOverview() {
  const [patient, { diagnoses, medications, labs }, timeline, flags] = await Promise.all([getPatient(), getRecords("doctor"), getTimeline("doctor"), getClinicalFlags()]);
  const trends = ["lab-hba1c", "lab-hemoglobin", "lab-mcv"].map((id) => labs.find((l) => l.id === id)!);
  const appointment = patient.nextAppointment;

  return <>
    <PageHeader label="Selected patient" title={patient.name}
      aside={<div className="appointment"><p className="visual-label"><Icon name="calendar" size={14} />Next appointment</p><p className="appointment-date">{formatDate(appointment.date, "long")}</p><p>{appointment.reason} with {appointment.clinician}</p><p className="dim">Record shared until {formatDate(patient.consent.until)} <span className="badge badge-simulated">Simulated consent</span></p></div>}>
      <dl className="identity">
        <div><dt>Age</dt><dd>{ageOn(patient.birthDate)}</dd></div>
        <div><dt>Sex</dt><dd>{patient.sex}</dd></div>
        <div><dt>Born</dt><dd>{formatDate(patient.birthDate)}</dd></div>
        <div><dt>Record</dt><dd>{patient.recordNumber}</dd></div>
        <div><dt>Allergies</dt><dd>{patient.allergies}</dd></div>
      </dl>
    </PageHeader>

    <div className="overview-grid">
      <Card label="Active problems" action={<CardLink href={`${base}/records?section=diagnosis`}>Records</CardLink>}>
        <ul className="rows">{diagnoses.map((d) => <li key={d.id}><Link href={`${base}/records?record=${d.id}`}><span>{d.title}</span><span className="dim">ICD-10 {d.code} · since {formatDate(d.onset, "month")}</span></Link></li>)}</ul>
      </Card>
      <Card label="Current medications" action={<CardLink href={`${base}/records?section=medication`}>Records</CardLink>}>
        <ul className="rows">{medications.map((m) => <li key={m.id}><Link href={`${base}/records?record=${m.id}`}><span>{m.title} {m.dose}</span><span className="dim">{m.frequency} · since {formatDate(m.history.at(-1)!.date, "month")}</span></Link></li>)}</ul>
      </Card>
      <Card label="Findings to review" action={<SimulatedBadge />} className="flags-card">
        <ul className="flags">{flags.map((f) => <li key={f.id}>
          <Link href={f.recordId ? `${base}/records?record=${f.recordId}` : `${base}/graph?node=${f.nodeId}`}>
            <Badge tone={f.kind === "Change" ? "amber" : "neutral"}>{f.kind}</Badge>
            <span className="flag-title">{f.title}</span>
            <span className="dim">{f.detail}</span>
          </Link>
        </li>)}</ul>
        <p className="note">Simulated flags written for this example. They point to the records behind them and do not interpret them.</p>
      </Card>
    </div>

    <Card label="Results over time" title="Lab trends" action={<CardLink href={`${base}/records?section=lab`}>All results</CardLink>}>
      <div className="trend-grid">{trends.map((lab) => <div key={lab.id}><TrendChart lab={lab} title={lab.title} /><Link className="text-link" href={`${base}/records?record=${lab.id}`}>{lab.short} results and sources <Arrow /></Link></div>)}</div>
    </Card>

    <div className="split">
      <Card label="Longitudinal record" title="Timeline">
        <Timeline events={timeline} base={base} limit={10} filters flagLabel="Abnormal result" />
      </Card>
      <div className="stack">
        <Link className="feature-link" href={`${base}/graph`}>
          <Icon name="graph" size={22} />
          <span><strong>Knowledge graph</strong><span>Trace findings in this record to general medical knowledge, with the evidence behind each connection.</span></span>
          <Arrow />
        </Link>
        <Link className="feature-link" href={`${base}/reasoning`}>
          <Icon name="reasoning" size={22} />
          <span><strong>Clinical reasoning</strong><span>A simulated example: possible explanations for the foot symptoms, the evidence for each, gaps and next investigations.</span></span>
          <Arrow />
        </Link>
      </div>
    </div>
  </>;
}

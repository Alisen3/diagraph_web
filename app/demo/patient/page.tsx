import type { Metadata } from "next";
import Link from "next/link";
import { getFindings, getPatient, getRecords, getTimeline } from "../_data/api";
import { TODAY, formatDate, labFlag, latest, withUnit } from "../_data/format";
import { Timeline } from "../_components/timeline";
import { TrendChart } from "../_components/trend-chart";
import { BASE } from "../_components/routes";
import { Arrow, Badge, Card, CardLink, Icon, PageHeader } from "../_components/ui";

export const metadata: Metadata = { title: "Your health record — DiaGraph prototype" };

const base = BASE.patient;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export default async function PatientOverview() {
  const [patient, { diagnoses, medications, labs, visits }, findings, timeline] = await Promise.all([getPatient(), getRecords("patient"), getFindings("patient"), getTimeline("patient")]);
  const reportDate = labs.flatMap((l) => l.results.map((r) => r.date)).sort().at(-1)!;
  const lastReport = labs.flatMap((lab) => lab.results.filter((r) => r.date === reportDate).map((r) => ({ lab, flag: labFlag(lab, r) })));
  const outside = lastReport.filter((row) => row.flag);
  const lastVisit = [...visits].sort((a, b) => b.date.localeCompare(a.date))[0];
  const ongoing = findings.filter((f) => f.kind === "symptom" && f.visitIds.length > 1);
  const hba1c = labs.find((l) => l.id === "lab-hba1c")!;
  const appointment = patient.nextAppointment;
  const until = days(TODAY, appointment.date);

  return <>
    <PageHeader label="Your health record" title={<>Hello, {patient.firstName}.</>}
      aside={<div className="appointment"><p className="visual-label"><Icon name="calendar" size={14} />Next appointment</p><p className="appointment-date">{formatDate(appointment.date, "long")}</p><p>{appointment.reason} with {appointment.clinician}</p><p className="dim">{patient.practice} · in {until} days</p></div>}>
      <p>Your history from {patient.practice}, connected in one place. Each item links to the record it came from.</p>
    </PageHeader>

    <div className="summary-grid">
      <Link className="summary-card" href={`${base}/records?section=diagnosis`}>
        <p className="visual-label">Conditions</p><p className="summary-count">{diagnoses.length}</p>
        <ul>{diagnoses.map((d) => <li key={d.id}>{d.patientTitle}</li>)}</ul><span className="summary-go">View conditions <Arrow /></span>
      </Link>
      <Link className="summary-card" href={`${base}/records?section=medication`}>
        <p className="visual-label">Medications</p><p className="summary-count">{medications.length}</p>
        <ul>{medications.map((m) => <li key={m.id}>{m.title} <span className="dim">{m.dose}</span></li>)}</ul><span className="summary-go">View medications <Arrow /></span>
      </Link>
      <Link className="summary-card" href={`${base}/records?section=lab`}>
        <p className="visual-label">Lab results</p><p className="summary-count">{labs.length}<span> tests</span></p>
        <ul><li>Latest blood test {formatDate(reportDate)}</li><li>{outside.length} of {lastReport.length} results outside the reference range</li></ul><span className="summary-go">View results <Arrow /></span>
      </Link>
      <Link className="summary-card" href={`${base}/records?section=visit`}>
        <p className="visual-label">Visits</p><p className="summary-count">{visits.length}</p>
        <ul><li>Most recent {formatDate(lastVisit.date)}</li><li>{lastVisit.title} with {lastVisit.clinician}</li></ul><span className="summary-go">View visits <Arrow /></span>
      </Link>
    </div>

    <div className="split">
      <Card label="Your history" title="Timeline" action={<CardLink href={`${base}/records?section=visit`}>All records</CardLink>}>
        <Timeline events={timeline} base={base} limit={7} />
      </Card>
      <div className="stack">
        <Card label="For your next appointment" title="Things you may want to bring up">
          <ul className="prompts">
            {ongoing.map((f) => <li key={f.id}><strong>{f.patientLabel}</strong> has been noted at {f.visitIds.length} visits since {formatDate(f.firstNoted, "month")}. You could describe any changes since your last visit. <Link href={`${base}/graph?node=${f.id}`}>See where it is recorded</Link></li>)}
            {outside.length > 0 && <li><strong>{outside.length} results</strong> from your {formatDate(reportDate)} blood test were outside the lab’s reference range: {outside.map(({ lab }) => <Badge key={lab.id} tone={labFlag(lab, latest(lab))!}>{lab.patientTitle} {withUnit(lab, latest(lab).value)}</Badge>)} You can ask what they mean for you. <Link href={`${base}/records?section=lab`}>View your results</Link></li>}
            <li><strong>Your medications.</strong> Bring a list of everything you take, including supplements.</li>
          </ul>
          <p className="note">These are reminders drawn from your record, not medical advice.</p>
        </Card>
        <Card label="Lab result over time" action={<CardLink href={`${base}/records?record=${hba1c.id}`}>Details</CardLink>}>
          <TrendChart lab={hba1c} title={hba1c.patientTitle} />
        </Card>
        <Link className="feature-link" href={`${base}/graph`}>
          <Icon name="graph" size={22} />
          <span><strong>Your health map</strong><span>See how your conditions, medications, results and visits connect.</span></span>
          <Arrow />
        </Link>
      </div>
    </div>
  </>;
}

import { DIAGNOSES, FINDINGS, LABS, MEDICATIONS, PATIENT, SOURCES, VISITS } from "./synthetic-patient";
import { buildGraph } from "./graph";
import { FLAGS, REASONING } from "./reasoning";
import { labFlag, withUnit } from "./format";
import type { MedicalRecord, Role, TimelineEvent, TimelineKind } from "./types";

// The prototype's only data boundary. Every page reads through these functions, which today
// resolve the synthetic record in memory. Replacing their bodies with API or database calls
// should not require changes to the pages or components.

export async function getPatient() {
  return PATIENT;
}

/** For the patient, clinician-facing summaries are replaced so they never reach the patient's browser. */
export async function getRecords(role: Role) {
  const view = <T extends MedicalRecord>(list: T[]): T[] => role === "doctor" ? list : list.map((r) => ({ ...r, clinical: r.plain }));
  return { diagnoses: view(DIAGNOSES), medications: view(MEDICATIONS), labs: view(LABS), visits: view(VISITS) };
}

export async function getAllRecords(role: Role): Promise<MedicalRecord[]> {
  const { diagnoses, medications, labs, visits } = await getRecords(role);
  return [...diagnoses, ...medications, ...labs, ...visits];
}

export async function getFindings(role: Role) {
  return role === "doctor" ? FINDINGS : FINDINGS.map((f) => ({ ...f, label: f.patientLabel, clinical: f.plain }));
}

export async function getSources() {
  return SOURCES;
}

export async function getGraph(role: Role) {
  return buildGraph(role);
}

/** Simulated clinician-only content. Never call from the patient interface. */
export async function getReasoning() {
  return REASONING;
}

/** Simulated clinician-only content. Never call from the patient interface. */
export async function getClinicalFlags() {
  return FLAGS;
}

const ORDER: Record<TimelineKind, number> = { visit: 0, diagnosis: 1, medication: 2, lab: 3 };

/** One dated event per visit, diagnosis, medication change and lab report, newest first. */
export async function getTimeline(role: Role): Promise<TimelineEvent[]> {
  const doctor = role === "doctor";
  const events: TimelineEvent[] = [];
  for (const v of VISITS) events.push({ id: `t-${v.id}`, date: v.date, kind: "visit", title: v.title, detail: doctor ? v.clinical : v.plain, recordId: v.id });
  for (const dx of DIAGNOSES) events.push({ id: `t-${dx.id}`, date: dx.onset, kind: "diagnosis", title: `Diagnosed: ${doctor ? dx.title.toLowerCase() : dx.patientTitle.toLowerCase()}`, detail: doctor ? dx.clinical : dx.plain, recordId: dx.id });
  for (const med of MEDICATIONS) for (const h of med.history) {
    events.push({ id: `t-${med.id}-${h.date}`, date: h.date, kind: "medication", title: `${med.title}: ${h.change.toLowerCase()}`, detail: doctor ? med.clinical : med.plain, recordId: med.id });
  }
  const reportDates = [...new Set(LABS.flatMap((lab) => lab.results.map((r) => r.date)))];
  for (const date of reportDates) {
    const rows = LABS.flatMap((lab) => lab.results.filter((r) => r.date === date).map((r) => ({ lab, r, flag: labFlag(lab, r) })));
    const flagged = rows.filter((row) => row.flag);
    const detail = doctor
      ? rows.map(({ lab, r, flag }) => `${lab.short} ${withUnit(lab, r.value)}${flag ? (flag === "high" ? " (H)" : " (L)") : ""}`).join(", ")
      : `${rows.length} ${rows.length === 1 ? "result" : "results"}: ${rows.map(({ lab }) => lab.patientTitle).join(", ")}.`;
    events.push({
      id: `t-lab-${date}`, date, kind: "lab", title: "Blood test results", detail,
      recordId: (flagged.find(({ lab }) => lab.id !== "lab-hba1c") ?? flagged[0] ?? rows[0]).lab.id, flagged: flagged.length > 0,
    });
  }
  return events.sort((a, b) => b.date.localeCompare(a.date) || ORDER[a.kind] - ORDER[b.kind]);
}

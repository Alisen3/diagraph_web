// Shapes shared by the synthetic record, the graph views and the reasoning example.
// A real API would return the same shapes; see api.ts for the single integration point.

export type Role = "patient" | "doctor";
export type RecordKind = "diagnosis" | "medication" | "lab" | "visit";

export interface Patient {
  id: string;
  name: string;
  firstName: string;
  birthDate: string;
  sex: "Male" | "Female";
  recordNumber: string;
  allergies: string;
  practice: string;
  clinician: string;
  nextAppointment: { date: string; clinician: string; reason: string };
  consent: { sharedWith: string; until: string };
}

export interface SourceDocument {
  id: string;
  kind: "Consultation note" | "Phone follow-up note" | "Lab report" | "Prescription";
  title: string;
  date: string;
  author: string;
  facility: string;
  language: "English" | "Turkish";
  text: string;
  /** Hand-written English rendering of a Turkish original. */
  translation?: string;
}

interface RecordBase {
  id: string;
  title: string;
  /** Plain-language explanation for the patient view. */
  plain: string;
  /** Clinical summary for the doctor view. */
  clinical: string;
  sourceIds: string[];
}

export interface Diagnosis extends RecordBase {
  kind: "diagnosis";
  patientTitle: string;
  status: "Active";
  onset: string;
  code: string;
  codeDisplay: string;
  visitId: string;
}

export interface Medication extends RecordBase {
  kind: "medication";
  dose: string;
  frequency: string;
  status: "Active";
  started: string;
  forDiagnosisId: string;
  history: { date: string; change: string; sourceId: string }[];
}

export interface LabResult { date: string; value: number; sourceId: string }

export interface LabSeries extends RecordBase {
  kind: "lab";
  short: string;
  patientTitle: string;
  unit: string;
  decimals: number;
  loinc?: string;
  /** Diagnosis this test is used to follow, if any. */
  followsDiagnosisId?: string;
  low?: number;
  high?: number;
  /** How the reference range reads on the lab report. */
  range: string;
  results: LabResult[];
}

export interface Visit extends RecordBase {
  kind: "visit";
  date: string;
  type: "Clinic visit" | "Phone follow-up";
  clinician: string;
  findingIds: string[];
  plan: string;
}

export type MedicalRecord = Diagnosis | Medication | LabSeries | Visit;

export interface Finding {
  id: string;
  kind: "symptom" | "exam";
  label: string;
  patientLabel: string;
  clinical: string;
  plain: string;
  firstNoted: string;
  visitIds: string[];
}

export type TimelineKind = "visit" | "diagnosis" | "medication" | "lab";

export interface TimelineEvent {
  id: string;
  date: string;
  kind: TimelineKind;
  title: string;
  detail: string;
  recordId: string;
  flagged?: boolean;
}

export type NodeType = "condition" | "symptom" | "medication" | "finding" | "event";
export type Layer = "patient" | "knowledge";
export type EdgeBasis = "record" | "knowledge" | "mapping";

export interface KnowledgeRef { name: string; url?: string }

export interface GraphNode {
  id: string;
  type: NodeType;
  layer: Layer;
  label: string;
  /** Second line under the label: a value, date or status. */
  meta?: string;
  description: string;
  recordId?: string;
  sourceIds: string[];
  knowledge?: KnowledgeRef[];
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  basis: EdgeBasis;
  sourceIds: string[];
  knowledge?: KnowledgeRef[];
  note?: string;
}

export interface Graph { width: number; height: number; nodes: GraphNode[]; edges: GraphEdge[] }

export interface EvidenceItem {
  text: string;
  /** Graph node the evidence comes from, when it has one. */
  nodeId?: string;
  sourceIds: string[];
  knowledge?: string;
}

export interface Hypothesis {
  id: string;
  title: string;
  support: "More supporting evidence" | "Some supporting evidence" | "Less supporting evidence";
  summary: string;
  supporting: EvidenceItem[];
  against: EvidenceItem[];
  missing: string[];
  /** Node ids traced from the record into medical knowledge. */
  path: string[];
}

export interface Investigation {
  id: string;
  title: string;
  why: string;
  distinguishes: string[];
}

export interface Reasoning {
  question: string;
  findings: EvidenceItem[];
  hypotheses: Hypothesis[];
  investigations: Investigation[];
}

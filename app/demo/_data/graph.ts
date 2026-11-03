import { DIAGNOSES, FINDINGS, LABS, MEDICATIONS, VISITS } from "./synthetic-patient";
import { formatDate, labFlag, latest, withUnit } from "./format";
import type { EdgeBasis, Graph, GraphEdge, GraphNode, KnowledgeRef, Role } from "./types";

// Hand-placed layout: the patient record occupies the left of the canvas and general medical
// knowledge the right (doctor view only). Fixed coordinates keep both renders identical and
// leave real layout to a later graph backend.
const PATIENT_WIDTH = 620;
export const KNOWLEDGE_X = 615;

const AT: Record<string, [number, number]> = {
  "med-ramipril": [90, 70], "med-atorvastatin": [290, 70], "med-metformin": [490, 70],
  "dx-hypertension": [90, 170], "dx-hyperlipidemia": [290, 170], "dx-t2d": [490, 170],
  "v-2018-05-22": [90, 270], "lab-ldl": [220, 270], "v-2019-03-11": [370, 270], "lab-hba1c": [545, 270],
  "v-2025-10-14": [280, 440], "v-2026-06-02": [280, 630],
  "lab-tsh": [540, 375], "f-fatigue": [540, 450], "f-paresthesia": [540, 525], "f-vibration": [540, 600], "lab-hemoglobin": [540, 675], "lab-mcv": [540, 750],
  "k-b12-test": [930, 80], "k-b12": [880, 170], "k-dpn": [740, 280], "k-hypothyroidism": [670, 420],
  "k-neuropathy": [730, 560], "k-macrocytic": [820, 710], "k-alcohol": [950, 600], "k-folate": [950, 745],
};

const PATIENT_LABELS: Record<string, string> = {
  "lab-hba1c": "HbA1c", "lab-ldl": "LDL cholesterol", "lab-tsh": "Thyroid test", "lab-hemoglobin": "Hemoglobin", "lab-mcv": "Red cell size",
};

// Planned knowledge sources. Entries below are written by hand to resemble them; nothing is retrieved.
const PRIMEKG: KnowledgeRef = { name: "PrimeKG", url: "https://zitniklab.hms.harvard.edu/projects/PrimeKG/" };
const SNOMED: KnowledgeRef = { name: "SNOMED CT", url: "https://www.snomed.org/use-snomed-ct" };
const HPO: KnowledgeRef = { name: "HPO", url: "https://hpo.jax.org/" };
const ADA: KnowledgeRef = { name: "ADA Standards of Care in Diabetes" };

const KNOWLEDGE_NODES: Omit<GraphNode, "x" | "y" | "layer" | "sourceIds">[] = [
  { id: "k-b12", type: "condition", label: "Vitamin B12 deficiency", meta: "General knowledge", knowledge: [SNOMED, PRIMEKG],
    description: "Can cause macrocytic anemia and neurological symptoms, including a symmetric peripheral neuropathy with reduced vibration sense, as well as fatigue. Risk factors include long-term metformin use, older age and restricted diets." },
  { id: "k-b12-test", type: "finding", label: "Serum vitamin B12", meta: "No result in record", knowledge: [PRIMEKG],
    description: "Measures circulating vitamin B12. Methylmalonic acid can help when the result is borderline. This record contains no vitamin B12 result." },
  { id: "k-dpn", type: "condition", label: "Diabetic neuropathy", meta: "General knowledge", knowledge: [SNOMED, PRIMEKG],
    description: "Diabetic peripheral neuropathy: a common complication of diabetes, typically a distal symmetric polyneuropathy that begins in the feet." },
  { id: "k-hypothyroidism", type: "condition", label: "Hypothyroidism", meta: "General knowledge", knowledge: [SNOMED, PRIMEKG],
    description: "An underactive thyroid. Can cause fatigue and, less often, neuropathy or macrocytosis. Usually assessed with TSH." },
  { id: "k-neuropathy", type: "condition", label: "Peripheral neuropathy", meta: "General knowledge", knowledge: [SNOMED, HPO],
    description: "Damage to peripheral nerves, often causing numbness, tingling or burning in the feet. Causes include diabetes, vitamin B12 deficiency, alcohol, hypothyroidism and some medicines." },
  { id: "k-macrocytic", type: "condition", label: "Macrocytic anemia", meta: "General knowledge", knowledge: [SNOMED, HPO],
    description: "Anemia with enlarged red blood cells (raised MCV). Causes include vitamin B12 or folate deficiency, alcohol, liver disease, hypothyroidism and some medicines." },
  { id: "k-alcohol", type: "condition", label: "Excess alcohol use", meta: "General knowledge", knowledge: [SNOMED, PRIMEKG],
    description: "Can cause macrocytosis and peripheral neuropathy." },
  { id: "k-folate", type: "condition", label: "Folate deficiency", meta: "General knowledge", knowledge: [SNOMED, PRIMEKG],
    description: "Can cause macrocytic anemia. Neuropathy is less typical than in vitamin B12 deficiency." },
];

type EdgeDef = [from: string, to: string, label: string, basis: EdgeBasis, sources: string[], knowledge?: KnowledgeRef[], note?: string];

const EDGES: EdgeDef[] = [
  ["med-ramipril", "dx-hypertension", "prescribed for", "record", ["src-rx-2018-05-22"]],
  ["med-atorvastatin", "dx-hyperlipidemia", "prescribed for", "record", ["src-rx-2019-03-11"]],
  ["med-metformin", "dx-t2d", "prescribed for", "record", ["src-rx-2019-03-11", "src-rx-2020-09-08"]],
  ["dx-hypertension", "v-2018-05-22", "diagnosed at", "record", ["src-note-2018-05-22"]],
  ["dx-hyperlipidemia", "v-2019-03-11", "diagnosed at", "record", ["src-note-2019-03-11"]],
  ["dx-t2d", "v-2019-03-11", "diagnosed at", "record", ["src-note-2019-03-11"]],
  ["lab-ldl", "dx-hyperlipidemia", "followed for", "record", ["src-note-2026-06-02", "src-lab-2026-05-26"]],
  ["lab-hba1c", "dx-t2d", "followed for", "record", ["src-note-2026-06-02", "src-lab-2026-05-26"]],
  ["f-fatigue", "v-2025-10-14", "first reported at", "record", ["src-note-2025-10-14"]],
  ["f-paresthesia", "v-2025-10-14", "first reported at", "record", ["src-note-2025-10-14"]],
  ["f-paresthesia", "v-2026-06-02", "reviewed at", "record", ["src-note-2026-06-02"]],
  ["f-vibration", "v-2026-06-02", "found at", "record", ["src-note-2026-06-02"]],
  ["lab-tsh", "v-2025-10-14", "requested at", "record", ["src-note-2025-10-14", "src-lab-2025-10-16"]],
  ["lab-hemoglobin", "v-2026-06-02", "reviewed at", "record", ["src-note-2026-06-02", "src-lab-2026-05-26"]],
  ["lab-mcv", "v-2026-06-02", "reviewed at", "record", ["src-note-2026-06-02", "src-lab-2026-05-26"]],

  ["med-metformin", "k-b12", "long-term use associated with", "knowledge", [], [ADA, PRIMEKG],
    "Long-term metformin use may be associated with biochemical vitamin B12 deficiency. The ADA Standards of Care suggest periodic B12 measurement in people taking metformin, especially with anemia or peripheral neuropathy."],
  ["k-b12-test", "k-b12", "tests for", "knowledge", [], [PRIMEKG]],
  ["k-b12", "k-neuropathy", "can cause", "knowledge", [], [PRIMEKG]],
  ["k-b12", "k-macrocytic", "can cause", "knowledge", [], [PRIMEKG]],
  ["dx-t2d", "k-dpn", "can lead to", "knowledge", [], [PRIMEKG]],
  ["k-dpn", "k-neuropathy", "is a type of", "knowledge", [], [SNOMED]],
  ["lab-tsh", "k-hypothyroidism", "tests for", "knowledge", [], [PRIMEKG]],
  ["k-hypothyroidism", "f-fatigue", "can cause", "knowledge", [], [HPO, PRIMEKG], "General relationship, attached to the fatigue recorded for this patient."],
  ["k-alcohol", "k-neuropathy", "can cause", "knowledge", [], [PRIMEKG]],
  ["k-alcohol", "k-macrocytic", "can cause", "knowledge", [], [PRIMEKG]],
  ["k-folate", "k-macrocytic", "can cause", "knowledge", [], [PRIMEKG]],

  ["f-paresthesia", "k-neuropathy", "consistent with", "mapping", ["src-note-2025-10-14", "src-note-2026-09-15"], undefined, "Simulated mapping from a recorded finding to a medical concept. Requires clinician review."],
  ["f-vibration", "k-neuropathy", "consistent with", "mapping", ["src-note-2026-06-02"], undefined, "Simulated mapping from a recorded finding to a medical concept. Requires clinician review."],
  ["lab-mcv", "k-macrocytic", "consistent with", "mapping", ["src-lab-2026-05-26"], undefined, "Simulated mapping from a recorded finding to a medical concept. Requires clinician review."],
  ["lab-hemoglobin", "k-macrocytic", "consistent with", "mapping", ["src-lab-2026-05-26"], undefined, "Simulated mapping from a recorded finding to a medical concept. Requires clinician review."],
];

function patientNodes(role: Role): GraphNode[] {
  const doctor = role === "doctor";
  const place = (id: string) => ({ x: AT[id][0], y: AT[id][1], layer: "patient" as const });
  const nodes: GraphNode[] = [];
  for (const dx of DIAGNOSES) nodes.push({
    id: dx.id, type: "condition", label: doctor ? dx.title : dx.patientTitle, meta: `Since ${formatDate(dx.onset, "month")}`,
    description: doctor ? `${dx.clinical} ICD-10 ${dx.code}.` : dx.plain, recordId: dx.id, sourceIds: dx.sourceIds, ...place(dx.id),
  });
  for (const med of MEDICATIONS) nodes.push({
    id: med.id, type: "medication", label: med.title, meta: `${med.dose} ${med.frequency.split(" with")[0].toLowerCase()}`,
    description: doctor ? med.clinical : med.plain, recordId: med.id, sourceIds: med.sourceIds, ...place(med.id),
  });
  for (const lab of LABS) {
    if (!AT[lab.id]) continue;
    const last = latest(lab);
    const flag = labFlag(lab, last);
    nodes.push({
      id: lab.id, type: "finding", label: doctor ? lab.short : PATIENT_LABELS[lab.id],
      meta: `${withUnit(lab, last.value)}${flag ? (flag === "high" ? " · above range" : " · below range") : ""}`,
      description: doctor ? lab.clinical : lab.plain, recordId: lab.id, sourceIds: [last.sourceId], ...place(lab.id),
    });
  }
  for (const f of FINDINGS) {
    const visits = VISITS.filter((v) => f.visitIds.includes(v.id));
    nodes.push({
      id: f.id, type: f.kind === "symptom" ? "symptom" : "finding", label: doctor ? (f.id === "f-paresthesia" ? "Foot paresthesia" : f.label) : f.id === "f-vibration" ? "Reduced vibration sense" : f.patientLabel,
      meta: `${f.kind === "exam" ? "Examined" : "Since"} ${formatDate(f.firstNoted, "month")}`,
      description: doctor ? f.clinical : f.plain, recordId: f.visitIds[0], sourceIds: visits.flatMap((v) => v.sourceIds.filter((s) => s.startsWith("src-note"))), ...place(f.id),
    });
  }
  for (const v of VISITS) {
    if (!AT[v.id]) continue;
    nodes.push({
      id: v.id, type: "event", label: v.title, meta: formatDate(v.date),
      description: doctor ? v.clinical : v.plain, recordId: v.id, sourceIds: v.sourceIds, ...place(v.id),
    });
  }
  return nodes;
}

function edges(filter: (basis: EdgeBasis) => boolean): GraphEdge[] {
  return EDGES.filter(([, , , basis]) => filter(basis)).map(([from, to, label, basis, sourceIds, knowledge, note]) => ({
    id: `${from}--${to}`, from, to, label, basis, sourceIds, knowledge, note,
  }));
}

export function buildGraph(role: Role): Graph {
  if (role === "patient") {
    // The patient view shows only what is written in the record; no knowledge links or mappings.
    return { width: PATIENT_WIDTH, height: 800, nodes: patientNodes("patient"), edges: edges((b) => b === "record") };
  }
  const knowledge = KNOWLEDGE_NODES.map((n) => ({ ...n, layer: "knowledge" as const, sourceIds: [], x: AT[n.id][0], y: AT[n.id][1] }));
  return { width: 1020, height: 815, nodes: [...patientNodes("doctor"), ...knowledge], edges: edges(() => true) };
}

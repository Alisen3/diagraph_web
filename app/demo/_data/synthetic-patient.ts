import type { Diagnosis, Finding, LabSeries, Medication, Patient, SourceDocument, Visit } from "./types";

// One entirely fictional patient, written by hand for this prototype. No real person, clinician,
// facility or record is described. Every value below is referenced by a source document so that
// the dashboard, records, graphs and reasoning example tell the same story.

export const PATIENT: Patient = {
  id: "syn-0431",
  name: "Deniz Arslan",
  firstName: "Deniz",
  birthDate: "1968-04-12",
  sex: "Male",
  recordNumber: "SYN-0431",
  allergies: "No known drug allergies",
  practice: "Meridian Family Practice",
  clinician: "Dr. Ayşe Kaya",
  nextAppointment: { date: "2026-11-12", clinician: "Dr. Ayşe Kaya", reason: "Follow-up visit" },
  consent: { sharedWith: "Dr. Ayşe Kaya", until: "2026-12-31" },
};

const PRACTICE = "Meridian Family Practice";
const LAB = "Meridian Laboratory";
const OZTURK = "Dr. Selim Öztürk";
const KAYA = "Dr. Ayşe Kaya";

export const LABS: LabSeries[] = [
  {
    kind: "lab", id: "lab-hba1c", followsDiagnosisId: "dx-t2d", decimals: 1, title: "HbA1c", short: "HbA1c", patientTitle: "HbA1c (average blood sugar)", unit: "%", loinc: "4548-4", low: 4.0, high: 5.6, range: "4.0–5.6",
    plain: "Shows your average blood sugar over roughly the past two to three months. It is used to follow diabetes over time.",
    clinical: "Glycated hemoglobin. Between 6.8% and 7.6% since diagnosis; 7.0% in May 2026.",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 7.4, sourceId: "src-lab-2019-03-04" },
      { date: "2020-09-01", value: 7.6, sourceId: "src-lab-2020-09-01" },
      { date: "2021-03-09", value: 7.1, sourceId: "src-lab-2021-03-09" },
      { date: "2022-04-05", value: 6.8, sourceId: "src-lab-2022-04-05" },
      { date: "2023-05-02", value: 6.9, sourceId: "src-lab-2023-05-02" },
      { date: "2024-05-28", value: 6.9, sourceId: "src-lab-2024-05-28" },
      { date: "2025-05-13", value: 7.1, sourceId: "src-lab-2025-05-13" },
      { date: "2026-05-26", value: 7.0, sourceId: "src-lab-2026-05-26" },
    ],
  },
  {
    kind: "lab", id: "lab-glucose", decimals: 0, title: "Fasting glucose", short: "Glucose", patientTitle: "Fasting blood sugar", unit: "mg/dL", low: 70, high: 99, range: "70–99",
    plain: "Blood sugar measured after not eating for at least eight hours.",
    clinical: "Fasting plasma glucose at diagnosis of type 2 diabetes.",
    sourceIds: [],
    results: [{ date: "2019-03-04", value: 142, sourceId: "src-lab-2019-03-04" }],
  },
  {
    kind: "lab", id: "lab-hemoglobin", decimals: 1, title: "Hemoglobin", short: "Hb", patientTitle: "Hemoglobin", unit: "g/dL", loinc: "718-7", low: 13.5, high: 17.5, range: "13.5–17.5",
    plain: "The protein in red blood cells that carries oxygen around the body.",
    clinical: "14.6 g/dL in 2019; below reference at 13.1 g/dL (Oct 2025) and 12.8 g/dL (May 2026).",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 14.6, sourceId: "src-lab-2019-03-04" },
      { date: "2025-10-16", value: 13.1, sourceId: "src-lab-2025-10-16" },
      { date: "2026-05-26", value: 12.8, sourceId: "src-lab-2026-05-26" },
    ],
  },
  {
    kind: "lab", id: "lab-mcv", decimals: 0, title: "Mean corpuscular volume (MCV)", short: "MCV", patientTitle: "Red blood cell size (MCV)", unit: "fL", loinc: "787-2", low: 80, high: 100, range: "80–100",
    plain: "The average size of your red blood cells.",
    clinical: "Rising from 91 fL (2019) to 99 fL (Oct 2025) and 102 fL (May 2026), now above reference.",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 91, sourceId: "src-lab-2019-03-04" },
      { date: "2025-10-16", value: 99, sourceId: "src-lab-2025-10-16" },
      { date: "2026-05-26", value: 102, sourceId: "src-lab-2026-05-26" },
    ],
  },
  {
    kind: "lab", id: "lab-tsh", decimals: 1, title: "Thyroid-stimulating hormone (TSH)", short: "TSH", patientTitle: "Thyroid test (TSH)", unit: "mIU/L", loinc: "3016-3", low: 0.4, high: 4.0, range: "0.4–4.0",
    plain: "A hormone used to check how your thyroid gland is working.",
    clinical: "Within reference in October 2025, requested when foot symptoms and tiredness were first reported.",
    sourceIds: [],
    results: [{ date: "2025-10-16", value: 2.1, sourceId: "src-lab-2025-10-16" }],
  },
  {
    kind: "lab", id: "lab-creatinine", decimals: 2, title: "Creatinine", short: "Creatinine", patientTitle: "Creatinine (kidney test)", unit: "mg/dL", loinc: "2160-0", low: 0.7, high: 1.3, range: "0.70–1.30",
    plain: "A waste product filtered out by the kidneys. It is used to check kidney function.",
    clinical: "Serum creatinine, stable within reference.",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 0.9, sourceId: "src-lab-2019-03-04" },
      { date: "2025-10-16", value: 0.95, sourceId: "src-lab-2025-10-16" },
      { date: "2026-05-26", value: 0.97, sourceId: "src-lab-2026-05-26" },
    ],
  },
  {
    kind: "lab", id: "lab-egfr", decimals: 0, title: "eGFR (CKD-EPI 2021)", short: "eGFR", patientTitle: "Kidney filtering rate (eGFR)", unit: "mL/min/1.73m²", low: 60, range: "60 or above",
    plain: "An estimate of how well your kidneys filter blood, calculated from creatinine, age and sex.",
    clinical: "Estimated from creatinine with CKD-EPI 2021. 90 in May 2026.",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 104, sourceId: "src-lab-2019-03-04" },
      { date: "2025-10-16", value: 93, sourceId: "src-lab-2025-10-16" },
      { date: "2026-05-26", value: 90, sourceId: "src-lab-2026-05-26" },
    ],
  },
  {
    kind: "lab", id: "lab-ldl", followsDiagnosisId: "dx-hyperlipidemia", decimals: 0, title: "LDL cholesterol (calculated)", short: "LDL", patientTitle: "LDL cholesterol", unit: "mg/dL", loinc: "13457-7", high: 100, range: "below 100",
    plain: "Often called “bad” cholesterol. It is followed alongside your cholesterol medication.",
    clinical: "148 mg/dL before atorvastatin; between 90 and 104 mg/dL since.",
    sourceIds: [],
    results: [
      { date: "2019-03-04", value: 148, sourceId: "src-lab-2019-03-04" },
      { date: "2021-03-09", value: 104, sourceId: "src-lab-2021-03-09" },
      { date: "2022-04-05", value: 96, sourceId: "src-lab-2022-04-05" },
      { date: "2023-05-02", value: 94, sourceId: "src-lab-2023-05-02" },
      { date: "2024-05-28", value: 90, sourceId: "src-lab-2024-05-28" },
      { date: "2025-05-13", value: 95, sourceId: "src-lab-2025-05-13" },
      { date: "2026-05-26", value: 92, sourceId: "src-lab-2026-05-26" },
    ],
  },
];
for (const lab of LABS) lab.sourceIds = [...new Set(lab.results.map((r) => r.sourceId))];

export const DIAGNOSES: Diagnosis[] = [
  {
    kind: "diagnosis", id: "dx-hypertension", title: "Essential hypertension", patientTitle: "High blood pressure", status: "Active", onset: "2018-05-22",
    code: "I10", codeDisplay: "Essential (primary) hypertension", visitId: "v-2018-05-22",
    plain: "Blood pressure that stays higher than recommended over time.",
    clinical: "Diagnosed from clinic and home readings averaging 152/94 mmHg. Treated with ramipril.",
    sourceIds: ["src-note-2018-05-22"],
  },
  {
    kind: "diagnosis", id: "dx-t2d", title: "Type 2 diabetes mellitus", patientTitle: "Type 2 diabetes", status: "Active", onset: "2019-03-11",
    code: "E11.9", codeDisplay: "Non-insulin-dependent diabetes mellitus, without complications", visitId: "v-2019-03-11",
    plain: "A long-term condition in which the body does not use insulin well, so blood sugar runs higher than usual.",
    clinical: "Diagnosed with HbA1c 7.4% and fasting glucose 142 mg/dL. Metformin since March 2019.",
    sourceIds: ["src-note-2019-03-11", "src-lab-2019-03-04"],
  },
  {
    kind: "diagnosis", id: "dx-hyperlipidemia", title: "Hyperlipidemia", patientTitle: "High cholesterol", status: "Active", onset: "2019-03-11",
    code: "E78.5", codeDisplay: "Hyperlipidaemia, unspecified", visitId: "v-2019-03-11",
    plain: "Higher than recommended levels of fats, such as cholesterol, in the blood.",
    clinical: "LDL 148 mg/dL at diagnosis. Atorvastatin since March 2019.",
    sourceIds: ["src-note-2019-03-11", "src-lab-2019-03-04"],
  },
];

export const MEDICATIONS: Medication[] = [
  {
    kind: "medication", id: "med-metformin", title: "Metformin", dose: "1000 mg", frequency: "Twice daily with meals", status: "Active", started: "2019-03-11", forDiagnosisId: "dx-t2d",
    plain: "Helps lower blood sugar. Taken with meals.",
    clinical: "Biguanide. 500 mg twice daily from March 2019; 1000 mg twice daily (2000 mg/day) since September 2020.",
    sourceIds: ["src-rx-2019-03-11", "src-rx-2020-09-08"],
    history: [
      { date: "2019-03-11", change: "Started 500 mg twice daily", sourceId: "src-rx-2019-03-11" },
      { date: "2020-09-08", change: "Increased to 1000 mg twice daily", sourceId: "src-rx-2020-09-08" },
    ],
  },
  {
    kind: "medication", id: "med-ramipril", title: "Ramipril", dose: "5 mg", frequency: "Once daily", status: "Active", started: "2018-05-22", forDiagnosisId: "dx-hypertension",
    plain: "Lowers blood pressure.",
    clinical: "ACE inhibitor. 5 mg once daily since May 2018.",
    sourceIds: ["src-rx-2018-05-22"],
    history: [{ date: "2018-05-22", change: "Started 5 mg once daily", sourceId: "src-rx-2018-05-22" }],
  },
  {
    kind: "medication", id: "med-atorvastatin", title: "Atorvastatin", dose: "20 mg", frequency: "Once daily", status: "Active", started: "2019-03-11", forDiagnosisId: "dx-hyperlipidemia",
    plain: "Lowers LDL cholesterol.",
    clinical: "Statin, moderate intensity. 20 mg once daily since March 2019.",
    sourceIds: ["src-rx-2019-03-11"],
    history: [{ date: "2019-03-11", change: "Started 20 mg once daily", sourceId: "src-rx-2019-03-11" }],
  },
];

export const FINDINGS: Finding[] = [
  {
    id: "f-paresthesia", kind: "symptom", label: "Bilateral foot paresthesia", patientLabel: "Tingling in both feet", firstNoted: "2025-10-14",
    visitIds: ["v-2025-10-14", "v-2026-06-02", "v-2026-09-15"],
    clinical: "Symmetric numbness and tingling in both feet, onset about August 2025, worse in the evenings. Occasional nocturnal burning by September 2026.",
    plain: "Numbness and tingling in both feet, first described at your October 2025 visit and discussed again in June and September 2026.",
  },
  {
    id: "f-fatigue", kind: "symptom", label: "Fatigue", patientLabel: "Tiredness", firstNoted: "2025-10-14",
    visitIds: ["v-2025-10-14", "v-2026-06-02", "v-2026-09-15"],
    clinical: "Tiredness in the months before October 2025; still reported in June and September 2026.",
    plain: "Feeling tired, first mentioned at your October 2025 visit.",
  },
  {
    id: "f-vibration", kind: "exam", label: "Reduced vibration sense", patientLabel: "Foot examination: reduced vibration sense", firstNoted: "2026-06-02",
    visitIds: ["v-2026-06-02"],
    clinical: "Reduced at both great toes with a 128 Hz tuning fork (June 2026). 10 g monofilament intact in May 2025; not repeated.",
    plain: "During the June 2026 foot check, feeling of vibration was reduced at both big toes.",
  },
];

const review = (date: string, labDate: string, hba1c: string, ldl: string, extra = ""): Visit => ({
  kind: "visit", id: `v-${date}`, date, type: "Clinic visit", clinician: KAYA, title: "Diabetes review",
  findingIds: [], plan: "Continue current treatment.",
  plain: `A routine diabetes check-up. Your HbA1c was ${hba1c}% and LDL cholesterol ${ldl} mg/dL.`,
  clinical: `Routine review. HbA1c ${hba1c}%, LDL ${ldl} mg/dL.${extra ? ` ${extra}` : ""}`,
  sourceIds: [`src-note-${date}`, `src-lab-${labDate}`],
});

export const VISITS: Visit[] = [
  {
    kind: "visit", id: "v-2018-05-22", date: "2018-05-22", type: "Clinic visit", clinician: OZTURK, title: "Blood pressure review",
    findingIds: [], plan: "Start ramipril 5 mg once daily. Salt reduction and regular activity.",
    plain: "Your blood pressure readings were reviewed and high blood pressure was diagnosed. Ramipril was started.",
    clinical: "Clinic and home readings averaging 152/94 mmHg. Essential hypertension diagnosed; ramipril started.",
    sourceIds: ["src-note-2018-05-22", "src-rx-2018-05-22"],
  },
  {
    kind: "visit", id: "v-2019-03-11", date: "2019-03-11", type: "Clinic visit", clinician: OZTURK, title: "Blood test results",
    findingIds: [], plan: "Start metformin 500 mg twice daily and atorvastatin 20 mg once daily. Diabetes education referral.",
    plain: "Your blood test results were reviewed. Type 2 diabetes and high cholesterol were diagnosed, and metformin and atorvastatin were started.",
    clinical: "HbA1c 7.4%, fasting glucose 142 mg/dL, LDL 148 mg/dL. Type 2 diabetes and hyperlipidemia diagnosed. Alcohol documented as occasional.",
    sourceIds: ["src-note-2019-03-11", "src-lab-2019-03-04", "src-rx-2019-03-11"],
  },
  {
    kind: "visit", id: "v-2020-09-08", date: "2020-09-08", type: "Clinic visit", clinician: OZTURK, title: "Diabetes review",
    findingIds: [], plan: "Increase metformin to 1000 mg twice daily.",
    plain: "A diabetes check-up. Your HbA1c was 7.6%, and your metformin dose was increased.",
    clinical: "HbA1c 7.6%. Metformin increased to 1000 mg twice daily.",
    sourceIds: ["src-note-2020-09-08", "src-lab-2020-09-01", "src-rx-2020-09-08"],
  },
  review("2021-03-16", "2021-03-09", "7.1", "104", "Monofilament sensation intact."),
  review("2022-04-12", "2022-04-05", "6.8", "96"),
  review("2023-05-09", "2023-05-02", "6.9", "94", "Foot examination normal."),
  review("2024-06-04", "2024-05-28", "6.9", "90"),
  review("2025-05-20", "2025-05-13", "7.1", "95", "Monofilament sensation intact bilaterally; no symptoms reported."),
  {
    kind: "visit", id: "v-2025-10-14", date: "2025-10-14", type: "Clinic visit", clinician: KAYA, title: "Symptoms review",
    findingIds: ["f-paresthesia", "f-fatigue"], plan: "Blood count, TSH and creatinine requested. Results to be discussed by phone.",
    plain: "You described numbness and tingling in both feet and feeling tired. Blood tests were requested.",
    clinical: "Bilateral foot numbness and tingling for about two months, worse in the evenings; fatigue. CBC, TSH and creatinine requested.",
    sourceIds: ["src-note-2025-10-14"],
  },
  {
    kind: "visit", id: "v-2025-10-28", date: "2025-10-28", type: "Phone follow-up", clinician: KAYA, title: "Blood test results by phone",
    findingIds: [], plan: "No change to treatment. Review symptoms at the annual diabetes visit.",
    plain: "Your doctor called to go through your October blood test results. No changes were made to your treatment.",
    clinical: "Hb 13.1 g/dL (below reference), MCV 99 fL, TSH 2.1 mIU/L, eGFR 93. No change to treatment.",
    sourceIds: ["src-note-2025-10-28", "src-lab-2025-10-16"],
  },
  {
    kind: "visit", id: "v-2026-06-02", date: "2026-06-02", type: "Clinic visit", clinician: KAYA, title: "Diabetes review",
    findingIds: ["f-paresthesia", "f-fatigue", "f-vibration"], plan: "Continue current treatment. Review symptoms at follow-up.",
    plain: "Your yearly diabetes check-up. The tingling in your feet and tiredness were discussed, and your feet were examined.",
    clinical: "Persistent foot paresthesia and fatigue. Hb 12.8 g/dL, MCV 102 fL, HbA1c 7.0%. Vibration sense reduced at both great toes; monofilament not performed.",
    sourceIds: ["src-note-2026-06-02", "src-lab-2026-05-26"],
  },
  {
    kind: "visit", id: "v-2026-09-15", date: "2026-09-15", type: "Clinic visit", clinician: KAYA, title: "Follow-up",
    findingIds: ["f-paresthesia", "f-fatigue"], plan: "Further evaluation of foot symptoms and blood results at the next visit on 12 November 2026.",
    plain: "A follow-up about the tingling in your feet, which was unchanged, with some burning at night. A further visit is booked for 12 November 2026.",
    clinical: "Paresthesia unchanged, occasional nocturnal burning affecting sleep. Fatigue continues. Further evaluation planned for 12 Nov 2026.",
    sourceIds: ["src-note-2026-09-15"],
  },
];

const NOTES: SourceDocument[] = [
  { id: "src-note-2018-05-22", kind: "Consultation note", title: "Blood pressure review", date: "2018-05-22", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Review of blood pressure. Clinic readings 154/96 and 150/92 mmHg; home readings over two weeks averaged 152/94 mmHg. No chest pain or breathlessness. Assessment: essential hypertension. Plan: ramipril 5 mg once daily. Advice on salt reduction and regular activity." },
  { id: "src-note-2019-03-11", kind: "Consultation note", title: "Blood test results", date: "2019-03-11", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Results reviewed: HbA1c 7.4%, fasting glucose 142 mg/dL, LDL cholesterol 148 mg/dL. Full blood count normal. Creatinine 0.90 mg/dL, eGFR 104. Assessment: type 2 diabetes mellitus; hyperlipidemia. Plan: metformin 500 mg twice daily with meals; atorvastatin 20 mg once daily; referral to diabetes education. Social history: non-smoker, alcohol occasional (a few drinks per month). BP 132/84 mmHg on ramipril." },
  { id: "src-note-2020-09-08", kind: "Consultation note", title: "Diabetes review", date: "2020-09-08", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 7.6% (previously 7.4%). Tolerating metformin without gastrointestinal side effects. Plan: increase metformin to 1000 mg twice daily with meals. Continue ramipril and atorvastatin." },
  { id: "src-note-2021-03-16", kind: "Consultation note", title: "Diabetes review", date: "2021-03-16", author: KAYA, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 7.1%, LDL 104 mg/dL. Feet: skin intact, pulses present, 10 g monofilament sensation intact. Continue current treatment." },
  { id: "src-note-2022-04-12", kind: "Consultation note", title: "Diabetes review", date: "2022-04-12", author: KAYA, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 6.8%, LDL 96 mg/dL. BP 128/80 mmHg. Continue current treatment." },
  { id: "src-note-2023-05-09", kind: "Consultation note", title: "Diabetes review", date: "2023-05-09", author: KAYA, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 6.9%, LDL 94 mg/dL. Foot examination normal. Continue current treatment." },
  { id: "src-note-2024-06-04", kind: "Consultation note", title: "Diabetes review", date: "2024-06-04", author: KAYA, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 6.9%, LDL 90 mg/dL. Continue current treatment." },
  { id: "src-note-2025-05-20", kind: "Consultation note", title: "Diabetes review", date: "2025-05-20", author: KAYA, facility: PRACTICE, language: "English",
    text: "Diabetes review. HbA1c 7.1%, LDL 95 mg/dL. Feet: pulses present, 10 g monofilament sensation intact bilaterally. No symptoms reported. Continue current treatment." },
  { id: "src-note-2025-10-14", kind: "Consultation note", title: "Ayaklarda uyuşma", date: "2025-10-14", author: KAYA, facility: PRACTICE, language: "Turkish",
    text: "Hasta yaklaşık iki aydır her iki ayakta uyuşma ve karıncalanma tarif ediyor; belirtiler akşamları artıyor. Son aylarda yorgunluk hissi de mevcut. Metformin 1000 mg günde iki kez, ramipril 5 mg ve atorvastatin 20 mg kullanıyor. Plan: hemogram, TSH ve kreatinin istendi. Sonuçlar telefonla değerlendirilecek.",
    translation: "The patient reports numbness and tingling in both feet for about two months; symptoms are worse in the evenings. Also reports feeling tired in recent months. Taking metformin 1000 mg twice daily, ramipril 5 mg and atorvastatin 20 mg. Plan: complete blood count, TSH and creatinine requested. Results to be discussed by phone." },
  { id: "src-note-2025-10-28", kind: "Phone follow-up note", title: "Blood test results by phone", date: "2025-10-28", author: KAYA, facility: PRACTICE, language: "English",
    text: "Results discussed by phone. Hemoglobin 13.1 g/dL, slightly below reference; MCV 99 fL; TSH 2.1 mIU/L; creatinine 0.95 mg/dL, eGFR 93. No change to treatment. Symptoms to be reviewed at the annual diabetes visit." },
  { id: "src-note-2026-06-02", kind: "Consultation note", title: "Diabetes review", date: "2026-06-02", author: KAYA, facility: PRACTICE, language: "English",
    text: "Annual diabetes review. Numbness and tingling in both feet persist since last autumn; also tiredness. HbA1c 7.0%, LDL 92 mg/dL. Hemoglobin 12.8 g/dL (below reference), MCV 102 fL (above reference). Creatinine 0.97 mg/dL, eGFR 90. Feet: skin intact, pulses present. Vibration sense reduced at both great toes (128 Hz tuning fork). Monofilament not performed. Plan: continue current treatment; review symptoms at follow-up." },
  { id: "src-note-2026-09-15", kind: "Consultation note", title: "Follow-up", date: "2026-09-15", author: KAYA, facility: PRACTICE, language: "English",
    text: "Follow-up. Numbness and tingling in both feet unchanged; occasional burning at night affecting sleep. Tiredness continues. Plan: further evaluation of foot symptoms and blood results at next visit (12 November 2026)." },
];

const PRESCRIPTIONS: SourceDocument[] = [
  { id: "src-rx-2018-05-22", kind: "Prescription", title: "Ramipril", date: "2018-05-22", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Ramipril 5 mg tablet. One tablet once daily." },
  { id: "src-rx-2019-03-11", kind: "Prescription", title: "Metformin, atorvastatin", date: "2019-03-11", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Metformin 500 mg tablet. One tablet twice daily with meals.\nAtorvastatin 20 mg tablet. One tablet once daily." },
  { id: "src-rx-2020-09-08", kind: "Prescription", title: "Metformin dose change", date: "2020-09-08", author: OZTURK, facility: PRACTICE, language: "English",
    text: "Metformin 1000 mg tablet. One tablet twice daily with meals. Replaces metformin 500 mg." },
];

// Lab reports are written from the result series, so a report can never disagree with a chart.
const LAB_REPORTS: SourceDocument[] = [...new Set(LABS.flatMap((lab) => lab.results.map((r) => r.date)))].sort().map((date) => {
  const lines = LABS.flatMap((lab) => lab.results.filter((r) => r.date === date).map((r) => {
    const flag = lab.low !== undefined && r.value < lab.low ? " L" : lab.high !== undefined && r.value > lab.high ? " H" : "";
    return `${lab.title}: ${r.value.toFixed(lab.decimals)}${lab.unit === "%" ? "" : " "}${lab.unit} (reference ${lab.range})${flag}`;
  }));
  return { id: `src-lab-${date}`, kind: "Lab report", title: "Blood test report", date, author: LAB, facility: LAB, language: "English", text: lines.join("\n") };
});

export const SOURCES: SourceDocument[] = [...NOTES, ...PRESCRIPTIONS, ...LAB_REPORTS];

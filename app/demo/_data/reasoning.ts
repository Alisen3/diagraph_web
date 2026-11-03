import type { Reasoning } from "./types";

// A hand-written example of the reasoning view. It is not produced by a model, carries no
// probabilities, and every evidence item points back to a record or a knowledge entry.
export const REASONING: Reasoning = {
  question: "Numbness and tingling in both feet since about August 2025, with tiredness and a rising MCV, in a 58-year-old man with type 2 diabetes treated with metformin since 2019.",
  findings: [
    { text: "Foot numbness and tingling, both sides, since about August 2025", nodeId: "f-paresthesia", sourceIds: ["src-note-2025-10-14", "src-note-2026-09-15"] },
    { text: "Reduced vibration sense at both great toes (June 2026)", nodeId: "f-vibration", sourceIds: ["src-note-2026-06-02"] },
    { text: "MCV 91 → 99 → 102 fL (2019 to May 2026)", nodeId: "lab-mcv", sourceIds: ["src-lab-2019-03-04", "src-lab-2025-10-16", "src-lab-2026-05-26"] },
    { text: "Hemoglobin 14.6 → 13.1 → 12.8 g/dL", nodeId: "lab-hemoglobin", sourceIds: ["src-lab-2019-03-04", "src-lab-2025-10-16", "src-lab-2026-05-26"] },
    { text: "Metformin since March 2019; 2000 mg/day since September 2020", nodeId: "med-metformin", sourceIds: ["src-rx-2019-03-11", "src-rx-2020-09-08"] },
    { text: "Tiredness since October 2025", nodeId: "f-fatigue", sourceIds: ["src-note-2025-10-14"] },
  ],
  hypotheses: [
    {
      id: "h-b12", title: "Vitamin B12 deficiency", support: "More supporting evidence",
      summary: "Would account for the neuropathic symptoms, the reduced vibration sense, the rising MCV and the falling hemoglobin together. Long-term metformin is a recognized risk factor.",
      path: ["med-metformin", "k-b12", "k-neuropathy", "k-macrocytic"],
      supporting: [
        { text: "Metformin for over seven years, at 2000 mg/day since September 2020", nodeId: "med-metformin", sourceIds: ["src-rx-2019-03-11", "src-rx-2020-09-08"], knowledge: "Long-term metformin use may be associated with vitamin B12 deficiency (ADA Standards of Care)." },
        { text: "MCV rising to 102 fL with hemoglobin 12.8 g/dL", nodeId: "lab-mcv", sourceIds: ["src-lab-2026-05-26"], knowledge: "B12 deficiency can cause macrocytic anemia." },
        { text: "Symmetric distal numbness and tingling, with reduced vibration sense", nodeId: "f-paresthesia", sourceIds: ["src-note-2025-10-14", "src-note-2026-06-02"], knowledge: "B12 deficiency can cause peripheral neuropathy, often with reduced vibration sense." },
        { text: "Tiredness", nodeId: "f-fatigue", sourceIds: ["src-note-2025-10-14"], knowledge: "B12 deficiency can cause fatigue." },
      ],
      against: [],
      missing: ["No serum vitamin B12 result in the record", "Methylmalonic acid, if B12 is borderline", "Folate level", "Diet history"],
    },
    {
      id: "h-dpn", title: "Diabetic peripheral neuropathy", support: "Some supporting evidence",
      summary: "Common with seven years of type 2 diabetes and consistent with the distal, symmetric pattern. Does not explain the blood count changes, and can coexist with B12 deficiency.",
      path: ["dx-t2d", "k-dpn", "k-neuropathy"],
      supporting: [
        { text: "Type 2 diabetes since March 2019", nodeId: "dx-t2d", sourceIds: ["src-note-2019-03-11"], knowledge: "Diabetes can lead to distal symmetric polyneuropathy." },
        { text: "Distal, symmetric sensory symptoms and reduced vibration sense", nodeId: "f-vibration", sourceIds: ["src-note-2026-06-02"] },
      ],
      against: [
        { text: "Does not explain the rising MCV or falling hemoglobin", nodeId: "lab-mcv", sourceIds: ["src-lab-2026-05-26"] },
        { text: "HbA1c between 6.8% and 7.6% since diagnosis; this does not exclude neuropathy", nodeId: "lab-hba1c", sourceIds: ["src-lab-2026-05-26"] },
      ],
      missing: ["10 g monofilament test since May 2025", "Exclusion of B12 deficiency, given metformin use"],
    },
    {
      id: "h-alcohol", title: "Alcohol-related neuropathy and macrocytosis", support: "Less supporting evidence",
      summary: "Alcohol can cause both macrocytosis and neuropathy. The only record of alcohol use describes it as occasional, but it dates from 2019.",
      path: ["k-alcohol", "k-neuropathy", "k-macrocytic"],
      supporting: [
        { text: "Macrocytosis together with neuropathic symptoms", nodeId: "lab-mcv", sourceIds: ["src-lab-2026-05-26", "src-note-2025-10-14"] },
      ],
      against: [
        { text: "Alcohol documented as occasional (a few drinks per month) in March 2019", nodeId: "v-2019-03-11", sourceIds: ["src-note-2019-03-11"] },
      ],
      missing: ["Current alcohol use (last documented in 2019)", "Liver tests, including GGT"],
    },
    {
      id: "h-thyroid", title: "Hypothyroidism", support: "Less supporting evidence",
      summary: "Could contribute to tiredness, but the October 2025 TSH was within the reference range.",
      path: ["lab-tsh", "k-hypothyroidism", "f-fatigue"],
      supporting: [
        { text: "Tiredness", nodeId: "f-fatigue", sourceIds: ["src-note-2025-10-14"], knowledge: "Hypothyroidism can cause fatigue." },
      ],
      against: [
        { text: "TSH 2.1 mIU/L, within reference (October 2025)", nodeId: "lab-tsh", sourceIds: ["src-lab-2025-10-16"] },
      ],
      missing: [],
    },
  ],
  investigations: [
    { id: "i-b12", title: "Serum vitamin B12, with methylmalonic acid if borderline", why: "Not measured in more than seven years of metformin treatment. It is the result that best separates B12 deficiency from diabetic neuropathy alone.", distinguishes: ["h-b12", "h-dpn"] },
    { id: "i-blood", title: "Full blood count with blood film, and serum folate", why: "Characterizes the macrocytosis and checks for folate deficiency as another cause.", distinguishes: ["h-b12", "h-alcohol"] },
    { id: "i-foot", title: "10 g monofilament and full foot examination", why: "Documents the extent of the neuropathy. Monofilament sensation was last recorded as intact in May 2025.", distinguishes: ["h-dpn"] },
    { id: "i-alcohol", title: "Current alcohol history and liver tests, including GGT", why: "The only alcohol history dates from 2019; both macrocytosis and neuropathy can be alcohol-related.", distinguishes: ["h-alcohol"] },
  ],
};

export interface ClinicalFlag {
  id: string;
  kind: "Change" | "Data gap";
  title: string;
  detail: string;
  recordId?: string;
  nodeId?: string;
}

// Simulated review flags for the doctor dashboard, each pointing at the record or graph node behind it.
export const FLAGS: ClinicalFlag[] = [
  { id: "fl-mcv", kind: "Change", title: "MCV above reference and rising", detail: "91 fL in 2019, 99 fL in October 2025, 102 fL in May 2026.", recordId: "lab-mcv" },
  { id: "fl-hb", kind: "Change", title: "Hemoglobin below reference twice", detail: "13.1 g/dL in October 2025 and 12.8 g/dL in May 2026 (reference 13.5–17.5).", recordId: "lab-hemoglobin" },
  { id: "fl-feet", kind: "Change", title: "Foot symptoms at three visits", detail: "October 2025, June 2026 and September 2026, with reduced vibration sense in June 2026.", nodeId: "f-paresthesia" },
  { id: "fl-b12", kind: "Data gap", title: "No vitamin B12 result on record", detail: "Metformin since March 2019.", nodeId: "k-b12-test" },
  { id: "fl-alcohol", kind: "Data gap", title: "Alcohol history last updated in 2019", detail: "Recorded as occasional at the March 2019 visit.", recordId: "v-2019-03-11" },
  { id: "fl-mono", kind: "Data gap", title: "Monofilament not repeated since May 2025", detail: "Vibration sense was reduced in June 2026; monofilament was not performed.", recordId: "v-2025-05-20" },
];

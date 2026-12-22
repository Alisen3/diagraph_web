export const TEAM: [string, string, string?][] = [
  ["Team member", "Elif Su Temirel", "/team/elif-su-temirel.jpg"],
  ["Team member", "Bora Balcı", "/team/bora-balci.jpg"],
  ["Team member", "Asya Ünal"],
  ["Team member", "Ali Şen"],
  ["Team member", "Bilgehan Akın", "/team/bilgehan-akin.jpg"],
  ["Supervisor", "Cevdet Aykanat"],
  ["Innovation expert", "Can Koyuncu", "/team/can-koyuncu.jpg"],
];
// Sources of the graph's connections, largest first (kg_edges.csv in the app repository).
export const KNOWLEDGE = [
  ["HPO", "https://hpo.jax.org/"],
  ["MONDO", "https://mondo.monarchinitiative.org/"],
  ["DrugCentral", "https://drugcentral.org/"],
  ["SymCat", "https://web.archive.org/web/20191210/http://www.symcat.com/"], // the site itself is offline
];
// PrimeKG gives the graph its node set, but none of its connections.
export const TERMS = [
  ["PrimeKG", "https://zitniklab.hms.harvard.edu/projects/PrimeKG/"],
];
export const CODES = [
  ["SNOMED CT", "https://www.snomed.org/use-snomed-ct"],
  ["ICD-10-CM", "https://www.cdc.gov/nchs/icd/icd-10-cm/index.html"],
  ["ICD-11", "https://icd.who.int/"],
];
export const DATASETS = [
  ["Synthea", "https://synthetichealth.github.io/synthea/"],
  ["DDXPlus", "https://github.com/mila-iqia/ddxplus"],
  ["Phenopacket Store", "https://github.com/monarch-initiative/phenopacket-store"],
];

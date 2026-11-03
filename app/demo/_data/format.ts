import type { LabResult, LabSeries } from "./types";

// Fixed month names rather than Intl, so server and browser render identical text.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The date the prototype treats as today. */
export const TODAY = "2026-11-03";

const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];

export function formatDate(iso: string, style: "day" | "month" | "long" = "day") {
  const [y, m, d] = parts(iso);
  if (style === "month") return `${MONTHS[m - 1]} ${y}`;
  if (style === "long") return `${d} ${LONG_MONTHS[m - 1]} ${y}`;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function ageOn(birth: string, on = TODAY) {
  const [by, bm, bd] = parts(birth);
  const [y, m, d] = parts(on);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

export const formatValue = (lab: LabSeries, value: number) => value.toFixed(lab.decimals);

/** Value with its unit: "7.0%" but "102 fL". */
export const withUnit = (lab: LabSeries, value: number) => `${formatValue(lab, value)}${lab.unit === "%" ? "" : " "}${lab.unit}`;

export function labFlag(lab: LabSeries, result: LabResult): "low" | "high" | null {
  if (lab.low !== undefined && result.value < lab.low) return "low";
  if (lab.high !== undefined && result.value > lab.high) return "high";
  return null;
}

export const latest = (lab: LabSeries) => lab.results[lab.results.length - 1];

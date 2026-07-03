// Classification de l'impôt sur le revenu d'état 2026 (salaire) — RÉEL, sourcé Tax Foundation.
// 9 sans impôt sur salaire · 15 flat (taux exacts) · 27 progressifs (+ DC, barèmes en Étape 0).
// Partagé par income-tax + paycheck. Les barèmes progressifs sont mergés depuis us-state-income-brackets-2026.
import type { FilingStatus } from "./us-federal-tax-data.js";
import type { TaxBracket } from "./us-tax-engine.js";
import { STATE_BRACKETS_2026, type StateBracketSet } from "./us-state-income-brackets-2026.js";

export const US_STATE_TAX_AS_OF = "2026-06-23";

export type StateTaxKind = "none" | "flat" | "progressive";

export interface StateTaxRow {
  code: string;
  name: string;
  kind: StateTaxKind;
  flatRatePct?: number;     // si flat
  flatThreshold?: number;   // revenu en-dessous duquel rien n'est taxé (ex OH 26 050)
  brackets?: StateBracketSet; // si progressive (mergé depuis l'Étape 0)
  note?: string;
}

// Source unique de classification (depuis l'audit paycheck stagé). Noms = pour le sélecteur.
export const US_STATE_TAX: StateTaxRow[] = [
  { code: "AL", name: "Alabama", kind: "progressive" },
  { code: "AK", name: "Alaska", kind: "none" },
  { code: "AZ", name: "Arizona", kind: "flat", flatRatePct: 2.5 },
  { code: "AR", name: "Arkansas", kind: "progressive" },
  { code: "CA", name: "California", kind: "progressive" },
  { code: "CO", name: "Colorado", kind: "flat", flatRatePct: 4.4 },
  { code: "CT", name: "Connecticut", kind: "progressive", note: "Base brackets; CT recapture/3% phase-out not modeled." },
  { code: "DE", name: "Delaware", kind: "progressive" },
  { code: "DC", name: "District of Columbia", kind: "progressive" },
  { code: "FL", name: "Florida", kind: "none" },
  { code: "GA", name: "Georgia", kind: "flat", flatRatePct: 5.19 },
  { code: "HI", name: "Hawaii", kind: "progressive" },
  { code: "ID", name: "Idaho", kind: "flat", flatRatePct: 5.3 },
  { code: "IL", name: "Illinois", kind: "flat", flatRatePct: 4.95 },
  { code: "IN", name: "Indiana", kind: "flat", flatRatePct: 2.95 },
  { code: "IA", name: "Iowa", kind: "flat", flatRatePct: 3.8 },
  { code: "KS", name: "Kansas", kind: "progressive" },
  { code: "KY", name: "Kentucky", kind: "flat", flatRatePct: 3.5 },
  { code: "LA", name: "Louisiana", kind: "flat", flatRatePct: 3.0 },
  { code: "ME", name: "Maine", kind: "progressive" },
  { code: "MD", name: "Maryland", kind: "progressive", note: "State brackets only; county local income tax not modeled." },
  { code: "MA", name: "Massachusetts", kind: "progressive", note: "5% flat + 4% millionaire surtax over $1M (modeled as 2 brackets)." },
  { code: "MI", name: "Michigan", kind: "flat", flatRatePct: 4.25 },
  { code: "MN", name: "Minnesota", kind: "progressive" },
  { code: "MS", name: "Mississippi", kind: "flat", flatRatePct: 4.0 },
  { code: "MO", name: "Missouri", kind: "progressive" },
  { code: "MT", name: "Montana", kind: "progressive" },
  { code: "NE", name: "Nebraska", kind: "progressive" },
  { code: "NV", name: "Nevada", kind: "none" },
  { code: "NH", name: "New Hampshire", kind: "none", note: "No tax on wages (interest & dividends tax repealed 2025)." },
  { code: "NJ", name: "New Jersey", kind: "progressive" },
  { code: "NM", name: "New Mexico", kind: "progressive" },
  { code: "NY", name: "New York", kind: "progressive", note: "State brackets only; NYC/Yonkers local tax not modeled." },
  { code: "NC", name: "North Carolina", kind: "flat", flatRatePct: 3.99 },
  { code: "ND", name: "North Dakota", kind: "progressive" },
  { code: "OH", name: "Ohio", kind: "flat", flatRatePct: 2.75, flatThreshold: 26050, note: "Flat 2.75% on nonbusiness income over $26,050 (below is untaxed)." },
  { code: "OK", name: "Oklahoma", kind: "progressive" },
  { code: "OR", name: "Oregon", kind: "progressive" },
  { code: "PA", name: "Pennsylvania", kind: "flat", flatRatePct: 3.07 },
  { code: "RI", name: "Rhode Island", kind: "progressive" },
  { code: "SC", name: "South Carolina", kind: "progressive", note: "Top rate reverts to 6.2% July 1, 2026." },
  { code: "SD", name: "South Dakota", kind: "none" },
  { code: "TN", name: "Tennessee", kind: "none" },
  { code: "TX", name: "Texas", kind: "none" },
  { code: "UT", name: "Utah", kind: "flat", flatRatePct: 4.5 },
  { code: "VT", name: "Vermont", kind: "progressive" },
  { code: "VA", name: "Virginia", kind: "progressive" },
  { code: "WA", name: "Washington", kind: "none", note: "Taxes capital gains only, not wages." },
  { code: "WV", name: "West Virginia", kind: "progressive" },
  { code: "WI", name: "Wisconsin", kind: "progressive" },
  { code: "WY", name: "Wyoming", kind: "none" },
];

// Merge des barèmes progressifs collectés (Étape 0) sur les lignes correspondantes.
for (const row of US_STATE_TAX) {
  if (row.kind === "progressive") {
    const b = STATE_BRACKETS_2026[row.code];
    if (b) row.brackets = b;
  }
}

export const STATE_TAX_BY_CODE: Record<string, StateTaxRow> =
  Object.fromEntries(US_STATE_TAX.map((s) => [s.code, s]));

// Compteurs (garde-fou : doit donner 9 / 15 / 27 = 51).
export const STATE_TAX_COUNTS = {
  none: US_STATE_TAX.filter((s) => s.kind === "none").length,
  flat: US_STATE_TAX.filter((s) => s.kind === "flat").length,
  progressive: US_STATE_TAX.filter((s) => s.kind === "progressive").length,
};

// Impôt d'état estimé. Base = "state AGI" (revenu après contributions pré-tax, AVANT déduction),
// la déduction standard d'état étant retranchée ici pour les barèmes progressifs quand elle est publiée.
// Honnête : estimation (crédits/exemptions/local non modélisés ; le fédéral, lui, est exact).
export function estimateStateTax(row: StateTaxRow, stateAgi: number, status: FilingStatus): number {
  if (row.kind === "none") return 0;
  const base = Math.max(stateAgi, 0);
  if (row.kind === "flat") {
    const taxable = row.flatThreshold ? Math.max(base - row.flatThreshold, 0) : base;
    return taxable * ((row.flatRatePct ?? 0) / 100);
  }
  // progressive
  if (row.brackets) {
    const set: TaxBracket[] = status === "mfj" ? row.brackets.mfj : row.brackets.single;
    const stdState = row.brackets.stdDeduction
      ? (status === "mfj" ? row.brackets.stdDeduction.mfj : row.brackets.stdDeduction.single)
      : 0;
    const stateTaxable = Math.max(base - stdState, 0);
    let tax = 0;
    for (const br of set) {
      if (stateTaxable <= br.lower) break;
      const top = Math.min(stateTaxable, br.upper ?? Infinity);
      if (top > br.lower) tax += (top - br.lower) * br.rate;
    }
    return tax;
  }
  return 0; // barème non encore disponible → estimation 0 (signalé dans l'UI)
}

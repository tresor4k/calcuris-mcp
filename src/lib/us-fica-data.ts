// FICA 2026 — RÉEL, sourcé (SSA COLA fact sheet 2026 + IRS Additional Medicare Tax).
// Employé : Social Security 6.2 % jusqu'au wage base, Medicare 1.45 % sans plafond, +0.9 % au-delà de seuils.
import type { FilingStatus } from "./us-federal-tax-data.js";

export const US_FICA_AS_OF = "2026-06-23";

export const FICA_2026 = {
  socialSecurity: {
    rateEmployee: 0.062,
    wageBase: 184500,        // plafond de salaire soumis à SS (2026)
    maxEmployeeTax: 11439,   // 184 500 × 6,2 %
  },
  medicare: {
    rateEmployee: 0.0145,    // aucun plafond
  },
  additionalMedicare: {
    rate: 0.009,             // 0,9 % sur les salaires Medicare au-dessus du seuil par statut
    // Seuils statutaires figés depuis 2013 (non indexés) → inchangés 2026.
    thresholdByStatus: { single: 200000, mfj: 250000, mfs: 125000, hoh: 200000 } as Record<FilingStatus, number>,
  },
  combinedEmployeeRate: 0.0765, // 6,2 % + 1,45 %
  selfEmployedRate: 0.153,      // part employeur + employé (hors v1, info)
};

export const FICA_SOURCES = [
  { label: "SSA — 2026 Social Security & Medicare tax fact sheet (COLA)", url: "https://www.ssa.gov/news/en/cola/factsheets/2026.html" },
  { label: "SSA — Contribution and Benefit Base (wage base history)", url: "https://www.ssa.gov/oact/cola/cbb.html" },
  { label: "IRS — Questions and Answers for the Additional Medicare Tax", url: "https://www.irs.gov/businesses/small-businesses-self-employed/questions-and-answers-for-the-additional-medicare-tax" },
];

// Données fédérales US 2026 — RÉELLES, sourcées (IRS Rev. Proc. 2025-32 + Tax Foundation).
// Année fiscale 2026 (déclarations déposées en 2027). OBBBA (juillet 2025) a rendu permanents les
// 7 taux TCJA et relevé la déduction standard ; ces seuils intègrent l'indexation inflation 2026.
// Partagé par income-tax + paycheck. Mise à jour : changer AS_OF + valeurs + FEDERAL_TAX_SOURCES ensemble.
import type { TaxBracket } from "./us-tax-engine.js";

export const US_FEDERAL_TAX_AS_OF = "2026-06-23";

export type FilingStatus = "single" | "mfj" | "hoh" | "mfs";
export const FILING_STATUSES: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "mfj", label: "Married filing jointly" },
  { value: "hoh", label: "Head of household" },
  { value: "mfs", label: "Married filing separately" },
];

// V1 : 2026 uniquement (la fraîcheur post-OBBBA est le moat). Élargir l'union pour ajouter 2025.
export type TaxYear = 2026;

export interface ChildTaxCredit {
  perChild: number;            // crédit max par enfant qualifiant
  refundablePerChild: number;  // portion remboursable (non modélisée en v1)
  phaseoutStart: Record<FilingStatus, number>; // MAGI à partir duquel le crédit décroît
  phaseoutPer1000: number;     // réduction $ par tranche de $1000 (ou fraction) au-dessus du seuil
}

export interface FederalYearData {
  year: TaxYear;
  brackets: Record<FilingStatus, TaxBracket[]>;
  standardDeduction: Record<FilingStatus, number>;
  childTaxCredit: ChildTaxCredit;
}

// Barèmes 2026 (revenu IMPOSABLE = après déduction). lower inclusif ; upper = haut de tranche, null = top.
const BRACKETS_2026: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { rate: 0.10, lower: 0, upper: 12400 },
    { rate: 0.12, lower: 12400, upper: 50400 },
    { rate: 0.22, lower: 50400, upper: 105700 },
    { rate: 0.24, lower: 105700, upper: 201775 },
    { rate: 0.32, lower: 201775, upper: 256225 },
    { rate: 0.35, lower: 256225, upper: 640600 },
    { rate: 0.37, lower: 640600, upper: null },
  ],
  mfj: [
    { rate: 0.10, lower: 0, upper: 24800 },
    { rate: 0.12, lower: 24800, upper: 100800 },
    { rate: 0.22, lower: 100800, upper: 211400 },
    { rate: 0.24, lower: 211400, upper: 403550 },
    { rate: 0.32, lower: 403550, upper: 512450 },
    { rate: 0.35, lower: 512450, upper: 768700 },
    { rate: 0.37, lower: 768700, upper: null },
  ],
  hoh: [
    { rate: 0.10, lower: 0, upper: 17700 },
    { rate: 0.12, lower: 17700, upper: 67450 },
    { rate: 0.22, lower: 67450, upper: 105700 },
    { rate: 0.24, lower: 105700, upper: 201775 },
    { rate: 0.32, lower: 201775, upper: 256200 },
    { rate: 0.35, lower: 256200, upper: 640600 },
    { rate: 0.37, lower: 640600, upper: null },
  ],
  // MFS = Single jusqu'à 32 % ; split 35/37 % à la moitié de MFJ (768 700 / 2 = 384 350). Rev. Proc. 2025-32 Table 3.
  mfs: [
    { rate: 0.10, lower: 0, upper: 12400 },
    { rate: 0.12, lower: 12400, upper: 50400 },
    { rate: 0.22, lower: 50400, upper: 105700 },
    { rate: 0.24, lower: 105700, upper: 201775 },
    { rate: 0.32, lower: 201775, upper: 256225 },
    { rate: 0.35, lower: 256225, upper: 384350 },
    { rate: 0.37, lower: 384350, upper: null },
  ],
};

export const FEDERAL_2026: FederalYearData = {
  year: 2026,
  brackets: BRACKETS_2026,
  standardDeduction: { single: 16100, mfj: 32200, hoh: 24150, mfs: 16100 }, // surviving spouse = MFJ
  childTaxCredit: {
    perChild: 2200,          // OBBBA : porté à $2 200 (TY2025+), constant 2026, indexé dès 2027
    refundablePerChild: 1700,
    phaseoutStart: { single: 200000, mfj: 400000, hoh: 200000, mfs: 200000 },
    phaseoutPer1000: 50,
  },
};

export const FEDERAL_BY_YEAR: Record<TaxYear, FederalYearData> = { 2026: FEDERAL_2026 };

export const FEDERAL_TAX_SOURCES = [
  { label: "IRS — 2026 inflation adjustments (Rev. Proc. 2025-32 newsroom)", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
  { label: "IRS — Revenue Procedure 2025-32 (primary PDF, Table 3 = MFS)", url: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" },
  { label: "Tax Foundation — 2026 Tax Brackets and Federal Income Tax Rates", url: "https://taxfoundation.org/data/all/federal/2026-tax-brackets/" },
  { label: "Kiplinger — Child Tax Credit 2026 ($2,200 / $1,700 refundable)", url: "https://www.kiplinger.com/taxes/child-tax-credit" },
];

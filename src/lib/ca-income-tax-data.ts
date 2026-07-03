// AUTO-GÉNÉRÉ par scripts/gen-ca-income-tax.cjs depuis c:/tmp/calcuris_ca_income.json. NE PAS éditer à la main.
// Barèmes 2026 fédéral + 13 provinces/territoires + montants personnels de base (BPA),
// surtaxe Ontario, paie CPP/CPP2/EI + QPP/QPIP (Québec). Récupéré le 2026-06-29. Voir CA_INCOME_TAX_SOURCES.
import type { TaxBracket } from "./us-tax-engine.js";

export interface CaProvinceTaxRow {
  code: string;
  name: string;
  brackets: TaxBracket[];        // barème provincial/territorial (taux décimaux)
  bpa: number;                   // montant personnel de base provincial 2026 ($)
  usesFederalBpa?: boolean;      // Yukon : BPA provincial = BPA fédéral (avec phase-out haut revenu)
  surtax?: { rate1: number; threshold1: number; rate2: number; threshold2: number }; // Ontario uniquement
  payroll: "CPP" | "QPP";        // Québec = QPP (sinon CPP)
  abatementPct?: number;         // Québec : abattement du Québec sur l'impôt fédéral de base (16,5 %)
}

// Barème fédéral 2026 + montant personnel de base fédéral (montant rehaussé avec phase-out
// entre 181,440 $ et 258,482 $ de revenu net).
export const CA_FEDERAL_2026 = {
  brackets: [{ rate: 0.14, lower: 0, upper: 58523 }, { rate: 0.205, lower: 58523, upper: 117045 }, { rate: 0.26, lower: 117045, upper: 181440 }, { rate: 0.29, lower: 181440, upper: 258482 }, { rate: 0.33, lower: 258482, upper: null }] as TaxBracket[],
  bpaMax: 16452,
  bpaMin: 14829,
  bpaPhaseStart: 181440,
  bpaPhaseEnd: 258482,
  creditRate: 0.14,
  qcAbatementPct: 0.165,
};

// Cotisations de paie 2026 (côté employé). CPP/QPP : portion "de base" = crédit non remboursable,
// portion "bonifiée" (1ʳᵉ additionnelle + CPP2/QPP2) = déduction du revenu imposable.
export const CA_PAYROLL_2026 = {
  cpp:  { rate: 0.0595, baseRate: 0.0495, ympe: 74600, exemption: 3500, maxContribution: 4230.45 },
  cpp2: { rate: 0.04, lower: 74600, upper: 85000, maxContribution: 416 },
  qpp:  { rate: 0.063, baseRate: 0.053, ympe: 74600, exemption: 3500, maxContribution: 4479.3 },
  qpp2: { rate: 0.04, lower: 74600, upper: 85000, maxContribution: 416 },
  ei:   { rate: 0.0163, mie: 68900, maxPremium: 1123.07 },
  eiQc: { rate: 0.013, mie: 68900, maxPremium: 895.7 },
  qpip: { rate: 0.0043, mie: 103000, maxPremium: 442.9 },
};

// 13 juridictions (10 provinces + 3 territoires).
export const CA_INCOME_TAX_2026: Record<string, CaProvinceTaxRow> = {
  AB: { code: "AB", name: "Alberta", payroll: "CPP", bpa: 22769, brackets: [{ rate: 0.08, lower: 0, upper: 61200 }, { rate: 0.1, lower: 61200, upper: 154259 }, { rate: 0.12, lower: 154259, upper: 185111 }, { rate: 0.13, lower: 185111, upper: 246813 }, { rate: 0.14, lower: 246813, upper: 370220 }, { rate: 0.15, lower: 370220, upper: null }] },
  BC: { code: "BC", name: "British Columbia", payroll: "CPP", bpa: 13216, brackets: [{ rate: 0.056, lower: 0, upper: 50363 }, { rate: 0.077, lower: 50363, upper: 100728 }, { rate: 0.105, lower: 100728, upper: 115648 }, { rate: 0.1229, lower: 115648, upper: 140430 }, { rate: 0.147, lower: 140430, upper: 190405 }, { rate: 0.168, lower: 190405, upper: 265545 }, { rate: 0.205, lower: 265545, upper: null }] },
  MB: { code: "MB", name: "Manitoba", payroll: "CPP", bpa: 15780, brackets: [{ rate: 0.108, lower: 0, upper: 47564 }, { rate: 0.1275, lower: 47564, upper: 101200 }, { rate: 0.174, lower: 101200, upper: null }] },
  NB: { code: "NB", name: "New Brunswick", payroll: "CPP", bpa: 13664, brackets: [{ rate: 0.094, lower: 0, upper: 52333 }, { rate: 0.14, lower: 52333, upper: 104666 }, { rate: 0.16, lower: 104666, upper: 193861 }, { rate: 0.195, lower: 193861, upper: null }] },
  NL: { code: "NL", name: "Newfoundland and Labrador", payroll: "CPP", bpa: 13094, brackets: [{ rate: 0.087, lower: 0, upper: 44678 }, { rate: 0.145, lower: 44678, upper: 89354 }, { rate: 0.158, lower: 89354, upper: 159528 }, { rate: 0.178, lower: 159528, upper: 223340 }, { rate: 0.198, lower: 223340, upper: 285319 }, { rate: 0.208, lower: 285319, upper: 570638 }, { rate: 0.213, lower: 570638, upper: 1141275 }, { rate: 0.218, lower: 1141275, upper: null }] },
  NS: { code: "NS", name: "Nova Scotia", payroll: "CPP", bpa: 11932, brackets: [{ rate: 0.0879, lower: 0, upper: 30995 }, { rate: 0.1495, lower: 30995, upper: 61991 }, { rate: 0.1667, lower: 61991, upper: 97417 }, { rate: 0.175, lower: 97417, upper: 157124 }, { rate: 0.21, lower: 157124, upper: null }] },
  NT: { code: "NT", name: "Northwest Territories", payroll: "CPP", bpa: 18198, brackets: [{ rate: 0.059, lower: 0, upper: 53003 }, { rate: 0.086, lower: 53003, upper: 106009 }, { rate: 0.122, lower: 106009, upper: 172346 }, { rate: 0.1405, lower: 172346, upper: null }] },
  NU: { code: "NU", name: "Nunavut", payroll: "CPP", bpa: 19659, brackets: [{ rate: 0.04, lower: 0, upper: 55801 }, { rate: 0.07, lower: 55801, upper: 111602 }, { rate: 0.09, lower: 111602, upper: 181439 }, { rate: 0.115, lower: 181439, upper: null }] },
  ON: { code: "ON", name: "Ontario", payroll: "CPP", bpa: 12989, brackets: [{ rate: 0.0505, lower: 0, upper: 53891 }, { rate: 0.0915, lower: 53891, upper: 107785 }, { rate: 0.1116, lower: 107785, upper: 150000 }, { rate: 0.1216, lower: 150000, upper: 220000 }, { rate: 0.1316, lower: 220000, upper: null }], surtax: { rate1: 0.2, threshold1: 5818, rate2: 0.36, threshold2: 7446 } },
  PE: { code: "PE", name: "Prince Edward Island", payroll: "CPP", bpa: 15000, brackets: [{ rate: 0.095, lower: 0, upper: 33928 }, { rate: 0.1347, lower: 33928, upper: 65820 }, { rate: 0.166, lower: 65820, upper: 106890 }, { rate: 0.1762, lower: 106890, upper: 142520 }, { rate: 0.19, lower: 142520, upper: 200000 }, { rate: 0.2, lower: 200000, upper: null }] },
  QC: { code: "QC", name: "Quebec", payroll: "QPP", bpa: 18952, brackets: [{ rate: 0.14, lower: 0, upper: 54345 }, { rate: 0.19, lower: 54345, upper: 108680 }, { rate: 0.24, lower: 108680, upper: 132245 }, { rate: 0.2575, lower: 132245, upper: null }], abatementPct: 0.165 },
  SK: { code: "SK", name: "Saskatchewan", payroll: "CPP", bpa: 20381, brackets: [{ rate: 0.105, lower: 0, upper: 54532 }, { rate: 0.125, lower: 54532, upper: 155805 }, { rate: 0.145, lower: 155805, upper: null }] },
  YT: { code: "YT", name: "Yukon", payroll: "CPP", bpa: 16452, brackets: [{ rate: 0.064, lower: 0, upper: 58523 }, { rate: 0.09, lower: 58523, upper: 117045 }, { rate: 0.109, lower: 117045, upper: 181440 }, { rate: 0.128, lower: 181440, upper: 500000 }, { rate: 0.15, lower: 500000, upper: null }], usesFederalBpa: true },
};

export const CA_INCOME_TAX_AS_OF = "2026";

export const CA_INCOME_TAX_SOURCES: { label: string; url: string }[] = [
  { label: "Canada Revenue Agency — Current year tax rates and income brackets (2026), federal + provincial/territorial", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html" },
  { label: "Revenu Québec — Income tax rates (2026)", url: "https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/" },
  { label: "CRA — CPP contribution rates, maximums and exemptions (2026)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html" },
  { label: "CRA — Second additional CPP (CPP2) rates and maximums (2026)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/making-deductions/second-additional-cpp-contribution-rates-maximums.html" },
  { label: "CRA — EI premium rates and maximums (2026, federal + Quebec)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html" },
  { label: "Revenu Québec — QPIP maximum insurable earnings and premium rate (2026)", url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/qpip-premiums/maximum-insurable-earnings-and-premium-rate/" },
  { label: "Retraite Québec — QPP contribution rate 2026 (6.30%)", url: "https://www.retraitequebec.gouv.qc.ca/en/professionals-employers/your-role-quebec-pension-plan/contributions-quebec-pension-plan-qpp" },
  { label: "TaxTips.ca — 2026 provincial/territorial basic personal amounts and Ontario surtax thresholds", url: "https://www.taxtips.ca/tax-rates.htm" },
];

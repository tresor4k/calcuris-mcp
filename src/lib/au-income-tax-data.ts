// AUTO-GÉNÉRÉ par scripts/gen-au-income-tax.cjs depuis c:/tmp/calcuris_au_income.json. NE PAS éditer à la main.
// Impôt sur le revenu des résidents australiens 2025-26 (année fiscale 1 juil. → 30 juin), ATO :
// barème résident + Medicare levy (2 % + seuils low-income) + LITO + remboursement HELP/HECS (système
// marginal 2025-26) + Medicare levy surcharge + taux Superannuation Guarantee. Récupéré le 2026-06-29.
// Voir AU_INCOME_SOURCES. Estimation côté employé.
import type { TaxBracket } from "./us-tax-engine.js";

export interface AuIncomeData {
  brackets: TaxBracket[];
  medicareLevy: { rate: number; lowerSingle: number; upperSingle: number; phaseInRate: number };
  lito: { max: number; taper1Start: number; taper1Rate: number; taper2Start: number; taper2Rate: number; cutout: number };
  // HELP : tranches marginales ; la DERNIÈRE (upper=null) = 10 % du revenu de remboursement TOTAL (pas marginal).
  help: { system: string; thresholds: TaxBracket[] };
  // MLS : taux plat sur le revenu total selon la tranche (singles), appliqué seulement sans assurance privée.
  mls: { thresholds: TaxBracket[] };
  superGuaranteeRate: number;
}

export const AU_INCOME_2026: AuIncomeData = {
  brackets: [{ rate: 0, lower: 0, upper: 18200 }, { rate: 0.16, lower: 18200, upper: 45000 }, { rate: 0.3, lower: 45000, upper: 135000 }, { rate: 0.37, lower: 135000, upper: 190000 }, { rate: 0.45, lower: 190000, upper: null }],
  medicareLevy: { rate: 0.02, lowerSingle: 28011, upperSingle: 35013, phaseInRate: 0.1 },
  lito: { max: 700, taper1Start: 37500, taper1Rate: 0.05, taper2Start: 45000, taper2Rate: 0.015, cutout: 66667 },
  help: { system: "marginal", thresholds: [{ rate: 0, lower: 0, upper: 67000 }, { rate: 0.15, lower: 67000, upper: 125000 }, { rate: 0.17, lower: 125000, upper: 179285 }, { rate: 0.1, lower: 179285, upper: null }] },
  mls: { thresholds: [{ rate: 0, lower: 0, upper: 101000 }, { rate: 0.01, lower: 101000, upper: 118000 }, { rate: 0.0125, lower: 118000, upper: 158000 }, { rate: 0.015, lower: 158000, upper: null }] },
  superGuaranteeRate: 0.12,
};

export const AU_INCOME_AS_OF = "2025-26";

export const AU_INCOME_SOURCES: { label: string; url: string }[] = [
  { label: "ATO - Tax rates - Australian residents (2025-26 resident brackets)", url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents" },
  { label: "ATO - Study and training support loans rates and repayment thresholds (2025-26 marginal HELP)", url: "https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds" },
  { label: "ATO - Medicare levy reduction for low-income earners (2025-26 single thresholds)", url: "https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners" },
  { label: "ATO - Medicare levy surcharge income, thresholds and rates (2025-26 singles)", url: "https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates" },
  { label: "ATO - Low income tax offset (LITO)", url: "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset" },
  { label: "ATO - How much super to pay (Super Guarantee 12% from 1 Jul 2025)", url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/paying-super-contributions/how-much-super-to-pay" },
];

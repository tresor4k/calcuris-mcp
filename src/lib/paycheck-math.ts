// Moteur paycheck US (take-home par période de paie) — logique pure, testable.
// Règle d'or : ANNUALISER le brut → appliquer barèmes/plafonds sur l'annuel → diviser par les périodes.
// Jamais de barème fédéral ni de plafond SS calculé sur un montant par période isolé.
import { applyBrackets, PERIODS_PER_YEAR, type PayFrequency } from "./us-tax-engine.js";
import { FEDERAL_BY_YEAR, type FilingStatus, type TaxYear } from "./us-federal-tax-data.js";
import { FICA_2026 } from "./us-fica-data.js";
import { STATE_TAX_BY_CODE, estimateStateTax } from "./us-state-tax-data.js";

export type PayType = "salary" | "hourly";

export interface PaycheckInputs {
  payType: PayType;
  annualSalary: number;     // si salary
  hourlyRate: number;       // si hourly
  hoursPerWeek: number;     // si hourly
  payFrequency: PayFrequency;
  filingStatus: FilingStatus;
  stateCode: string;        // "" = pas d'état
  preTaxRetirement: number; // 401(k) PAR PÉRIODE → réduit fédéral + état, PAS la base FICA
  preTaxHealth: number;     // santé/HSA (section 125) PAR PÉRIODE → réduit fédéral + état ET FICA
  dependents: number;       // info (CTC non retenu à la source en v1)
  extraWithholding: number; // $ par période, retenue fédérale supplémentaire (W-4)
  taxYear: TaxYear;
}

export interface PaycheckLine { perPeriod: number; annual: number; }

export interface PaycheckResult {
  periodsPerYear: number;
  grossPerPeriod: number;
  grossAnnual: number;
  hourlyEquivalent: number;       // brut horaire équivalent (utile en mode salary)
  preTax: PaycheckLine;           // total déductions pré-tax (retraite + santé)
  federal: PaycheckLine;
  socialSecurity: PaycheckLine;
  medicare: PaycheckLine;
  additionalMedicare: PaycheckLine;
  state: PaycheckLine;
  net: PaycheckLine;              // take-home
}

const line = (annual: number, periods: number): PaycheckLine => ({ annual, perPeriod: periods > 0 ? annual / periods : 0 });

export function computePaycheck(inp: PaycheckInputs): PaycheckResult {
  const fed = FEDERAL_BY_YEAR[inp.taxYear];
  const periods = PERIODS_PER_YEAR[inp.payFrequency];

  const grossAnnual = inp.payType === "salary"
    ? Math.max(inp.annualSalary, 0)
    : Math.max(inp.hourlyRate, 0) * Math.max(inp.hoursPerWeek, 0) * 52;

  const retirementAnnual = Math.max(inp.preTaxRetirement, 0) * periods;
  const healthAnnual = Math.max(inp.preTaxHealth, 0) * periods;
  const preTaxAnnual = retirementAnnual + healthAnnual;

  // Fédéral : annualisé d'abord. 401(k) ET santé réduisent le revenu imposable fédéral.
  const fedTaxableAnnual = Math.max(grossAnnual - retirementAnnual - healthAnnual - fed.standardDeduction[inp.filingStatus], 0);
  const fedAnnual = applyBrackets(fedTaxableAnnual, fed.brackets[inp.filingStatus]).tax + Math.max(inp.extraWithholding, 0) * periods;

  // FICA : la base = brut − santé(125) SEULEMENT (le 401(k) reste soumis à FICA). Plafonds annuels.
  const ficaBaseAnnual = Math.max(grossAnnual - healthAnnual, 0);
  const ssAnnual = Math.min(ficaBaseAnnual, FICA_2026.socialSecurity.wageBase) * FICA_2026.socialSecurity.rateEmployee;
  const medicareAnnual = ficaBaseAnnual * FICA_2026.medicare.rateEmployee;
  const addlThreshold = FICA_2026.additionalMedicare.thresholdByStatus[inp.filingStatus];
  const addlMedicareAnnual = Math.max(ficaBaseAnnual - addlThreshold, 0) * FICA_2026.additionalMedicare.rate;

  // État : base = AGI état (brut − pré-tax retraite + santé). Estimation (cf. us-state-tax-data).
  const stateRow = inp.stateCode ? STATE_TAX_BY_CODE[inp.stateCode] : undefined;
  const stateAgiAnnual = Math.max(grossAnnual - retirementAnnual - healthAnnual, 0);
  const stateAnnual = stateRow ? estimateStateTax(stateRow, stateAgiAnnual, inp.filingStatus) : 0;

  const netAnnual = Math.max(
    grossAnnual - preTaxAnnual - fedAnnual - ssAnnual - medicareAnnual - addlMedicareAnnual - stateAnnual,
    0,
  );

  return {
    periodsPerYear: periods,
    grossPerPeriod: periods > 0 ? grossAnnual / periods : 0,
    grossAnnual,
    hourlyEquivalent: inp.payType === "hourly" ? Math.max(inp.hourlyRate, 0) : salaryToHourly(grossAnnual, inp.hoursPerWeek || 40),
    preTax: line(preTaxAnnual, periods),
    federal: line(fedAnnual, periods),
    socialSecurity: line(ssAnnual, periods),
    medicare: line(medicareAnnual, periods),
    additionalMedicare: line(addlMedicareAnnual, periods),
    state: line(stateAnnual, periods),
    net: line(netAnnual, periods),
  };
}

export function salaryToHourly(annual: number, hoursPerWeek: number): number {
  const h = hoursPerWeek > 0 ? hoursPerWeek : 40;
  return annual / (h * 52);
}
export function hourlyToSalary(rate: number, hoursPerWeek: number): number {
  return rate * (hoursPerWeek > 0 ? hoursPerWeek : 40) * 52;
}

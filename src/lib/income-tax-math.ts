// Moteur income-tax US (liability annuelle fédérale + estimation état) — logique pure, testable.
// Réutilise le cœur progressif partagé (us-tax-engine) ; aucune duplication du calcul par tranche.
import { applyBrackets, effectiveRate, type BracketSlice } from "./us-tax-engine.js";
import { FEDERAL_BY_YEAR, type FederalYearData, type FilingStatus, type TaxYear } from "./us-federal-tax-data.js";
import { STATE_TAX_BY_CODE, estimateStateTax } from "./us-state-tax-data.js";

export interface IncomeTaxInputs {
  filingStatus: FilingStatus;
  grossIncome: number;
  preTaxContributions: number;   // 401(k)/IRA traditionnels → réduit le revenu imposable fédéral
  useItemized: boolean;
  itemizedAmount: number;
  dependents: number;            // enfants qualifiants (Child Tax Credit)
  stateCode: string;             // "" = ne pas estimer l'état
  taxYear: TaxYear;
}

export interface IncomeTaxResult {
  agi: number;
  deductionApplied: number;
  deductionType: "standard" | "itemized";
  taxableIncome: number;
  taxBeforeCredits: number;
  childTaxCredit: number;
  federalTax: number;            // après CTC, clampé ≥ 0
  stateTax: number;              // estimation (0 si état "none" ou non sélectionné)
  totalTax: number;              // fédéral + état (FICA = outil paycheck, pas ici)
  marginalRate: number;          // taux marginal fédéral
  effectiveRate: number;         // federalTax / grossIncome
  takeHome: number;              // grossIncome − totalTax
  slices: BracketSlice[];        // breakdown par tranche = le moat
}

function childTaxCredit(fed: FederalYearData, status: FilingStatus, dependents: number, magi: number): number {
  const n = Math.max(Math.floor(dependents), 0);
  if (n === 0) return 0;
  const max = n * fed.childTaxCredit.perChild;
  const start = fed.childTaxCredit.phaseoutStart[status];
  if (magi <= start) return max;
  const reduction = Math.ceil((magi - start) / 1000) * fed.childTaxCredit.phaseoutPer1000;
  return Math.max(max - reduction, 0);
}

export function computeIncomeTax(inp: IncomeTaxInputs): IncomeTaxResult {
  const fed = FEDERAL_BY_YEAR[inp.taxYear];
  const agi = Math.max(inp.grossIncome - Math.max(inp.preTaxContributions, 0), 0);

  const std = fed.standardDeduction[inp.filingStatus];
  const itemized = Math.max(inp.itemizedAmount, 0);
  const useItemized = inp.useItemized && itemized > std;          // standard gagne par défaut
  const deductionApplied = useItemized ? itemized : std;
  const taxableIncome = Math.max(agi - deductionApplied, 0);       // clamp ≥ 0 AVANT les tranches

  const prog = applyBrackets(taxableIncome, fed.brackets[inp.filingStatus]);
  const ctc = childTaxCredit(fed, inp.filingStatus, inp.dependents, agi);
  const federalTax = Math.max(prog.tax - ctc, 0);                  // CTC = crédit, après l'impôt

  // État : base = AGI (la déduction standard d'état est gérée dans estimateStateTax, ≠ fédérale).
  const stateRow = inp.stateCode ? STATE_TAX_BY_CODE[inp.stateCode] : undefined;
  const stateTax = stateRow ? estimateStateTax(stateRow, agi, inp.filingStatus) : 0;

  const totalTax = federalTax + stateTax;
  return {
    agi,
    deductionApplied,
    deductionType: useItemized ? "itemized" : "standard",
    taxableIncome,
    taxBeforeCredits: prog.tax,
    childTaxCredit: ctc,
    federalTax,
    stateTax,
    totalTax,
    marginalRate: prog.marginalRate,
    effectiveRate: effectiveRate(federalTax, inp.grossIncome),
    takeHome: inp.grossIncome - totalTax,
    slices: prog.slices,
  };
}

// Comparaison de statuts (moat : MFJ vs MFS, etc.).
export function compareStatuses(inp: IncomeTaxInputs, statuses: FilingStatus[]): Record<FilingStatus, IncomeTaxResult> {
  const out = {} as Record<FilingStatus, IncomeTaxResult>;
  for (const s of statuses) out[s] = computeIncomeTax({ ...inp, filingStatus: s });
  return out;
}

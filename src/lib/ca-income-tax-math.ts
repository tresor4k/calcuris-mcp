// Moteur income-tax / take-home Canada (2026) — impôt fédéral + provincial + CPP/QPP + CPP2/QPP2 + EI/QPIP,
// salaire net réel. Logique PURE, testable. Réutilise le cœur progressif partagé (us-tax-engine) — zéro
// duplication du calcul par tranche (le breakdown par tranche = le moat). Couche "estimate" honnête : revenu
// d'emploi côté employé, crédits standard (BPA + base CPP/QPP + EI/QPIP), pas de dividendes/gains, pas de
// réductions provinciales pour bas revenus. Québec géré spécifiquement (QPP, QPIP, EI réduit, abattement 16,5 %).
import { applyBrackets, effectiveRate, type BracketSlice } from "./us-tax-engine.js";
import { CA_FEDERAL_2026, CA_PAYROLL_2026, CA_INCOME_TAX_2026, type CaProvinceTaxRow } from "./ca-income-tax-data.js";

export interface CaIncomeTaxInputs {
  grossIncome: number;       // revenu d'emploi annuel (CAD)
  provinceCode: string;      // code province/territoire (ON, QC, …)
  rrspContribution: number;  // cotisation REER annuelle (déduction du revenu imposable)
}

export interface CaIncomeTaxResult {
  provinceCode: string;
  grossIncome: number;
  // cotisations sociales (côté employé)
  cpp: number;               // CPP/QPP 1er régime (base + 1ʳᵉ additionnelle)
  cpp2: number;              // CPP2/QPP2 (2e régime, hauts salaires)
  cppTotal: number;          // cpp + cpp2
  ei: number;                // assurance-emploi (taux Québec réduit en QC)
  qpip: number;              // RQAP/QPIP (Québec uniquement, sinon 0)
  payrollTotal: number;      // cppTotal + ei + qpip
  // déductions
  rrsp: number;
  enhancedDeduction: number; // portion bonifiée CPP/QPP (1ʳᵉ add.) + CPP2/QPP2 = déductible
  taxableIncome: number;
  // impôt fédéral
  federalBpa: number;
  federalTaxBeforeCredits: number;
  federalCredits: number;
  federalAbatement: number;  // abattement du Québec (16,5 %), 0 ailleurs
  federalTax: number;
  fedSlices: BracketSlice[];
  // impôt provincial / territorial
  provincialBpa: number;
  provincialTaxBeforeCredits: number;
  provincialCredits: number;
  provincialSurtax: number;  // surtaxe Ontario, 0 ailleurs
  provincialTax: number;
  provSlices: BracketSlice[];
  // totaux
  incomeTax: number;         // fédéral + provincial
  totalTax: number;          // incomeTax + cotisations (toutes retenues)
  netIncome: number;         // brut − totalTax (take-home annuel)
  averageTaxRate: number;    // incomeTax / brut
  averageDeductionRate: number; // totalTax / brut (impôt + cotisations)
  marginalRate: number;      // taux marginal d'impôt combiné (féd + prov, surtaxe incluse)
  takeHomePct: number;       // net / brut
}

// BPA fédéral avec phase-out de la portion bonifiée entre les seuils des tranches 29 % et 33 %.
export function federalBpaFor(netIncome: number): number {
  const f = CA_FEDERAL_2026;
  if (netIncome <= f.bpaPhaseStart) return f.bpaMax;
  if (netIncome >= f.bpaPhaseEnd) return f.bpaMin;
  const t = (netIncome - f.bpaPhaseStart) / (f.bpaPhaseEnd - f.bpaPhaseStart);
  return f.bpaMax - (f.bpaMax - f.bpaMin) * t;
}

interface PayrollBreakdown { cpp: number; cpp2: number; baseCpp: number; enhanced: number; ei: number; qpip: number; }

// Cotisations employé : CPP/QPP (base = crédit, bonifié = déduction), CPP2/QPP2, EI (réduit en QC) + QPIP.
export function payrollFor(gross: number, system: "CPP" | "QPP"): PayrollBreakdown {
  const P = CA_PAYROLL_2026;
  const g = Math.max(gross, 0);
  const main = system === "QPP" ? P.qpp : P.cpp;
  const second = system === "QPP" ? P.qpp2 : P.cpp2;

  const contributory = Math.min(Math.max(g - main.exemption, 0), main.ympe - main.exemption);
  const cpp = Math.min(contributory * main.rate, main.maxContribution);
  const baseCpp = contributory * main.baseRate;          // portion de base → crédit non remboursable
  const enhancedFirst = cpp - baseCpp;                    // 1ʳᵉ additionnelle → déduction

  const cpp2Earnings = Math.min(Math.max(g - second.lower, 0), second.upper - second.lower);
  const cpp2 = Math.min(cpp2Earnings * second.rate, second.maxContribution);

  const enhanced = enhancedFirst + cpp2;                  // total déductible

  const eiCfg = system === "QPP" ? P.eiQc : P.ei;
  const ei = Math.min(Math.min(g, eiCfg.mie) * eiCfg.rate, eiCfg.maxPremium);
  const qpip = system === "QPP" ? Math.min(Math.min(g, P.qpip.mie) * P.qpip.rate, P.qpip.maxPremium) : 0;

  return { cpp, cpp2, baseCpp, enhanced, ei, qpip };
}

function ontarioSurtax(provTaxBeforeSurtax: number, s: NonNullable<CaProvinceTaxRow["surtax"]>): number {
  return s.rate1 * Math.max(provTaxBeforeSurtax - s.threshold1, 0) + s.rate2 * Math.max(provTaxBeforeSurtax - s.threshold2, 0);
}

export function computeCaIncomeTax(inp: CaIncomeTaxInputs): CaIncomeTaxResult {
  const row = CA_INCOME_TAX_2026[inp.provinceCode] || CA_INCOME_TAX_2026.ON;
  const gross = Math.max(inp.grossIncome || 0, 0);
  const rrsp = Math.max(inp.rrspContribution || 0, 0);

  const pay = payrollFor(gross, row.payroll);
  const taxableIncome = Math.max(gross - rrsp - pay.enhanced, 0);

  // ---- Fédéral ----
  const federalBpa = federalBpaFor(taxableIncome);
  const fedProg = applyBrackets(taxableIncome, CA_FEDERAL_2026.brackets);
  const federalCredits = (federalBpa + pay.baseCpp + pay.ei + pay.qpip) * CA_FEDERAL_2026.creditRate;
  const fedBeforeAbatement = Math.max(fedProg.tax - federalCredits, 0);
  const federalAbatement = row.abatementPct ? fedBeforeAbatement * row.abatementPct : 0;
  const federalTax = fedBeforeAbatement - federalAbatement;

  // ---- Provincial / territorial ----
  const provLowest = row.brackets[0].rate;
  const provincialBpa = row.usesFederalBpa ? federalBpa : row.bpa;
  const provProg = applyBrackets(taxableIncome, row.brackets);
  const provincialCredits = (provincialBpa + pay.baseCpp + pay.ei + pay.qpip) * provLowest;
  const provBeforeSurtax = Math.max(provProg.tax - provincialCredits, 0);
  const provincialSurtax = row.surtax ? ontarioSurtax(provBeforeSurtax, row.surtax) : 0;
  const provincialTax = provBeforeSurtax + provincialSurtax;

  // ---- Totaux ----
  const cppTotal = pay.cpp + pay.cpp2;
  const payrollTotal = cppTotal + pay.ei + pay.qpip;
  const incomeTax = federalTax + provincialTax;
  const totalTax = incomeTax + payrollTotal;
  const netIncome = gross - totalTax;

  // ---- Taux marginal d'impôt combiné (féd après abattement + prov avec multiplicateur de surtaxe) ----
  const fedMarg = fedProg.marginalRate * (1 - (row.abatementPct || 0));
  let surtaxMult = 1;
  if (row.surtax) {
    if (provBeforeSurtax > row.surtax.threshold2) surtaxMult = 1 + row.surtax.rate1 + row.surtax.rate2;
    else if (provBeforeSurtax > row.surtax.threshold1) surtaxMult = 1 + row.surtax.rate1;
  }
  const marginalRate = fedMarg + provProg.marginalRate * surtaxMult;

  return {
    provinceCode: row.code, grossIncome: gross,
    cpp: pay.cpp, cpp2: pay.cpp2, cppTotal, ei: pay.ei, qpip: pay.qpip, payrollTotal,
    rrsp, enhancedDeduction: pay.enhanced, taxableIncome,
    federalBpa, federalTaxBeforeCredits: fedProg.tax, federalCredits, federalAbatement, federalTax, fedSlices: fedProg.slices,
    provincialBpa, provincialTaxBeforeCredits: provProg.tax, provincialCredits, provincialSurtax, provincialTax, provSlices: provProg.slices,
    incomeTax, totalTax, netIncome,
    averageTaxRate: effectiveRate(incomeTax, gross),
    averageDeductionRate: effectiveRate(totalTax, gross),
    marginalRate,
    takeHomePct: gross > 0 ? netIncome / gross : 0,
  };
}

// Compare le take-home d'un même revenu dans plusieurs provinces (moat : "où garde-t-on le plus ?").
export function compareProvinces(grossIncome: number, rrspContribution: number, codes: string[]): Record<string, CaIncomeTaxResult> {
  const out: Record<string, CaIncomeTaxResult> = {};
  for (const code of codes) out[code] = computeCaIncomeTax({ grossIncome, provinceCode: code, rrspContribution });
  return out;
}

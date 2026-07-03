// Moteur income tax / take-home Australie (résident, 2025-26) — impôt sur le revenu (barème ATO) + Medicare
// levy (2 % avec phase-in low-income) + LITO + remboursement HELP/HECS (système marginal 2025-26) + Medicare
// levy surcharge (optionnel) + info Superannuation Guarantee. Logique PURE, testable. Réutilise le cœur
// progressif partagé (us-tax-engine). Couche "estimate" honnête : résident, employé, déductions standard ;
// pas de gains en capital / déductions individuelles. SG = sur le brut (à la charge de l'employeur), non retenue.
import { applyBrackets, effectiveRate, type BracketSlice } from "./us-tax-engine.js";
import { AU_INCOME_2026 } from "./au-income-tax-data.js";

export interface AuIncomeInputs {
  taxableIncome: number;
  privateHospitalCover: boolean; // true = couvert → pas de Medicare levy surcharge
  hasHelpDebt: boolean;          // dette HELP/HECS → remboursement obligatoire selon le revenu
}

export interface AuIncomeResult {
  taxableIncome: number;
  incomeTax: number;            // impôt sur le revenu (barème) avant offsets
  lito: number;                 // Low Income Tax Offset appliqué (>= 0)
  taxAfterOffsets: number;      // max(incomeTax − lito, 0)
  medicareLevy: number;         // 2 % (avec phase-in low-income)
  medicareLevySurcharge: number;// MLS (si pas d'assurance hospitalière privée)
  helpRepayment: number;        // remboursement HELP/HECS obligatoire
  totalTax: number;             // taxAfterOffsets + medicare + MLS + HELP
  takeHome: number;             // revenu imposable − totalTax
  marginalRate: number;         // taux marginal combiné (barème + medicare + taper LITO + HELP)
  averageRate: number;          // totalTax / revenu
  superGuarantee: number;       // 12 % du brut (info, sur le brut, à la charge de l'employeur)
  slices: BracketSlice[];
}

// LITO 2025-26 : 700 $ max, réduit de 5c/$ entre 37 500 et 45 000, puis 1,5c/$ entre 45 000 et 66 667.
export function litoFor(income: number): number {
  const l = AU_INCOME_2026.lito;
  if (income <= l.taper1Start) return l.max;
  if (income <= l.taper2Start) return Math.max(l.max - l.taper1Rate * (income - l.taper1Start), 0);
  if (income <= l.cutout) {
    const afterTaper1 = l.max - l.taper1Rate * (l.taper2Start - l.taper1Start);
    return Math.max(afterTaper1 - l.taper2Rate * (income - l.taper2Start), 0);
  }
  return 0;
}

// Medicare levy : 0 sous le seuil bas, phase-in 10c/$ entre les seuils, plein 2 % au-dessus du seuil haut.
export function medicareLevyFor(income: number): number {
  const m = AU_INCOME_2026.medicareLevy;
  if (income <= m.lowerSingle) return 0;
  if (income >= m.upperSingle) return income * m.rate;
  return (income - m.lowerSingle) * m.phaseInRate;
}

// HELP/HECS 2025-26 (système marginal) : nil sous le 1ᵉʳ seuil, marginal sur les bandes intermédiaires ; la
// dernière bande (upper=null) = 10 % du revenu de remboursement TOTAL (pas marginal), conformément à l'ATO.
export function helpRepaymentFor(income: number): number {
  const t = AU_INCOME_2026.help.thresholds;
  const last = t[t.length - 1];
  if (income > last.lower) return income * last.rate; // 10 % du revenu total
  let rep = 0;
  for (const b of t) {
    if (income <= b.lower) break;
    if (b.upper === null) break;
    rep += (Math.min(income, b.upper) - b.lower) * b.rate;
  }
  return rep;
}

// Medicare levy surcharge : taux plat sur le revenu total selon la tranche (singles), seulement sans couverture.
export function mlsFor(income: number): number {
  const t = AU_INCOME_2026.mls.thresholds;
  let rate = 0;
  for (const b of t) {
    if (b.upper === null || income <= b.upper) { rate = b.rate; break; }
  }
  return income * rate;
}

function helpMarginal(income: number): number {
  const t = AU_INCOME_2026.help.thresholds;
  const last = t[t.length - 1];
  if (income > last.lower) return 0; // au-dessus = 10 % du total (pas de marginal au sens dérivée)
  for (const b of t) {
    if (b.upper !== null && income > b.lower && income <= b.upper) return b.rate;
  }
  return 0;
}

export function computeAuIncomeTax(inp: AuIncomeInputs): AuIncomeResult {
  const income = Math.max(inp.taxableIncome || 0, 0);

  const prog = applyBrackets(income, AU_INCOME_2026.brackets);
  const incomeTax = prog.tax;
  const lito = litoFor(income);
  const taxAfterOffsets = Math.max(incomeTax - lito, 0);

  const medicareLevy = medicareLevyFor(income);
  const medicareLevySurcharge = inp.privateHospitalCover ? 0 : mlsFor(income);
  const helpRepayment = inp.hasHelpDebt ? helpRepaymentFor(income) : 0;

  const totalTax = taxAfterOffsets + medicareLevy + medicareLevySurcharge + helpRepayment;
  const takeHome = income - totalTax;

  // Taux marginal combiné : barème + Medicare (phase-in 10 % ou 2 %) + taper LITO + HELP.
  const m = AU_INCOME_2026.medicareLevy;
  const l = AU_INCOME_2026.lito;
  let medMarg = 0;
  if (income > m.lowerSingle && income < m.upperSingle) medMarg = m.phaseInRate;
  else if (income >= m.upperSingle) medMarg = m.rate;
  let litoMarg = 0;
  if (income > l.taper1Start && income <= l.taper2Start) litoMarg = l.taper1Rate;
  else if (income > l.taper2Start && income <= l.cutout) litoMarg = l.taper2Rate;
  const marginalRate = prog.marginalRate + medMarg + litoMarg + (inp.hasHelpDebt ? helpMarginal(income) : 0);

  return {
    taxableIncome: income,
    incomeTax,
    lito,
    taxAfterOffsets,
    medicareLevy,
    medicareLevySurcharge,
    helpRepayment,
    totalTax,
    takeHome,
    marginalRate,
    averageRate: effectiveRate(totalTax, income),
    superGuarantee: income * AU_INCOME_2026.superGuaranteeRate,
    slices: prog.slices,
  };
}

// Cœur fiscal PARTAGÉ — logique pure, AUCUNE donnée. Réutilisé par income-tax + paycheck.
// Point unique où se joue "taux marginal vs taux effectif" : une seule implémentation testable.

export interface TaxBracket {
  rate: number;          // taux décimal (ex 0.22)
  lower: number;         // début inclusif de la tranche (revenu imposable)
  upper: number | null;  // fin de tranche ; null = tranche supérieure (pas de plafond)
}

// Une tranche réellement taxée, pour le breakdown pédagogique (le moat vs les concurrents).
export interface BracketSlice {
  rate: number;
  lower: number;
  upper: number;         // borne haute EFFECTIVE (= min(revenu, plafond de tranche))
  taxableInThis: number; // part du revenu taxée dans cette tranche
  taxInThis: number;     // impôt dû sur cette tranche
}

export interface ProgressiveResult {
  tax: number;
  marginalRate: number;  // taux de la dernière tranche atteinte
  slices: BracketSlice[];
}

// Application progressive correcte : chaque tranche ne taxe que la part du revenu qui y tombe.
// Suppose des tranches triées par `lower` croissant et contiguës (cas des barèmes IRS/états).
export function applyBrackets(taxableIncome: number, brackets: TaxBracket[]): ProgressiveResult {
  const base = Math.max(taxableIncome, 0);
  let tax = 0;
  let marginalRate = 0;
  const slices: BracketSlice[] = [];
  for (const b of brackets) {
    if (base <= b.lower) break;                       // le revenu n'atteint pas cette tranche
    const top = Math.min(base, b.upper ?? Infinity);  // borne haute effective
    const taxableInThis = top - b.lower;
    if (taxableInThis <= 0) continue;
    const taxInThis = taxableInThis * b.rate;
    tax += taxInThis;
    marginalRate = b.rate;                             // dernière tranche touchée
    slices.push({ rate: b.rate, lower: b.lower, upper: top, taxableInThis, taxInThis });
  }
  return { tax, marginalRate, slices };
}

// Taux effectif = impôt total / base (toujours < marginal en système progressif). 0 si base nulle.
export function effectiveRate(tax: number, base: number): number {
  return base > 0 ? tax / base : 0;
}

// Fréquences de paie → nombre de périodes par an. Sert à annualiser AVANT d'appliquer les barèmes.
export const PERIODS_PER_YEAR = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 } as const;
export type PayFrequency = keyof typeof PERIODS_PER_YEAR;

export function annualize(perPeriodValue: number, periodsPerYear: number): number {
  return perPeriodValue * periodsPerYear;
}
export function perPeriod(annual: number, periodsPerYear: number): number {
  return periodsPerYear > 0 ? annual / periodsPerYear : 0;
}

// Paiement amortissable mensuel (réutilisé par auto-loan ; gère taux = 0 → capital / n).
export function pmt(principal: number, monthlyRate: number, months: number): number {
  if (months <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  const f = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * f) / (f - 1);
}

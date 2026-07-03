// Moteur PUR du dividend tax UK (zéro React/DOM). Méthode HMRC : les dividendes sont la TRANCHE
// SUPÉRIEURE du revenu. La Personal Allowance couvre d'abord l'autre revenu (salaire), le reliquat
// couvre les dividendes ; l'allowance dividende £500 est à 0 % mais occupe l'espace de tranche.
import { DIVIDEND_YEARS, type TaxYear, type DividendYearData } from "./uk-dividend-tax-data.js";

export interface DividendInputs {
  otherIncome: number;   // salaire / autre revenu imposable (hors dividendes)
  dividends: number;     // dividendes bruts perçus
  year: TaxYear;
}

export interface DividendBandSlice {
  band: "Tax-free" | "Basic rate" | "Higher rate" | "Additional rate";
  amount: number;        // £ de dividendes dans cette tranche
  rate: number;          // taux appliqué (0 pour tax-free)
  tax: number;           // impôt sur cette tranche
}

export interface DividendResult {
  year: TaxYear;
  personalAllowance: number;
  otherIncomeTax: number;        // impôt sur le salaire/autre revenu (contexte)
  dividendTaxFree: number;       // dividendes non imposés (PA résiduelle + allowance £500)
  dividendTaxable: number;       // dividendes effectivement imposés
  dividendTax: number;           // TOTAL impôt sur dividendes (headline)
  effectiveDivRate: number;      // dividendTax / dividends (%)
  totalIncome: number;
  totalTax: number;              // otherIncomeTax + dividendTax
  slices: DividendBandSlice[];   // pour la viz empilée
}

const RATE_KEY = (b: DividendBandSlice["band"]) => b;

function computeForYear(otherIncome: number, dividends: number, d: DividendYearData): DividendResult {
  const totalIncome = otherIncome + dividends;
  // PA réduite de £1 par £2 au-delà de £100,000, nulle à £125,140.
  const pa = Math.max(0, d.personalAllowance - Math.max(0, (totalIncome - d.paTaperStart) / 2));

  // Bornes de tranche en "revenu imposable" (au-dessus de la PA).
  const basicTop = d.basicBandWidth;                       // 37,700
  const higherTop = Math.max(basicTop, d.additionalThreshold - pa); // 125,140 - PA

  // --- Impôt sur le salaire / autre revenu (contexte) ---
  const otherTaxable = Math.max(0, otherIncome - pa);
  const otherIncomeTax = taxAcrossBands(0, otherTaxable, basicTop, higherTop, d.itBasic, d.itHigher, d.itAdditional);

  // --- Dividendes empilés au-dessus ---
  const paUsedByOther = Math.min(otherIncome, pa);
  const remainingPA = pa - paUsedByOther;
  const divFreeByPA = Math.min(dividends, remainingPA);     // dividendes couverts par la PA résiduelle (0 %)
  let divRemaining = dividends - divFreeByPA;

  // position de départ des dividendes dans les tranches (en revenu imposable)
  let pos = otherTaxable;

  const slices: DividendBandSlice[] = [];
  // 1) allowance dividende £500 : 0 % mais occupe l'espace de tranche
  const allowanceUsed = Math.min(d.dividendAllowance, divRemaining);
  const taxFree = divFreeByPA + allowanceUsed;
  if (taxFree > 0) slices.push({ band: "Tax-free", amount: taxFree, rate: 0, tax: 0 });
  pos += allowanceUsed;
  divRemaining -= allowanceUsed;

  // 2) reste imposé par tranche depuis `pos`
  let dividendTax = 0;
  const pushTaxed = (band: DividendBandSlice["band"], amount: number, rate: number) => {
    if (amount <= 0) return;
    const tax = amount * rate;
    dividendTax += tax;
    slices.push({ band, amount, rate, tax });
  };
  while (divRemaining > 1e-9) {
    if (pos < basicTop) {
      const chunk = Math.min(divRemaining, basicTop - pos);
      pushTaxed("Basic rate", chunk, d.divBasic); pos += chunk; divRemaining -= chunk;
    } else if (pos < higherTop) {
      const chunk = Math.min(divRemaining, higherTop - pos);
      pushTaxed("Higher rate", chunk, d.divHigher); pos += chunk; divRemaining -= chunk;
    } else {
      pushTaxed("Additional rate", divRemaining, d.divAdditional); pos += divRemaining; divRemaining = 0;
    }
  }

  const dividendTaxable = dividends - taxFree;
  return {
    year: d.label,
    personalAllowance: pa,
    otherIncomeTax,
    dividendTaxFree: taxFree,
    dividendTaxable,
    dividendTax,
    effectiveDivRate: dividends > 0 ? (dividendTax / dividends) * 100 : 0,
    totalIncome,
    totalTax: otherIncomeTax + dividendTax,
    slices,
  };
}

// Impôt sur un segment [start, start+amount] de revenu imposable, réparti sur les tranches.
function taxAcrossBands(start: number, amount: number, basicTop: number, higherTop: number, rB: number, rH: number, rA: number): number {
  let pos = start, rem = amount, tax = 0;
  while (rem > 1e-9) {
    if (pos < basicTop) { const c = Math.min(rem, basicTop - pos); tax += c * rB; pos += c; rem -= c; }
    else if (pos < higherTop) { const c = Math.min(rem, higherTop - pos); tax += c * rH; pos += c; rem -= c; }
    else { tax += rem * rA; rem = 0; }
  }
  return tax;
}

export interface DividendComputed extends DividendResult {
  extraVsPrior: number;      // impôt dividende en plus vs 2025/26 (le moat)
  priorYear: TaxYear;
  priorDividendTax: number;
}

export function computeDividendTax(input: DividendInputs): DividendComputed {
  const other = Math.max(0, input.otherIncome || 0);
  const div = Math.max(0, input.dividends || 0);
  const cur = computeForYear(other, div, DIVIDEND_YEARS[input.year]);
  // comparaison : si on calcule 2026/27, comparer à 2025/26 ; sinon comparer à 2024/25-like (même que prior ici).
  const priorKey: TaxYear = input.year === "2026/27" ? "2025/26" : "2025/26";
  const prior = computeForYear(other, div, DIVIDEND_YEARS[priorKey]);
  return {
    ...cur,
    extraVsPrior: cur.dividendTax - prior.dividendTax,
    priorYear: priorKey,
    priorDividendTax: prior.dividendTax,
  };
}

export { RATE_KEY };

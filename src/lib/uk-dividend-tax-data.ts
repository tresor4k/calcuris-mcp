// Données fiscales UK pour le dividend tax calculator — source autoritative GOV.UK (scrapée 2026-06-29).
// England, Wales & Northern Ireland (hors Écosse, qui a ses propres bandes de revenu mais PAS de dividende —
// le dividende reste aux taux UK). Deux années : 2026/27 (live, hausse d'avril 2026) et 2025/26 (comparaison).

export type TaxYear = "2026/27" | "2025/26";

export interface DividendYearData {
  label: TaxYear;
  personalAllowance: number;     // £12,570
  paTaperStart: number;          // £100,000 (PA réduite de £1 / £2 au-delà)
  paGoneAt: number;              // £125,140
  basicBandWidth: number;        // £37,700 (largeur de la tranche de base au-dessus de la PA)
  additionalThreshold: number;   // £125,140 (revenu total où démarre le taux additionnel)
  dividendAllowance: number;     // £500
  // taux dividende par tranche
  divBasic: number;
  divHigher: number;
  divAdditional: number;
  // taux income tax (salaire/autre revenu)
  itBasic: number;
  itHigher: number;
  itAdditional: number;
}

// Seuils de revenu gelés (identiques 2025/26 et 2026/27) ; SEULS les taux DIVIDENDE changent en avril 2026.
const COMMON = {
  personalAllowance: 12570,
  paTaperStart: 100000,
  paGoneAt: 125140,
  basicBandWidth: 37700,
  additionalThreshold: 125140,
  dividendAllowance: 500,
  itBasic: 0.20,
  itHigher: 0.40,
  itAdditional: 0.45,
};

export const DIVIDEND_YEARS: Record<TaxYear, DividendYearData> = {
  // 2026/27 : hausse de 2 points des taux base & supérieur (Budget nov. 2025), additionnel inchangé. GOV.UK.
  "2026/27": { label: "2026/27", ...COMMON, divBasic: 0.1075, divHigher: 0.3575, divAdditional: 0.3935 },
  // 2025/26 : taux historiques (pour le différentiel "extra tax").
  "2025/26": { label: "2025/26", ...COMMON, divBasic: 0.0875, divHigher: 0.3375, divAdditional: 0.3935 },
};

export const DIVIDEND_SOURCE = "GOV.UK — Tax on dividends (rates from 6 April 2026), as of 2026-06-29";

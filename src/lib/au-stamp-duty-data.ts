// AUTO-GÉNÉRÉ par scripts/gen-au-stamp-duty.cjs depuis c:/tmp/calcuris_au_stamp_duty.json. NE PAS éditer à la main.
// Barèmes de droits de mutation (transfer/land transfer/conveyance duty) 2025-26 des 8 États/Territoires
// australiens (NSW, VIC, QLD, WA, SA, TAS, ACT, NT). Concessions primo-accédant + surtaxe acheteur étranger.
// Récupéré le 2026-06-29. Sources = offices du revenu de chaque État. Voir AU_STAMP_DUTY_SOURCES.
import type { TaxBracket } from "./us-tax-engine.js";

export type FhbMethod = "linear" | "cliff" | "newOnly" | "incomeTest" | "none";
export interface FhbConcession { fullExemptThreshold: number; concessionUpper: number; method: FhbMethod; note: string; }
export interface NtFormula { a: number; b: number; vDivisor: number; cutoff: number; flatTiers: [number | null, number][]; }
export interface FlatBand { lower: number; upper: number; rate: number; aboveRate: number; }
export interface FlatAbove { threshold: number; rate: number; }

export interface AuStampDutyRow {
  code: string;
  name: string;
  brackets: TaxBracket[] | null;          // barème marginal standard (null = NT, via formule)
  pprBrackets?: TaxBracket[];             // VIC : barème résidence principale (<= pprUpper)
  pprUpper?: number;                       // VIC : plafond au-delà duquel la concession PPR ne s'applique plus
  homeConcessionBrackets?: TaxBracket[];  // QLD : home concession owner-occupier
  investmentBrackets?: TaxBracket[];      // ACT : barème investisseur (non owner-occupier)
  flatBand?: FlatBand;                     // VIC : bande à taux plat sur la valeur entière + taux au-dessus
  flatAbove?: FlatAbove;                   // ACT : taux plat sur la valeur entière au-dessus d'un seuil
  ntFormula?: NtFormula;                   // NT : formule quadratique + paliers plats
  baseFee?: number;                        // TAS : minimum forfaitaire (50 $)
  foreignSurchargeRate: number;            // surtaxe acheteur étranger (décimal de la valeur, 0 si aucune)
  firstHome?: FhbConcession;
}

// 8 juridictions (6 États + 2 Territoires). Barèmes 2025-26.
export const AU_STAMP_DUTY_2026: Record<string, AuStampDutyRow> = {
  NSW: { code: "NSW", name: "New South Wales", brackets: [{ rate: 0.0125, lower: 0, upper: 17000 }, { rate: 0.015, lower: 17000, upper: 37000 }, { rate: 0.0175, lower: 37000, upper: 99000 }, { rate: 0.035, lower: 99000, upper: 372000 }, { rate: 0.045, lower: 372000, upper: 1240000 }, { rate: 0.055, lower: 1240000, upper: 3721000 }, { rate: 0.07, lower: 3721000, upper: null }], foreignSurchargeRate: 0.09, firstHome: { fullExemptThreshold: 800000, concessionUpper: 1000000, method: "linear", note: "First Home Buyers Assistance Scheme: full duty exemption on a new or existing home valued at or under $800,000, with a concessional reduced rate from $800,000 to $1,000,000 (eligible first home buyers only)." } },
  VIC: { code: "VIC", name: "Victoria", brackets: [{ rate: 0.014, lower: 0, upper: 25000 }, { rate: 0.024, lower: 25000, upper: 130000 }, { rate: 0.06, lower: 130000, upper: 960000 }], pprBrackets: [{ rate: 0.014, lower: 0, upper: 25000 }, { rate: 0.024, lower: 25000, upper: 130000 }, { rate: 0.05, lower: 130000, upper: 440000 }, { rate: 0.06, lower: 440000, upper: 550000 }], pprUpper: 550000, flatBand: { lower: 960000, upper: 2000000, rate: 0.055, aboveRate: 0.065 }, foreignSurchargeRate: 0.08, firstHome: { fullExemptThreshold: 600000, concessionUpper: 750000, method: "linear", note: "First home buyer: full duty exemption up to $600,000 and a tapering concession from $600,001 to $750,000 (no concession above $750,000). Applies to your principal place of residence." } },
  QLD: { code: "QLD", name: "Queensland", brackets: [{ rate: 0, lower: 0, upper: 5000 }, { rate: 0.015, lower: 5000, upper: 75000 }, { rate: 0.035, lower: 75000, upper: 540000 }, { rate: 0.045, lower: 540000, upper: 1000000 }, { rate: 0.0575, lower: 1000000, upper: null }], homeConcessionBrackets: [{ rate: 0.01, lower: 0, upper: 350000 }, { rate: 0.035, lower: 350000, upper: 540000 }, { rate: 0.045, lower: 540000, upper: 1000000 }, { rate: 0.0575, lower: 1000000, upper: null }], foreignSurchargeRate: 0.08, firstHome: { fullExemptThreshold: 700000, concessionUpper: 800000, method: "linear", note: "Established first home: home concession rate minus a tapered first-home concession, so duty is $0 up to $700,000 and phases out by $800,000. A first home that is a new home or vacant land (eligible from 1 May 2025) gets a full, uncapped concession." } },
  WA: { code: "WA", name: "Western Australia", brackets: [{ rate: 0.019, lower: 0, upper: 120000 }, { rate: 0.0285, lower: 120000, upper: 150000 }, { rate: 0.038, lower: 150000, upper: 360000 }, { rate: 0.0475, lower: 360000, upper: 725000 }, { rate: 0.0515, lower: 725000, upper: null }], foreignSurchargeRate: 0.07, firstHome: { fullExemptThreshold: 500000, concessionUpper: 700000, method: "linear", note: "First home owner rate of duty (from 21 March 2025): no duty up to $500,000, a concessional rate from $500,000 to $700,000 (Perth metro and Peel; $750,000 outside metro/Peel); vacant land no duty up to $350,000, concession to $450,000." } },
  SA: { code: "SA", name: "South Australia", brackets: [{ rate: 0.01, lower: 0, upper: 12000 }, { rate: 0.02, lower: 12000, upper: 30000 }, { rate: 0.03, lower: 30000, upper: 50000 }, { rate: 0.035, lower: 50000, upper: 100000 }, { rate: 0.04, lower: 100000, upper: 200000 }, { rate: 0.0425, lower: 200000, upper: 250000 }, { rate: 0.0475, lower: 250000, upper: 300000 }, { rate: 0.05, lower: 300000, upper: 500000 }, { rate: 0.055, lower: 500000, upper: null }], foreignSurchargeRate: 0.07, firstHome: { fullExemptThreshold: 0, concessionUpper: 0, method: "newOnly", note: "From 13 February 2025: full stamp duty relief with no value cap, but only for eligible new homes, off-the-plan apartments or vacant land to build a principal place of residence. Established/existing homes are not eligible. No relief applies to the foreign ownership surcharge." } },
  TAS: { code: "TAS", name: "Tasmania", brackets: [{ rate: 0, lower: 0, upper: 3000 }, { rate: 0.0175, lower: 3000, upper: 25000 }, { rate: 0.0225, lower: 25000, upper: 75000 }, { rate: 0.035, lower: 75000, upper: 200000 }, { rate: 0.04, lower: 200000, upper: 375000 }, { rate: 0.0425, lower: 375000, upper: 725000 }, { rate: 0.045, lower: 725000, upper: null }], baseFee: 50, foreignSurchargeRate: 0.08, firstHome: { fullExemptThreshold: 750000, concessionUpper: 750000, method: "cliff", note: "100% duty exemption for first home buyers of established homes valued at $750,000 or less, for transactions settling between 18 February 2024 and 30 June 2026 (the scheme closes 30 June 2026). Full duty applies above $750,000." } },
  ACT: { code: "ACT", name: "Australian Capital Territory", brackets: [{ rate: 0.0028, lower: 0, upper: 260000 }, { rate: 0.022, lower: 260000, upper: 300000 }, { rate: 0.034, lower: 300000, upper: 500000 }, { rate: 0.0432, lower: 500000, upper: 750000 }, { rate: 0.059, lower: 750000, upper: 1000000 }, { rate: 0.064, lower: 1000000, upper: 1455000 }], investmentBrackets: [{ rate: 0.012, lower: 0, upper: 200000 }, { rate: 0.022, lower: 200000, upper: 300000 }, { rate: 0.034, lower: 300000, upper: 500000 }, { rate: 0.0432, lower: 500000, upper: 750000 }, { rate: 0.059, lower: 750000, upper: 1000000 }, { rate: 0.064, lower: 1000000, upper: 1455000 }], flatAbove: { threshold: 1455000, rate: 0.0454 }, foreignSurchargeRate: 0, firstHome: { fullExemptThreshold: 1020000, concessionUpper: 1455000, method: "incomeTest", note: "Home Buyer Concession Scheme is income-tested (not value-tested): full duty concession ($0 duty) if total household taxable income is at or under the threshold (e.g. $250,000 with no dependent children, rising with children). There is no property-value cap on eligibility." } },
  NT: { code: "NT", name: "Northern Territory", brackets: null, ntFormula: { a: 0.06571441, b: 15, vDivisor: 1000, cutoff: 525000, flatTiers: [[3000000, 0.0495], [5000000, 0.0575], [null, 0.0595]] }, foreignSurchargeRate: 0, firstHome: { fullExemptThreshold: 0, concessionUpper: 0, method: "none", note: "No general first-home stamp duty concession. Support is a cash grant (HomeGrown Territory: $50,000 for first home buyers building/buying a new home) plus the House and Land Package Exemption for new house-and-land packages. No foreign purchaser surcharge in the NT." } },
};

export const AU_STAMP_DUTY_AS_OF = "2025-26";

export const AU_STAMP_DUTY_SOURCES: { label: string; url: string }[] = [
  { label: "Revenue NSW - Transfer duty rates, surcharge purchaser duty, FHBAS (2025-26)", url: "https://www.revenue.nsw.gov.au/taxes-duties-levies-royalties/transfer-duty" },
  { label: "State Revenue Office Victoria - Land transfer duty current rates, PPR rates, FHB exemption/concession, foreign purchaser additional duty", url: "https://www.sro.vic.gov.au/land-transfer-duty" },
  { label: "Queensland Revenue Office - Transfer duty rates, home concession, first home concession, AFAD", url: "https://qro.qld.gov.au/duties/transfer-duty/" },
  { label: "Government of WA (RevenueWA) - Transfer duty general rate, first home owner rate, foreign transfer duty", url: "https://www.wa.gov.au/organisation/department-of-treasury-and-finance/transfer-duty-assessment" },
  { label: "RevenueSA - Rate of stamp duty (conveyance), first home buyer relief, foreign ownership surcharge", url: "https://revenuesa.sa.gov.au/stamp-duty/rate-of-stamp-duty" },
  { label: "State Revenue Office Tasmania - Property transfer duty rates, first home (established) duty relief, foreign investor duty surcharge", url: "https://www.sro.tas.gov.au/property-transfer-duties/rates-of-duty" },
  { label: "ACT Revenue Office - Conveyance duty for non-commercial property (from 1 July 2025), Home Buyer Concession Scheme", url: "https://www.revenue.act.gov.au/rates-and-property-charges/conveyance-duty-stamp-duty/conveyance-duty-for-non-commercial-property" },
  { label: "NT Territory Revenue Office - Stamp duty (Stamp Duty Act 1978 conveyance formula + flat tiers)", url: "https://treasury.nt.gov.au/dtf/territory-revenue-office/stamp-duty" },
];

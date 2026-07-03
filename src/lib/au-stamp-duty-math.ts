// Moteur stamp duty (droits de mutation) Australie — droit dû par État/Territoire, concession primo-accédant
// et surtaxe acheteur étranger. Logique PURE, testable. Réutilise le cœur progressif partagé (us-tax-engine)
// pour les barèmes marginaux ; gère les structures non-marginales réelles de chaque juridiction : formule
// quadratique NT, bande à taux plat VIC ($960k–$2M), taux plat ACT sur la valeur entière (> $1,455,000),
// minimum forfaitaire TAS, et barèmes distincts owner-occupier vs investisseur (QLD home concession, ACT).
// Couche "estimate" honnête : achat résidentiel, concessions standard ; les concessions à test de revenu
// (ACT) ou réservées au neuf (SA) ne sont PAS déduites automatiquement (signalées dans le contenu).
import { applyBrackets, type BracketSlice, type TaxBracket } from "./us-tax-engine.js";
import { AU_STAMP_DUTY_2026, type AuStampDutyRow, type NtFormula } from "./au-stamp-duty-data.js";

export interface AuStampDutyInputs {
  propertyValue: number;
  stateCode: string;
  firstHomeBuyer: boolean;
  foreignResident: boolean;
  principalResidence: boolean; // true = owner-occupier (résidence principale) ; false = investissement
}

export interface AuStampDutyResult {
  stateCode: string;
  propertyValue: number;
  baseDuty: number;            // droit avant concession/surtaxe, sur le barème applicable
  concession: number;          // montant de la concession primo-accédant (>= 0)
  dutyAfterConcession: number; // baseDuty − concession (>= 0)
  foreignSurcharge: number;    // surtaxe acheteur étranger (>= 0)
  totalDuty: number;           // dutyAfterConcession + foreignSurcharge
  effectiveRate: number;       // totalDuty / valeur × 100
  fhbApplies: boolean;         // la concession primo a-t-elle réduit le droit ?
  fhbNote: string;             // explication (surtout newOnly / incomeTest)
  scheduleLabel: string;       // barème utilisé (standard / owner-occupier / investment / formula)
  slices: BracketSlice[];      // décomposition par tranche (vide pour NT/flat)
}

// NT : formule quadratique D = a·V² + b·V (V = valeur ÷ vDivisor) jusqu'au cutoff, puis paliers à taux plat
// sur la valeur entière.
function ntDuty(value: number, f: NtFormula): number {
  if (value <= f.cutoff) {
    const V = value / f.vDivisor;
    return f.a * V * V + f.b * V;
  }
  for (const [upTo, rate] of f.flatTiers) {
    if (upTo === null || value <= upTo) return value * rate;
  }
  return value * f.flatTiers[f.flatTiers.length - 1][1];
}

function withFee(row: AuStampDutyRow, tax: number, slices: BracketSlice[], label: string) {
  return { duty: tax + (row.baseFee || 0), slices, label };
}

// Calcule le droit "de base" (avant concession primo et surtaxe étrangère) sur le barème applicable selon
// l'usage (résidence principale vs investissement) et la valeur.
function baseDutyFor(row: AuStampDutyRow, value: number, ppr: boolean): { duty: number; slices: BracketSlice[]; label: string } {
  // NT : formule (identique owner-occupier / investissement).
  if (row.ntFormula) return { duty: ntDuty(value, row.ntFormula), slices: [], label: "formula" };

  // VIC : barème résidence principale concessionnel jusqu'à pprUpper.
  if (ppr && row.pprBrackets && row.pprUpper && value <= row.pprUpper) {
    const r = applyBrackets(value, row.pprBrackets);
    return withFee(row, r.tax, r.slices, "owner-occupier");
  }
  // VIC : bande à taux plat sur la valeur entière, puis base + taux au-dessus.
  if (row.flatBand) {
    const fb = row.flatBand;
    if (value > fb.lower && value <= fb.upper) return withFee(row, value * fb.rate, [], "standard");
    if (value > fb.upper) return withFee(row, fb.upper * fb.rate + (value - fb.upper) * fb.aboveRate, [], "standard");
    // value <= fb.lower → on continue vers le barème marginal.
  }
  // ACT : taux plat sur la valeur entière au-dessus du seuil.
  if (row.flatAbove && value > row.flatAbove.threshold) {
    return withFee(row, value * row.flatAbove.rate, [], ppr && row.investmentBrackets ? "owner-occupier" : "standard");
  }

  // Sélection du barème marginal selon l'usage.
  let brackets: TaxBracket[] | null = row.brackets;
  let label = "standard";
  if (ppr && row.homeConcessionBrackets) { brackets = row.homeConcessionBrackets; label = "owner-occupier"; } // QLD
  else if (!ppr && row.investmentBrackets) { brackets = row.investmentBrackets; label = "investment"; }        // ACT
  else if (row.investmentBrackets) { label = "owner-occupier"; }                                               // ACT défaut (ppr)
  const r = applyBrackets(value, brackets || []);
  return withFee(row, r.tax, r.slices, label);
}

export function computeAuStampDuty(inp: AuStampDutyInputs): AuStampDutyResult {
  const row = AU_STAMP_DUTY_2026[inp.stateCode] || AU_STAMP_DUTY_2026.NSW;
  const value = Math.max(inp.propertyValue || 0, 0);
  const ppr = inp.principalResidence !== false; // défaut owner-occupier

  const base = baseDutyFor(row, value, ppr);
  const baseDuty = base.duty;

  // Concession primo-accédant.
  let concession = 0;
  let fhbApplies = false;
  const fh = row.firstHome;
  if (inp.firstHomeBuyer && fh && value > 0) {
    if (fh.method === "linear") {
      if (value <= fh.fullExemptThreshold) { concession = baseDuty; fhbApplies = true; }
      else if (value < fh.concessionUpper && fh.concessionUpper > fh.fullExemptThreshold) {
        const frac = (fh.concessionUpper - value) / (fh.concessionUpper - fh.fullExemptThreshold);
        concession = baseDuty * Math.min(Math.max(frac, 0), 1);
        fhbApplies = true;
      }
    } else if (fh.method === "cliff") {
      if (value <= fh.fullExemptThreshold) { concession = baseDuty; fhbApplies = true; }
    }
    // newOnly (SA) / incomeTest (ACT) / none (NT) → pas de réduction automatique (dépend du neuf / du revenu).
  }
  const dutyAfterConcession = Math.max(baseDuty - concession, 0);

  const foreignSurcharge = inp.foreignResident ? value * row.foreignSurchargeRate : 0;
  const totalDuty = dutyAfterConcession + foreignSurcharge;
  const effectiveRate = value > 0 ? (totalDuty / value) * 100 : 0;

  return {
    stateCode: row.code,
    propertyValue: value,
    baseDuty,
    concession,
    dutyAfterConcession,
    foreignSurcharge,
    totalDuty,
    effectiveRate,
    fhbApplies,
    fhbNote: fh ? fh.note : "",
    scheduleLabel: base.label,
    slices: base.slices,
  };
}

export interface CompareOpts { firstHomeBuyer: boolean; foreignResident: boolean; principalResidence: boolean; }

// Compare le droit dû pour une même valeur dans plusieurs États (moat : "où acheter coûte le moins cher").
export function compareStates(propertyValue: number, opts: CompareOpts, codes: string[]): Record<string, AuStampDutyResult> {
  const out: Record<string, AuStampDutyResult> = {};
  for (const code of codes) {
    out[code] = computeAuStampDuty({
      propertyValue,
      stateCode: code,
      firstHomeBuyer: opts.firstHomeBuyer,
      foreignResident: opts.foreignResident,
      principalResidence: opts.principalResidence,
    });
  }
  return out;
}

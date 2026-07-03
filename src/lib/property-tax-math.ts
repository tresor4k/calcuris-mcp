// Moteur property tax US — logique pure. Impôt foncier = valeur taxable × taux effectif, avec exemption
// homestead optionnelle et ratio d'évaluation (certains états taxent un % de la valeur de marché).
export interface PropertyTaxInputs {
  homeValue: number;            // valeur de marché du logement
  ratePct: number;              // taux effectif de property tax (% de la valeur)
  exemption?: number;           // exemption homestead ($ retirés de la valeur évaluée)
  assessmentRatioPct?: number;  // % de la valeur de marché réellement évalué (défaut 100)
}

export interface PropertyTaxResult {
  assessedValue: number;        // valeur évaluée (× ratio)
  taxableValue: number;         // après exemption, clampé ≥ 0
  annualTax: number;
  monthlyTax: number;
  effectiveRatePct: number;     // annualTax / homeValue (taux effectif réel sur la valeur de marché)
}

export function computePropertyTax(inp: PropertyTaxInputs): PropertyTaxResult {
  const value = Math.max(inp.homeValue || 0, 0);
  const rate = Math.max(inp.ratePct || 0, 0) / 100;
  const ratio = Math.max(inp.assessmentRatioPct ?? 100, 0) / 100;
  const exemption = Math.max(inp.exemption || 0, 0);

  const assessedValue = value * ratio;
  const taxableValue = Math.max(assessedValue - exemption, 0);
  const annualTax = taxableValue * rate;

  return {
    assessedValue,
    taxableValue,
    annualTax,
    monthlyTax: annualTax / 12,
    effectiveRatePct: value > 0 ? (annualTax / value) * 100 : 0,
  };
}

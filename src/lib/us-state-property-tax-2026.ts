// AUTO-GÉNÉRÉ par scripts/gen-property-tax-data.cjs depuis la collecte brightdata. NE PAS éditer à la main.
// Tax Foundation (effective property tax rate by state, 2024) as republished by Rocket Mortgage (Jun 2026) and WorldPopulationReview; median annual property tax = US Census ACS 2023 1-year medians (via WorldPopulationReview); median home value = state median home value (Rocket Mortgage, 2024-2025).. effRatePct = effective real-estate property tax rate (median tax / median home value), 2024, primarily from Rocket Mortgage's Tax-Foundation-sourced table; for DC (absent from Rocket) the rate is from WorldPopulationReview (0.58%). medianTaxUsd = ACS 2023 median real-estate taxes paid (WorldPopulationReview/Rocket); small cross-source variances exist (e.g. NJ median tax $9,590 WPR vs $9,541 ACS text; TX rate 1.40% Rocket vs 1.49% WPR vs 1.31% SmartAsset county-weighted). medianHomeUsd for DC (~$715,000) is an APPROXIMATION from Census ACS (not in the Rocket table). Headline coherence verified: highest rates NJ/IL/CT/VT/NH (~1.5-1.9%), lowest HI 0.29% / AL 0.37% / AZ-UT-CO ~0.48-0.50%. All 51 jurisdictions present.
export interface PropertyTaxRow {
  effRatePct: number;   // taux effectif moyen de property tax (% de la valeur du logement)
  medianTaxUsd: number; // médiane d'impôt foncier annuel ($)
  medianHomeUsd: number;// médiane de valeur du logement ($)
}

// 51 juridictions (50 états + DC).
export const STATE_PROPERTY_TAX_2026: Record<string, PropertyTaxRow> = {
  AK: { effRatePct: 0.94, medianTaxUsd: 3901, medianHomeUsd: 266070 },
  AL: { effRatePct: 0.37, medianTaxUsd: 788, medianHomeUsd: 182264 },
  AR: { effRatePct: 0.56, medianTaxUsd: 1040, medianHomeUsd: 168761 },
  AZ: { effRatePct: 0.48, medianTaxUsd: 1879, medianHomeUsd: 274792 },
  CA: { effRatePct: 0.7, medianTaxUsd: 5124, medianHomeUsd: 788920 },
  CO: { effRatePct: 0.5, medianTaxUsd: 2602, medianHomeUsd: 551854 },
  CT: { effRatePct: 1.54, medianTaxUsd: 6575, medianHomeUsd: 414183 },
  DC: { effRatePct: 0.58, medianTaxUsd: 4312, medianHomeUsd: 715000 },
  DE: { effRatePct: 0.54, medianTaxUsd: 1768, medianHomeUsd: 389974 },
  FL: { effRatePct: 0.78, medianTaxUsd: 2730, medianHomeUsd: 387464 },
  GA: { effRatePct: 0.79, medianTaxUsd: 2341, medianHomeUsd: 329110 },
  HI: { effRatePct: 0.29, medianTaxUsd: 2239, medianHomeUsd: 841274 },
  IA: { effRatePct: 1.33, medianTaxUsd: 2897, medianHomeUsd: 219987 },
  ID: { effRatePct: 0.5, medianTaxUsd: 2038, medianHomeUsd: 462014 },
  IL: { effRatePct: 1.88, medianTaxUsd: 5298, medianHomeUsd: 273186 },
  IN: { effRatePct: 0.76, medianTaxUsd: 1614, medianHomeUsd: 244855 },
  KS: { effRatePct: 1.21, medianTaxUsd: 2798, medianHomeUsd: 230884 },
  KY: { effRatePct: 0.74, medianTaxUsd: 1544, medianHomeUsd: 217447 },
  LA: { effRatePct: 0.55, medianTaxUsd: 1180, medianHomeUsd: 201100 },
  MA: { effRatePct: 1, medianTaxUsd: 5992, medianHomeUsd: 635252 },
  MD: { effRatePct: 0.92, medianTaxUsd: 4093, medianHomeUsd: 425692 },
  ME: { effRatePct: 0.98, medianTaxUsd: 3036, medianHomeUsd: 400642 },
  MI: { effRatePct: 1.19, medianTaxUsd: 2904, medianHomeUsd: 248560 },
  MN: { effRatePct: 1, medianTaxUsd: 3357, medianHomeUsd: 337891 },
  MO: { effRatePct: 0.89, medianTaxUsd: 1948, medianHomeUsd: 251663 },
  MS: { effRatePct: 0.58, medianTaxUsd: 1215, medianHomeUsd: 181232 },
  MT: { effRatePct: 0.61, medianTaxUsd: 2693, medianHomeUsd: 459370 },
  NC: { effRatePct: 0.66, medianTaxUsd: 1896, medianHomeUsd: 331761 },
  ND: { effRatePct: 0.92, medianTaxUsd: 2468, medianHomeUsd: 269509 },
  NE: { effRatePct: 1.44, medianTaxUsd: 3549, medianHomeUsd: 264859 },
  NH: { effRatePct: 1.5, medianTaxUsd: 6667, medianHomeUsd: 487482 },
  NJ: { effRatePct: 1.88, medianTaxUsd: 9590, medianHomeUsd: 548338 },
  NM: { effRatePct: 0.63, medianTaxUsd: 1731, medianHomeUsd: 308031 },
  NV: { effRatePct: 0.5, medianTaxUsd: 2027, medianHomeUsd: 448322 },
  NY: { effRatePct: 1.3, medianTaxUsd: 6582, medianHomeUsd: 485932 },
  OH: { effRatePct: 1.36, medianTaxUsd: 2822, medianHomeUsd: 234906 },
  OK: { effRatePct: 0.79, medianTaxUsd: 1599, medianHomeUsd: 208281 },
  OR: { effRatePct: 0.81, medianTaxUsd: 3876, medianHomeUsd: 500850 },
  PA: { effRatePct: 1.26, medianTaxUsd: 3311, medianHomeUsd: 272299 },
  RI: { effRatePct: 1.12, medianTaxUsd: 4900, medianHomeUsd: 475865 },
  SC: { effRatePct: 0.49, medianTaxUsd: 1251, medianHomeUsd: 298029 },
  SD: { effRatePct: 1, medianTaxUsd: 2724, medianHomeUsd: 308842 },
  TN: { effRatePct: 0.52, medianTaxUsd: 1442, medianHomeUsd: 319167 },
  TX: { effRatePct: 1.4, medianTaxUsd: 4232, medianHomeUsd: 303321 },
  UT: { effRatePct: 0.48, medianTaxUsd: 2525, medianHomeUsd: 530787 },
  VA: { effRatePct: 0.78, medianTaxUsd: 2790, medianHomeUsd: 400201 },
  VT: { effRatePct: 1.51, medianTaxUsd: 5039, medianHomeUsd: 388919 },
  WA: { effRatePct: 0.75, medianTaxUsd: 4556, medianHomeUsd: 603837 },
  WI: { effRatePct: 1.32, medianTaxUsd: 3792, medianHomeUsd: 312361 },
  WV: { effRatePct: 0.51, medianTaxUsd: 865, medianHomeUsd: 167589 },
  WY: { effRatePct: 0.53, medianTaxUsd: 1767, medianHomeUsd: 357698 },
};

export const STATE_PROPERTY_TAX_SOURCE = {
  label: "Tax Foundation (effective property tax rate by state, 2024) as republished by Rocket Mortgage (Jun 2026) and WorldPopulationReview; median annual property tax = US Census ACS 2023 1-year medians (via WorldPopulationReview); median home value = state median home value (Rocket Mortgage, 2024-2025).",
  url: "https://taxfoundation.org/data/all/state/property-taxes-by-state-county/",
};

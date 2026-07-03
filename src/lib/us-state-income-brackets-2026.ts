// Barèmes d'impôt sur le revenu 2026 des états PROGRESSIFS (+ DC) — RÉELS, sourcés Tax Foundation.
// GÉNÉRÉ depuis c:/tmp/calcuris_state_income_brackets_2026.json (collecte brightdata Étape 0). Ne pas éditer à la main.
import type { TaxBracket } from "./us-tax-engine.js";

export interface StateBracketSet {
  single: TaxBracket[];
  mfj: TaxBracket[];
  stdDeduction?: { single: number; mfj: number };
  personalExemption?: { single: number; mfj: number; dependent: number };
  notes?: string;
}

export const STATE_BRACKETS_2026: Record<string, StateBracketSet> = {
  AL: {
    single: [{ rate: 0.02, lower: 0, upper: 500 }, { rate: 0.04, lower: 500, upper: 3000 }, { rate: 0.05, lower: 3000, upper: null }],
    mfj: [{ rate: 0.02, lower: 0, upper: 1000 }, { rate: 0.04, lower: 1000, upper: 6000 }, { rate: 0.05, lower: 6000, upper: null }],
    stdDeduction: { single: 3000, mfj: 8500 },
    personalExemption: { single: 1500, mfj: 3000, dependent: 1000 },
    notes: "Standard deduction shown is the maximum (single $3,000 / MFJ $8,500); it phases down by $25 per $500 of AGI above $25,499 (single) / $25,999 (MFJ), not below $2,500/$5,000 (footnote c). Dependent exemption $1,000 reduces to $500 for AGI>$50,000 and $300 for AGI>$100,000 (footnote uu). Federal income tax paid is partly deductible (footnote b). Some localities levy a local income tax (~0.07% avg).",
  },
  AR: {
    single: [{ rate: 0.02, lower: 0, upper: 4600 }, { rate: 0.039, lower: 4600, upper: null }],
    mfj: [{ rate: 0.02, lower: 0, upper: 4600 }, { rate: 0.039, lower: 4600, upper: null }],
    stdDeduction: { single: 2470, mfj: 4940 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "Personal exemptions are structured as credits, not income deductions: $29 (single), $58 (MFJ), $29 per dependent (footnote h). The headline brackets shown (2.00% / 3.90% over $4,600) apply to individuals with net income > $92,300; a SEPARATE lower-income tax table applies to income <= $92,300 with rates 2% (>=$5,500), 3% (>=$10,900), 3.4% (>=$15,600), 3.9% (>$25,700) — 2025 amounts (footnote g). A bracket-adjustment phase-in applies for net income $89,601-$92,700 (footnote kk). MFJ thresholds equal single.",
  },
  CA: {
    single: [{ rate: 0.01, lower: 0, upper: 11079 }, { rate: 0.02, lower: 11079, upper: 26264 }, { rate: 0.04, lower: 26264, upper: 41452 }, { rate: 0.06, lower: 41452, upper: 57542 }, { rate: 0.08, lower: 57542, upper: 72724 }, { rate: 0.093, lower: 72724, upper: 371479 }, { rate: 0.103, lower: 371479, upper: 445771 }, { rate: 0.113, lower: 445771, upper: 742953 }, { rate: 0.123, lower: 742953, upper: 1000000 }, { rate: 0.133, lower: 1000000, upper: null }],
    mfj: [{ rate: 0.01, lower: 0, upper: 22158 }, { rate: 0.02, lower: 22158, upper: 52528 }, { rate: 0.04, lower: 52528, upper: 82904 }, { rate: 0.06, lower: 82904, upper: 115084 }, { rate: 0.08, lower: 115084, upper: 145448 }, { rate: 0.093, lower: 145448, upper: 742958 }, { rate: 0.103, lower: 742958, upper: 891542 }, { rate: 0.113, lower: 891542, upper: 1000000 }, { rate: 0.123, lower: 1000000, upper: 1485906 }, { rate: 0.133, lower: 1485906, upper: null }],
    stdDeduction: { single: 5540, mfj: 11080 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "MFJ thresholds are NOT a simple 2x of single at the top (13.30% starts at $1,485,906 MFJ vs $1,000,000 single). The top 13.30% rate includes a 1% mental-health-services surtax on income over $1M (footnote l). Personal/dependent exemptions are credits ($153 single / $306 MFJ / $153 per dependent), which phase out for high AGI (footnotes h, k). Brackets indexed to inflation but top brackets not fully indexed (footnote nn). Excludes a 1.3% disability-insurance payroll tax (no wage ceiling), pushing top wage rate to ~14.6%.",
  },
  CT: {
    single: [{ rate: 0.02, lower: 0, upper: 10000 }, { rate: 0.045, lower: 10000, upper: 50000 }, { rate: 0.055, lower: 50000, upper: 100000 }, { rate: 0.06, lower: 100000, upper: 200000 }, { rate: 0.065, lower: 200000, upper: 250000 }, { rate: 0.069, lower: 250000, upper: 500000 }, { rate: 0.0699, lower: 500000, upper: null }],
    mfj: [{ rate: 0.02, lower: 0, upper: 20000 }, { rate: 0.045, lower: 20000, upper: 100000 }, { rate: 0.055, lower: 100000, upper: 200000 }, { rate: 0.06, lower: 200000, upper: 400000 }, { rate: 0.065, lower: 400000, upper: 500000 }, { rate: 0.069, lower: 500000, upper: 1000000 }, { rate: 0.0699, lower: 1000000, upper: null }],
    personalExemption: { single: 15000, mfj: 24000, dependent: 0 },
    notes: "No state standard deduction (n.a.). Personal exemption $15,000 (single) / $24,000 (MFJ) phases out by $1,000 per $1,000 of AGI above $30,000 (single) / $48,000 (MFJ) (footnote r). RECAPTURE/tax-benefit-recapture surtax: high-income taxpayers effectively pay the top rate on all income via complex phaseouts of the 2%/3% rate bands and added recapture payments (footnotes i, p) — base brackets captured here, recapture NOT modeled. Additional 1-75% personal tax credits by AGI (footnote q).",
  },
  DE: {
    single: [{ rate: 0.022, lower: 2000, upper: 5000 }, { rate: 0.039, lower: 5000, upper: 10000 }, { rate: 0.048, lower: 10000, upper: 20000 }, { rate: 0.052, lower: 20000, upper: 25000 }, { rate: 0.0555, lower: 25000, upper: 60000 }, { rate: 0.066, lower: 60000, upper: null }],
    mfj: [{ rate: 0.022, lower: 2000, upper: 5000 }, { rate: 0.039, lower: 5000, upper: 10000 }, { rate: 0.048, lower: 10000, upper: 20000 }, { rate: 0.052, lower: 20000, upper: 25000 }, { rate: 0.0555, lower: 25000, upper: 60000 }, { rate: 0.066, lower: 60000, upper: null }],
    stdDeduction: { single: 3250, mfj: 6500 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "First $2,000 of income is exempt (0%); lowest taxed bracket starts at $2,000. Personal/dependent exemptions are credits ($110 single / $220 MFJ / $110 per dependent) (footnote h). MFJ thresholds equal single (no doubling). Delaware also imposes a separate tax on lump-sum distributions (footnote s). Some localities (e.g., Wilmington) levy a flat wage tax.",
  },
  HI: {
    single: [{ rate: 0.014, lower: 0, upper: 9600 }, { rate: 0.032, lower: 9600, upper: 14400 }, { rate: 0.055, lower: 14400, upper: 19200 }, { rate: 0.064, lower: 19200, upper: 24000 }, { rate: 0.068, lower: 24000, upper: 36000 }, { rate: 0.072, lower: 36000, upper: 48000 }, { rate: 0.076, lower: 48000, upper: 125000 }, { rate: 0.079, lower: 125000, upper: 175000 }, { rate: 0.0825, lower: 175000, upper: 225000 }, { rate: 0.09, lower: 225000, upper: 275000 }, { rate: 0.1, lower: 275000, upper: 325000 }, { rate: 0.11, lower: 325000, upper: null }],
    mfj: [{ rate: 0.014, lower: 0, upper: 19200 }, { rate: 0.032, lower: 19200, upper: 28800 }, { rate: 0.055, lower: 28800, upper: 38400 }, { rate: 0.064, lower: 38400, upper: 48000 }, { rate: 0.068, lower: 48000, upper: 72000 }, { rate: 0.072, lower: 72000, upper: 96000 }, { rate: 0.076, lower: 96000, upper: 250000 }, { rate: 0.079, lower: 250000, upper: 350000 }, { rate: 0.0825, lower: 350000, upper: 450000 }, { rate: 0.09, lower: 450000, upper: 550000 }, { rate: 0.1, lower: 550000, upper: 650000 }, { rate: 0.11, lower: 650000, upper: null }],
    stdDeduction: { single: 4400, mfj: 8800 },
    personalExemption: { single: 1144, mfj: 2288, dependent: 1144 },
    notes: "MFJ thresholds are exactly 2x single. Personal exemption $1,144 per exemption (single/each spouse/dependent). 2026 inflation adjustment for std deduction/exemption not yet published — 2025 amounts shown (footnote n).",
  },
  KS: {
    single: [{ rate: 0.052, lower: 0, upper: 23000 }, { rate: 0.0558, lower: 23000, upper: null }],
    mfj: [{ rate: 0.052, lower: 0, upper: 46000 }, { rate: 0.0558, lower: 46000, upper: null }],
    stdDeduction: { single: 3605, mfj: 8240 },
    personalExemption: { single: 9160, mfj: 18320, dependent: 2320 },
    notes: "MFJ threshold is exactly 2x single ($46,000 vs $23,000). Personal exemption $9,160 (single) / $18,320 (MFJ) plus $2,320 per dependent. Some Kansas localities levy interest/dividend taxes.",
  },
  ME: {
    single: [{ rate: 0.058, lower: 0, upper: 27399 }, { rate: 0.0675, lower: 27399, upper: 64849 }, { rate: 0.0715, lower: 64849, upper: null }],
    mfj: [{ rate: 0.058, lower: 0, upper: 54849 }, { rate: 0.0675, lower: 54849, upper: 129749 }, { rate: 0.0715, lower: 129749, upper: null }],
    stdDeduction: { single: 5300, mfj: 10600 },
    personalExemption: { single: 5300, mfj: 10600, dependent: 0 },
    notes: "MFJ thresholds are 2x single. Standard deduction phases out for income over $100,000 (single) / $200,050 (MFJ); personal exemption ($5,300) phases out over $333,450 (single) / $400,100 (MFJ) (footnote y). Dependents: refundable credit of $305 (age 6+) / $610 (age 5 and under) instead of an exemption (footnote ww), so dependent exemption set to 0. Std deduction conforms to pre-OBBBA federal amount (footnote vv: $8,350/$16,700 noted there, but ME uses its own $5,300/$10,600 std).",
  },
  MD: {
    single: [{ rate: 0.02, lower: 0, upper: 1000 }, { rate: 0.03, lower: 1000, upper: 2000 }, { rate: 0.04, lower: 2000, upper: 3000 }, { rate: 0.0475, lower: 3000, upper: 100000 }, { rate: 0.05, lower: 100000, upper: 125000 }, { rate: 0.0525, lower: 125000, upper: 150000 }, { rate: 0.055, lower: 150000, upper: 250000 }, { rate: 0.0575, lower: 250000, upper: 500000 }, { rate: 0.0625, lower: 500000, upper: 1000000 }, { rate: 0.065, lower: 1000000, upper: null }],
    mfj: [{ rate: 0.02, lower: 0, upper: 1000 }, { rate: 0.03, lower: 1000, upper: 2000 }, { rate: 0.04, lower: 2000, upper: 3000 }, { rate: 0.0475, lower: 3000, upper: 150000 }, { rate: 0.05, lower: 150000, upper: 175000 }, { rate: 0.0525, lower: 175000, upper: 225000 }, { rate: 0.055, lower: 225000, upper: 300000 }, { rate: 0.0575, lower: 300000, upper: 600000 }, { rate: 0.0625, lower: 600000, upper: 1200000 }, { rate: 0.065, lower: 1200000, upper: null }],
    stdDeduction: { single: 3350, mfj: 6700 },
    personalExemption: { single: 3200, mfj: 6400, dependent: 3200 },
    notes: "MFJ thresholds differ from single in the upper brackets (not a simple 2x). Two new top brackets (6.25%, 6.50%) added retroactive to 2025. Personal/dependent exemption $3,200 phases out above $100,000/$150,000 (single) and $150,000/$200,000 (MFJ), zero above the top threshold (footnote aa). Additional 2% surtax on capital-gains income for AGI > $350,000 (footnote x) — NOT modeled. Significant local (county/Baltimore) income taxes apply (~2.4% avg) on top of state.",
  },
  MA: {
    single: [{ rate: 0.05, lower: 0, upper: 1083150 }, { rate: 0.09, lower: 1083150, upper: null }],
    mfj: [{ rate: 0.05, lower: 0, upper: 1083150 }, { rate: 0.09, lower: 1083150, upper: null }],
    personalExemption: { single: 4400, mfj: 8800, dependent: 1000 },
    notes: "Flat 5% plus a 4-point 'millionaire surtax' (total 9%) on income over $1,083,150; the $1,083,150 threshold is the SAME for single and MFJ (not doubled) (footnote rr). No standard deduction (n.a.); personal exemption $4,400 (single) / $8,800 (MFJ), $1,000 per dependent. Excludes the paid family/medical leave payroll tax.",
  },
  MN: {
    single: [{ rate: 0.0535, lower: 0, upper: 33310 }, { rate: 0.068, lower: 33310, upper: 109430 }, { rate: 0.0785, lower: 109430, upper: 203150 }, { rate: 0.0985, lower: 203150, upper: null }],
    mfj: [{ rate: 0.0535, lower: 0, upper: 48700 }, { rate: 0.068, lower: 48700, upper: 193480 }, { rate: 0.0785, lower: 193480, upper: 337930 }, { rate: 0.0985, lower: 337930, upper: null }],
    stdDeduction: { single: 15300, mfj: 30600 },
    personalExemption: { single: 0, mfj: 0, dependent: 5300 },
    notes: "MFJ thresholds differ from single (not a simple 2x). No personal exemption for filer/spouse, but $5,300 per dependent. Standard deduction phases down for high AGI (footnote cc). 1% surtax on net investment income over $1M (footnote oo) — NOT modeled.",
  },
  MO: {
    single: [{ rate: 0.02, lower: 1348, upper: 2696 }, { rate: 0.025, lower: 2696, upper: 4044 }, { rate: 0.03, lower: 4044, upper: 5392 }, { rate: 0.035, lower: 5392, upper: 6740 }, { rate: 0.04, lower: 6740, upper: 8088 }, { rate: 0.045, lower: 8088, upper: 9436 }, { rate: 0.047, lower: 9436, upper: null }],
    mfj: [{ rate: 0.02, lower: 1348, upper: 2696 }, { rate: 0.025, lower: 2696, upper: 4044 }, { rate: 0.03, lower: 4044, upper: 5392 }, { rate: 0.035, lower: 5392, upper: 6740 }, { rate: 0.04, lower: 6740, upper: 8088 }, { rate: 0.045, lower: 8088, upper: 9436 }, { rate: 0.047, lower: 9436, upper: null }],
    stdDeduction: { single: 16100, mfj: 32200 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "First $1,348 of income is exempt (0%); taxation begins at $1,348. MFJ thresholds equal single. Brackets indexed for inflation (footnote bb). Standard deduction tied to federal amount. Federal income tax paid is partly deductible (footnote b). Some localities (Kansas City, St. Louis) levy a 1% earnings tax.",
  },
  MT: {
    single: [{ rate: 0.047, lower: 0, upper: 47500 }, { rate: 0.0565, lower: 47500, upper: null }],
    mfj: [{ rate: 0.047, lower: 0, upper: 95000 }, { rate: 0.0565, lower: 95000, upper: null }],
    stdDeduction: { single: 16100, mfj: 32200 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "MFJ threshold is 2x single ($95,000 vs $47,500). Top rate reduced from 5.9% to 5.65% in 2026 (further cut to 5.4% in 2027). Standard deduction tied to federal (footnote u/o); Montana includes the federal standard deduction in its income starting point. Brackets indexed for inflation (footnote bb).",
  },
  NE: {
    single: [{ rate: 0.0246, lower: 0, upper: 4130 }, { rate: 0.0351, lower: 4130, upper: 24760 }, { rate: 0.0455, lower: 24760, upper: null }],
    mfj: [{ rate: 0.0246, lower: 0, upper: 8250 }, { rate: 0.0351, lower: 8250, upper: 49530 }, { rate: 0.0455, lower: 49530, upper: null }],
    stdDeduction: { single: 8850, mfj: 17700 },
    personalExemption: { single: 176, mfj: 352, dependent: 176 },
    notes: "MFJ thresholds ~2x single. Top rate cut from 5.2% to 4.55% in 2026 (phasedown to 3.99% by 2027). Personal/dependent exemptions are credits ($176 single / $352 MFJ / $176 per dependent) (footnote h). Brackets indexed for inflation (footnote bb).",
  },
  NJ: {
    single: [{ rate: 0.014, lower: 0, upper: 20000 }, { rate: 0.0175, lower: 20000, upper: 35000 }, { rate: 0.035, lower: 35000, upper: 40000 }, { rate: 0.0553, lower: 40000, upper: 75000 }, { rate: 0.0637, lower: 75000, upper: 500000 }, { rate: 0.0897, lower: 500000, upper: 1000000 }, { rate: 0.1075, lower: 1000000, upper: null }],
    mfj: [{ rate: 0.014, lower: 0, upper: 20000 }, { rate: 0.0175, lower: 20000, upper: 50000 }, { rate: 0.0245, lower: 50000, upper: 70000 }, { rate: 0.035, lower: 70000, upper: 80000 }, { rate: 0.0553, lower: 80000, upper: 150000 }, { rate: 0.0637, lower: 150000, upper: 500000 }, { rate: 0.0897, lower: 500000, upper: 1000000 }, { rate: 0.1075, lower: 1000000, upper: null }],
    personalExemption: { single: 1000, mfj: 2000, dependent: 1500 },
    notes: "MFJ schedule is DIFFERENT from single and has one extra bracket (an additional 2.45% band $50,000-$70,000 that single filers do not have); thresholds are NOT a doubling of single. No standard deduction (n.a.). Personal exemption $1,000 (single) / $2,000 (MFJ), $1,500 per dependent.",
  },
  NM: {
    single: [{ rate: 0.015, lower: 0, upper: 5500 }, { rate: 0.032, lower: 5500, upper: 16500 }, { rate: 0.043, lower: 16500, upper: 33500 }, { rate: 0.047, lower: 33500, upper: 66500 }, { rate: 0.049, lower: 66500, upper: 210000 }, { rate: 0.059, lower: 210000, upper: null }],
    mfj: [{ rate: 0.015, lower: 0, upper: 8000 }, { rate: 0.032, lower: 8000, upper: 25000 }, { rate: 0.043, lower: 25000, upper: 50000 }, { rate: 0.047, lower: 50000, upper: 100000 }, { rate: 0.049, lower: 100000, upper: 315000 }, { rate: 0.059, lower: 315000, upper: null }],
    stdDeduction: { single: 16100, mfj: 32200 },
    personalExemption: { single: 0, mfj: 0, dependent: 4000 },
    notes: "MFJ thresholds differ from single (not a clean 2x). Standard deduction tied to federal (footnote u/o). No personal exemption for filer/spouse, but a $4,000 deduction for all but one dependent in lieu of the suspended personal exemption (footnote jj). Brackets adjusted for inflation.",
  },
  NY: {
    single: [{ rate: 0.039, lower: 0, upper: 8500 }, { rate: 0.044, lower: 8500, upper: 11700 }, { rate: 0.0515, lower: 11700, upper: 13900 }, { rate: 0.054, lower: 13900, upper: 80650 }, { rate: 0.059, lower: 80650, upper: 215400 }, { rate: 0.0685, lower: 215400, upper: 1077550 }, { rate: 0.0965, lower: 1077550, upper: 5000000 }, { rate: 0.103, lower: 5000000, upper: 25000000 }, { rate: 0.109, lower: 25000000, upper: null }],
    mfj: [{ rate: 0.039, lower: 0, upper: 17150 }, { rate: 0.044, lower: 17150, upper: 23600 }, { rate: 0.0515, lower: 23600, upper: 27900 }, { rate: 0.054, lower: 27900, upper: 161550 }, { rate: 0.059, lower: 161550, upper: 323200 }, { rate: 0.0685, lower: 323200, upper: 2155350 }, { rate: 0.0965, lower: 2155350, upper: 5000000 }, { rate: 0.103, lower: 5000000, upper: 25000000 }, { rate: 0.109, lower: 25000000, upper: null }],
    stdDeduction: { single: 8000, mfj: 16050 },
    personalExemption: { single: 0, mfj: 0, dependent: 1000 },
    notes: "MFJ thresholds differ from single in the lower/mid brackets (not a clean 2x; top two brackets $5M and $25M are identical for both). No personal exemption for filer/spouse, $1,000 per dependent. RECAPTURE: 'tax benefit recapture' makes many high-income taxpayers pay the top rate on ALL income, plus there is a supplemental tax (footnote i) — base brackets captured, recapture/supplemental NOT modeled. Some localities (NYC, Yonkers) levy a substantial separate local income tax (~1.6% avg).",
  },
  ND: {
    single: [{ rate: 0, lower: 0, upper: 48475 }, { rate: 0.0195, lower: 48475, upper: 244825 }, { rate: 0.025, lower: 244825, upper: null }],
    mfj: [{ rate: 0, lower: 0, upper: 80975 }, { rate: 0.0195, lower: 80975, upper: 298075 }, { rate: 0.025, lower: 298075, upper: null }],
    stdDeduction: { single: 16100, mfj: 32200 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "First bracket is 0% (single up to $48,475 / MFJ up to $80,975); the Tax Foundation table omits the leading 0% row but it is part of the schedule (confirmed via ND Office of State Tax Commissioner / ND Income Tax Calculator). MFJ thresholds differ from single (not 2x). Standard deduction tied to federal (footnotes o, u); ND includes the federal standard deduction in its income starting point. Brackets indexed for inflation.",
  },
  OK: {
    single: [{ rate: 0.0025, lower: 0, upper: 1000 }, { rate: 0.0075, lower: 1000, upper: 2500 }, { rate: 0.0175, lower: 2500, upper: 3750 }, { rate: 0.0275, lower: 3750, upper: 4900 }, { rate: 0.035, lower: 4900, upper: 7200 }, { rate: 0.045, lower: 7200, upper: null }],
    mfj: [{ rate: 0.0025, lower: 0, upper: 2000 }, { rate: 0.0075, lower: 2000, upper: 5000 }, { rate: 0.0175, lower: 5000, upper: 7500 }, { rate: 0.0275, lower: 7500, upper: 9800 }, { rate: 0.035, lower: 9800, upper: 14400 }, { rate: 0.045, lower: 14400, upper: null }],
    stdDeduction: { single: 6350, mfj: 12700 },
    personalExemption: { single: 1000, mfj: 2000, dependent: 1000 },
    notes: "The Tax Foundation 2026 table shows only the top three brackets (2.50% > $3,750 single / $7,500 MFJ; 3.50%; 4.50%) as headline rates. Oklahoma's full statutory schedule has six brackets starting at 0.25%; the lower three (0.25% > $0, 0.75% > $1,000, 1.75% > $2,500 for single — doubled for MFJ) are included here from the OK Tax Commission schedule for completeness. VERIFY against OK 2026 withholding tables before production use. MFJ thresholds are 2x single. Personal exemption $1,000 per exemption.",
  },
  OR: {
    single: [{ rate: 0.0475, lower: 0, upper: 4550 }, { rate: 0.0675, lower: 4550, upper: 11400 }, { rate: 0.0875, lower: 11400, upper: 125000 }, { rate: 0.099, lower: 125000, upper: null }],
    mfj: [{ rate: 0.0475, lower: 0, upper: 9100 }, { rate: 0.0675, lower: 9100, upper: 22800 }, { rate: 0.0875, lower: 22800, upper: 250000 }, { rate: 0.099, lower: 250000, upper: null }],
    stdDeduction: { single: 2910, mfj: 5820 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "MFJ thresholds are 2x single in lower brackets and 2x at the top ($250,000 vs $125,000). Personal/dependent exemptions are credits ($256 single / $512 MFJ / $256 per dependent), disallowed if federal AGI > $100,000 single / $200,000 MFJ (footnotes h, ee). Top brackets not fully indexed (footnote nn). Some localities and the state have payroll/wage taxes.",
  },
  RI: {
    single: [{ rate: 0.0375, lower: 0, upper: 82050 }, { rate: 0.0475, lower: 82050, upper: 186450 }, { rate: 0.0599, lower: 186450, upper: null }],
    mfj: [{ rate: 0.0375, lower: 0, upper: 82050 }, { rate: 0.0475, lower: 82050, upper: 186450 }, { rate: 0.0599, lower: 186450, upper: null }],
    stdDeduction: { single: 11200, mfj: 22400 },
    personalExemption: { single: 5250, mfj: 10500, dependent: 5250 },
    notes: "MFJ thresholds EQUAL single (the brackets are not doubled). Standard deduction, personal exemption, and dependency exemption all phase out between modified federal AGI $261,000 and $290,800, eliminated above $290,800 (footnote ff). Brackets indexed for inflation.",
  },
  SC: {
    single: [{ rate: 0, lower: 0, upper: 3640 }, { rate: 0.03, lower: 3640, upper: 18230 }, { rate: 0.06, lower: 18230, upper: null }],
    mfj: [{ rate: 0, lower: 0, upper: 3640 }, { rate: 0.03, lower: 3640, upper: 18230 }, { rate: 0.06, lower: 18230, upper: null }],
    stdDeduction: { single: 8350, mfj: 16700 },
    personalExemption: { single: 0, mfj: 0, dependent: 4930 },
    notes: "First bracket is 0% (income up to $3,640). MFJ thresholds EQUAL single (not doubled). Top marginal rate shown is 6.00%; it is SCHEDULED TO REVERT to 6.2% on July 1, 2026 (footnote qq) — so the published 2026 top rate is 6.0% but mid-year it becomes 6.2%. Standard deduction tied to federal/pre-OBBBA ($8,350/$16,700, footnotes o, u, vv). No personal exemption for filer/spouse; $4,930 deduction per dependent. Brackets indexed for inflation.",
  },
  VT: {
    single: [{ rate: 0.0335, lower: 0, upper: 49400 }, { rate: 0.066, lower: 49400, upper: 119700 }, { rate: 0.076, lower: 119700, upper: 249700 }, { rate: 0.0875, lower: 249700, upper: null }],
    mfj: [{ rate: 0.0335, lower: 0, upper: 82500 }, { rate: 0.066, lower: 82500, upper: 199450 }, { rate: 0.076, lower: 199450, upper: 304000 }, { rate: 0.0875, lower: 304000, upper: null }],
    stdDeduction: { single: 7650, mfj: 15300 },
    personalExemption: { single: 5300, mfj: 10600, dependent: 5300 },
    notes: "MFJ thresholds differ from single (not a clean 2x). Personal exemption $5,300 per exemption (single/each spouse/dependent). For federal AGI > $150,000, taxpayer pays the greater of state income tax or 3% of federal AGI (footnote hh). Additional $1,250 deduction per federal Form 1040 std-deduction box checked (footnote mm). Brackets indexed for inflation.",
  },
  VA: {
    single: [{ rate: 0.02, lower: 0, upper: 3000 }, { rate: 0.03, lower: 3000, upper: 5000 }, { rate: 0.05, lower: 5000, upper: 17000 }, { rate: 0.0575, lower: 17000, upper: null }],
    mfj: [{ rate: 0.02, lower: 0, upper: 3000 }, { rate: 0.03, lower: 3000, upper: 5000 }, { rate: 0.05, lower: 5000, upper: 17000 }, { rate: 0.0575, lower: 17000, upper: null }],
    stdDeduction: { single: 8750, mfj: 17500 },
    personalExemption: { single: 930, mfj: 1860, dependent: 930 },
    notes: "MFJ thresholds EQUAL single (brackets not doubled). Personal exemption $930 per exemption. Standard deduction $8,750 (single) / $17,500 (MFJ).",
  },
  WV: {
    single: [{ rate: 0.0222, lower: 0, upper: 10000 }, { rate: 0.0296, lower: 10000, upper: 25000 }, { rate: 0.0333, lower: 25000, upper: 40000 }, { rate: 0.0444, lower: 40000, upper: 60000 }, { rate: 0.0482, lower: 60000, upper: null }],
    mfj: [{ rate: 0.0222, lower: 0, upper: 10000 }, { rate: 0.0296, lower: 10000, upper: 25000 }, { rate: 0.0333, lower: 25000, upper: 40000 }, { rate: 0.0444, lower: 40000, upper: 60000 }, { rate: 0.0482, lower: 60000, upper: null }],
    personalExemption: { single: 2000, mfj: 4000, dependent: 2000 },
    notes: "MFJ thresholds EQUAL single (brackets not doubled). No standard deduction (n.a.). Personal exemption $2,000 per exemption ($2,000 single / $4,000 MFJ / $2,000 per dependent). Some localities levy a flat municipal service/wage fee.",
  },
  WI: {
    single: [{ rate: 0.035, lower: 0, upper: 15110 }, { rate: 0.044, lower: 15110, upper: 51950 }, { rate: 0.053, lower: 51950, upper: 332720 }, { rate: 0.0765, lower: 332720, upper: null }],
    mfj: [{ rate: 0.035, lower: 0, upper: 20150 }, { rate: 0.044, lower: 20150, upper: 69260 }, { rate: 0.053, lower: 69260, upper: 443630 }, { rate: 0.0765, lower: 443630, upper: null }],
    stdDeduction: { single: 13960, mfj: 25840 },
    personalExemption: { single: 700, mfj: 1400, dependent: 700 },
    notes: "MFJ thresholds differ from single (not a clean 2x). Standard deduction is a sliding/phase-out amount: $13,960 max (single) phasing out from $20,119 to $0 at $136,453; MFJ $25,840 phasing out from $29,039 to $0 at $159,690 (footnote ii) — max amounts shown. Personal exemption $700 per exemption. Brackets indexed for inflation.",
  },
  DC: {
    single: [{ rate: 0.04, lower: 0, upper: 10000 }, { rate: 0.06, lower: 10000, upper: 40000 }, { rate: 0.065, lower: 40000, upper: 60000 }, { rate: 0.085, lower: 60000, upper: 250000 }, { rate: 0.0925, lower: 250000, upper: 500000 }, { rate: 0.0975, lower: 500000, upper: 1000000 }, { rate: 0.1075, lower: 1000000, upper: null }],
    mfj: [{ rate: 0.04, lower: 0, upper: 10000 }, { rate: 0.06, lower: 10000, upper: 40000 }, { rate: 0.065, lower: 40000, upper: 60000 }, { rate: 0.085, lower: 60000, upper: 250000 }, { rate: 0.0925, lower: 250000, upper: 500000 }, { rate: 0.0975, lower: 500000, upper: 1000000 }, { rate: 0.1075, lower: 1000000, upper: null }],
    stdDeduction: { single: 16100, mfj: 32200 },
    personalExemption: { single: 0, mfj: 0, dependent: 0 },
    notes: "MFJ thresholds EQUAL single (DC brackets are not doubled for joint filers). Standard deduction tied to federal amount ($16,100 single / $32,200 MFJ, footnote u). No DC personal exemption (suspended). Top rate 10.75% on income over $1M.",
  },
};

export const STATE_INCOME_TAX_SOURCE = {
  label: "Tax Foundation — State Individual Income Tax Rates and Brackets, 2026 (as of January 1, 2026)",
  url: "https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/",
};

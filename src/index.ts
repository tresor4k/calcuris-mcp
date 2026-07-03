#!/usr/bin/env node
// calcuris-mcp — MCP stdio server exposing the Calcuris tax engines (calcuris.com).
// All math is copied verbatim from the production site (src/lib/*.ts) — no rates are
// re-derived here. This file only wires zod input schemas to the pure functions and
// shapes the JSON response.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { computeIncomeTax, type IncomeTaxInputs } from "./lib/income-tax-math.js";
import { computePaycheck, type PaycheckInputs } from "./lib/paycheck-math.js";
import { computePropertyTax } from "./lib/property-tax-math.js";
import { STATE_PROPERTY_TAX_2026 } from "./lib/us-state-property-tax-2026.js";
import { STATE_TAX_BY_CODE } from "./lib/us-state-tax-data.js";
import { computeCaIncomeTax, compareProvinces } from "./lib/ca-income-tax-math.js";
import { computeAuIncomeTax } from "./lib/au-income-tax-math.js";
import { computeAuStampDuty, compareStates } from "./lib/au-stamp-duty-math.js";
import { computeDividendTax } from "./lib/uk-dividend-tax-math.js";

const FOOTER =
  "Estimate for guidance — 2026 rates from official sources (IRS/Tax Foundation/CRA/ATO/state revenue offices/HMRC).";

// ---- Enum tables shared by multiple tools ----
const US_STATE_CODES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID", "IL", "IN", "IA",
  "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM",
  "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA",
  "WV", "WI", "WY",
] as const;

const CA_PROVINCE_CODES = [
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
] as const;

const AU_STATE_CODES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"] as const;

const FILING_STATUSES = ["single", "mfj", "hoh", "mfs"] as const;
const PAY_FREQUENCIES = ["weekly", "biweekly", "semimonthly", "monthly"] as const;

function usStateEnumSchema(optional: boolean) {
  const base = z
    .enum(US_STATE_CODES)
    .describe(
      `Two-letter US state code (or DC for the District of Columbia). Valid codes: ${US_STATE_CODES.join(", ")}.`,
    );
  return optional ? base.optional() : base;
}

function unknownCodeError(kind: string, code: string, valid: readonly string[]): never {
  throw new Error(`Unknown ${kind} code "${code}". Valid codes: ${valid.join(", ")}.`);
}

const server = new McpServer({
  name: "calcuris-mcp",
  version: "0.1.0",
});

// ---------------------------------------------------------------------------
// 1) us_income_tax
// ---------------------------------------------------------------------------
server.registerTool(
  "us_income_tax",
  {
    title: "US federal + state income tax",
    description:
      "Computes US federal income tax (2026 IRS brackets, post-OBBBA) plus an estimated state income tax, " +
      "with a full progressive bracket breakdown. Example: { grossIncome: 95000, filingStatus: \"single\", " +
      "stateCode: \"CA\" }. " +
      FOOTER,
    inputSchema: {
      grossIncome: z.number().nonnegative().describe("Gross annual income in USD."),
      filingStatus: z
        .enum(FILING_STATUSES)
        .describe("IRS filing status: single, mfj (married filing jointly), hoh (head of household), mfs (married filing separately)."),
      stateCode: usStateEnumSchema(true).describe(
        "Optional two-letter state code to also estimate state income tax. Omit to skip state estimation.",
      ),
      preTaxContributions: z
        .number()
        .nonnegative()
        .default(0)
        .describe("Annual pre-tax 401(k)/traditional IRA contributions, reduces taxable income."),
      useItemized: z.boolean().default(false).describe("Use itemized deductions instead of the standard deduction."),
      itemizedAmount: z.number().nonnegative().default(0).describe("Total itemized deductions in USD (only used if useItemized is true and it exceeds the standard deduction)."),
      dependents: z.number().int().nonnegative().default(0).describe("Number of qualifying children for the Child Tax Credit."),
    },
  },
  async (args) => {
    const stateCode = args.stateCode ?? "";
    const inputs: IncomeTaxInputs = {
      filingStatus: args.filingStatus,
      grossIncome: args.grossIncome,
      preTaxContributions: args.preTaxContributions,
      useItemized: args.useItemized,
      itemizedAmount: args.itemizedAmount,
      dependents: args.dependents,
      stateCode,
      taxYear: 2026,
    };
    const result = computeIncomeTax(inputs);
    return jsonResult({
      result,
      source: "Calcuris US income tax engine — IRS Rev. Proc. 2025-32 (federal), Tax Foundation (state).",
      reference_url: "https://calcuris.com/us/income-tax-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 2) us_paycheck
// ---------------------------------------------------------------------------
server.registerTool(
  "us_paycheck",
  {
    title: "US paycheck / take-home pay",
    description:
      "Computes US take-home pay per pay period: federal withholding, Social Security, Medicare (+ Additional " +
      "Medicare), state tax, and net pay, for salaried or hourly workers. Example: { payType: \"salary\", " +
      "annualSalary: 80000, payFrequency: \"biweekly\", filingStatus: \"single\", stateCode: \"TX\" }. " +
      FOOTER,
    inputSchema: {
      payType: z.enum(["salary", "hourly"]).describe("Whether pay is a fixed annual salary or an hourly rate."),
      annualSalary: z.number().nonnegative().default(0).describe("Annual salary in USD (used when payType is \"salary\")."),
      hourlyRate: z.number().nonnegative().default(0).describe("Hourly rate in USD (used when payType is \"hourly\")."),
      hoursPerWeek: z.number().nonnegative().default(40).describe("Hours worked per week (used when payType is \"hourly\", or to derive an hourly-equivalent when salaried)."),
      payFrequency: z.enum(PAY_FREQUENCIES).describe("Pay period frequency."),
      filingStatus: z.enum(FILING_STATUSES).describe("IRS filing status used for federal withholding."),
      stateCode: usStateEnumSchema(true).describe("Optional two-letter state code to also withhold state tax. Omit to skip."),
      preTaxRetirement: z.number().nonnegative().default(0).describe("Pre-tax 401(k) contribution PER PAY PERIOD (reduces federal/state taxable income, not FICA)."),
      preTaxHealth: z.number().nonnegative().default(0).describe("Pre-tax health/HSA (section 125) contribution PER PAY PERIOD (reduces federal/state AND FICA taxable income)."),
      dependents: z.number().int().nonnegative().default(0).describe("Number of dependents (informational, not withheld via CTC in this engine)."),
      extraWithholding: z.number().nonnegative().default(0).describe("Additional federal withholding requested PER PAY PERIOD (W-4 line 4c)."),
    },
  },
  async (args) => {
    const stateCode = args.stateCode ?? "";
    const inputs: PaycheckInputs = {
      payType: args.payType,
      annualSalary: args.annualSalary,
      hourlyRate: args.hourlyRate,
      hoursPerWeek: args.hoursPerWeek,
      payFrequency: args.payFrequency,
      filingStatus: args.filingStatus,
      stateCode,
      preTaxRetirement: args.preTaxRetirement,
      preTaxHealth: args.preTaxHealth,
      dependents: args.dependents,
      extraWithholding: args.extraWithholding,
      taxYear: 2026,
    };
    const result = computePaycheck(inputs);
    return jsonResult({
      result,
      source: "Calcuris US paycheck engine — IRS Rev. Proc. 2025-32, SSA/IRS FICA limits 2026, Tax Foundation (state).",
      reference_url: "https://calcuris.com/us/paycheck-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 3) us_property_tax
// ---------------------------------------------------------------------------
server.registerTool(
  "us_property_tax",
  {
    title: "US property tax",
    description:
      "Estimates annual/monthly US property tax from a home value and either a custom rate or a state's real " +
      "2026 effective property tax rate. Example: { homeValue: 350000, stateCode: \"NJ\" }. " +
      FOOTER,
    inputSchema: {
      homeValue: z.number().nonnegative().describe("Market value of the home in USD."),
      stateCode: usStateEnumSchema(true).describe(
        "Optional two-letter state code. When provided (and ratePct is not), the state's real 2026 effective property tax rate is used automatically.",
      ),
      ratePct: z.number().nonnegative().optional().describe("Optional custom effective property tax rate (%). Overrides the state's rate if both are given."),
      exemption: z.number().nonnegative().default(0).describe("Homestead exemption amount in USD, subtracted from the assessed value."),
      assessmentRatioPct: z.number().positive().default(100).describe("Percent of market value actually assessed (default 100; some states assess less than market value)."),
    },
  },
  async (args) => {
    let ratePct = args.ratePct;
    let stateRow: { effRatePct: number; medianTaxUsd: number; medianHomeUsd: number } | undefined;
    if (args.stateCode) {
      stateRow = STATE_PROPERTY_TAX_2026[args.stateCode];
      if (!stateRow) unknownCodeError("US state", args.stateCode, US_STATE_CODES);
      if (ratePct === undefined) ratePct = stateRow.effRatePct;
    }
    if (ratePct === undefined) {
      throw new Error("Provide either stateCode (to use the state's real effective rate) or ratePct.");
    }
    const result = computePropertyTax({
      homeValue: args.homeValue,
      ratePct,
      exemption: args.exemption,
      assessmentRatioPct: args.assessmentRatioPct,
    });
    return jsonResult({
      result,
      stateBaseline: stateRow
        ? { stateCode: args.stateCode, effectiveRatePct: stateRow.effRatePct, medianTaxUsd: stateRow.medianTaxUsd, medianHomeUsd: stateRow.medianHomeUsd }
        : undefined,
      source: "Calcuris US property tax engine — state effective rates from Tax Foundation / Census ACS 2026 dataset.",
      reference_url: "https://calcuris.com/us/property-tax-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 4) ca_income_tax
// ---------------------------------------------------------------------------
server.registerTool(
  "ca_income_tax",
  {
    title: "Canada federal + provincial income tax",
    description:
      "Computes Canadian federal + provincial/territorial income tax, CPP/QPP (+ CPP2/QPP2), EI/QPIP, and net " +
      "take-home pay for a given province, 2026 rates. Example: { grossIncome: 75000, provinceCode: \"ON\" }. " +
      "Set compareAllProvinces: true to get every province/territory side by side. " +
      FOOTER,
    inputSchema: {
      grossIncome: z.number().nonnegative().describe("Annual employment income in CAD."),
      provinceCode: z.enum(CA_PROVINCE_CODES).describe(`Two-letter province/territory code. Valid codes: ${CA_PROVINCE_CODES.join(", ")}.`),
      rrspContribution: z.number().nonnegative().default(0).describe("Annual RRSP contribution in CAD (deducted from taxable income)."),
      compareAllProvinces: z.boolean().default(false).describe("If true, also return the same calculation for every province/territory (ignores provinceCode for the comparison table, but a single result for provinceCode is still returned as \"result\")."),
    },
  },
  async (args) => {
    const result = computeCaIncomeTax({
      grossIncome: args.grossIncome,
      provinceCode: args.provinceCode,
      rrspContribution: args.rrspContribution,
    });
    const comparison = args.compareAllProvinces
      ? compareProvinces(args.grossIncome, args.rrspContribution, [...CA_PROVINCE_CODES])
      : undefined;
    return jsonResult({
      result,
      comparison,
      source: "Calcuris Canada income tax engine — CRA / Revenu Québec 2026 brackets and payroll rates.",
      reference_url: "https://calcuris.com/ca/income-tax-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 5) au_income_tax
// ---------------------------------------------------------------------------
server.registerTool(
  "au_income_tax",
  {
    title: "Australia resident income tax",
    description:
      "Computes Australian resident income tax (2025-26 ATO brackets) plus Medicare levy, Medicare levy " +
      "surcharge, LITO offset, and HELP/HECS repayment. Example: { taxableIncome: 95000, privateHospitalCover: " +
      "true, hasHelpDebt: false }. " +
      FOOTER,
    inputSchema: {
      taxableIncome: z.number().nonnegative().describe("Annual taxable income in AUD."),
      privateHospitalCover: z.boolean().default(true).describe("True if covered by private hospital insurance (avoids the Medicare Levy Surcharge)."),
      hasHelpDebt: z.boolean().default(false).describe("True if the taxpayer has an outstanding HELP/HECS debt (triggers compulsory repayment)."),
    },
  },
  async (args) => {
    const result = computeAuIncomeTax(args);
    return jsonResult({
      result,
      source: "Calcuris Australia income tax engine — ATO 2025-26 individual tax rates, Medicare levy, LITO, HELP repayment thresholds.",
      reference_url: "https://calcuris.com/au/income-tax-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 6) au_stamp_duty
// ---------------------------------------------------------------------------
server.registerTool(
  "au_stamp_duty",
  {
    title: "Australia stamp duty (land transfer duty)",
    description:
      "Computes Australian state/territory stamp duty on a property purchase, including first-home-buyer " +
      "concessions and the foreign purchaser surcharge where applicable. Example: { propertyValue: 750000, " +
      "stateCode: \"NSW\", firstHomeBuyer: false, foreignResident: false, principalResidence: true }. Set " +
      "compareAllStates: true to compare every state/territory for the same property value. " +
      FOOTER,
    inputSchema: {
      propertyValue: z.number().nonnegative().describe("Purchase price / property value in AUD."),
      stateCode: z.enum(AU_STATE_CODES).describe(`State/territory code. Valid codes: ${AU_STATE_CODES.join(", ")}.`),
      firstHomeBuyer: z.boolean().default(false).describe("True if the buyer qualifies as a first home buyer (applies concession where available)."),
      foreignResident: z.boolean().default(false).describe("True if the buyer is a foreign person (applies the foreign purchaser surcharge)."),
      principalResidence: z.boolean().default(true).describe("True if this will be the buyer's principal place of residence (owner-occupier); false for an investment purchase."),
      compareAllStates: z.boolean().default(false).describe("If true, also return the same calculation for every state/territory."),
    },
  },
  async (args) => {
    const result = computeAuStampDuty({
      propertyValue: args.propertyValue,
      stateCode: args.stateCode,
      firstHomeBuyer: args.firstHomeBuyer,
      foreignResident: args.foreignResident,
      principalResidence: args.principalResidence,
    });
    const comparison = args.compareAllStates
      ? compareStates(
          args.propertyValue,
          { firstHomeBuyer: args.firstHomeBuyer, foreignResident: args.foreignResident, principalResidence: args.principalResidence },
          [...AU_STATE_CODES],
        )
      : undefined;
    return jsonResult({
      result,
      comparison,
      source: "Calcuris Australia stamp duty engine — state/territory revenue office schedules 2026.",
      reference_url: "https://calcuris.com/au/stamp-duty-calculator/",
    });
  },
);

// ---------------------------------------------------------------------------
// 7) uk_dividend_tax
// ---------------------------------------------------------------------------
server.registerTool(
  "uk_dividend_tax",
  {
    title: "UK dividend tax",
    description:
      "Computes UK dividend tax using HMRC's stacking method (dividends sit on top of other income), including " +
      "the tapered Personal Allowance and the £500 dividend allowance, with a year-over-year comparison. " +
      "Example: { otherIncome: 40000, dividends: 15000, year: \"2026/27\" }. " +
      FOOTER,
    inputSchema: {
      otherIncome: z.number().nonnegative().describe("Salary / other taxable income in GBP, excluding dividends."),
      dividends: z.number().nonnegative().describe("Gross dividends received in GBP."),
      year: z.enum(["2026/27", "2025/26"]).describe("UK tax year."),
    },
  },
  async (args) => {
    const result = computeDividendTax(args);
    return jsonResult({
      result,
      source: "Calcuris UK dividend tax engine — HMRC dividend allowance, Personal Allowance taper, Income Tax bands.",
      reference_url: "https://calcuris.com/uk/dividend-tax-calculator/",
    });
  },
);

function jsonResult(payload: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("calcuris-mcp fatal error:", err);
  process.exit(1);
});

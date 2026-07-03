// Smoke test for calcuris-mcp. Spawns the built server over stdio, lists tools, and calls a
// handful of tools with known-good reference values (independently verified against the pure
// engine functions in src/lib before writing this test). Exits 1 on any failure. Offline only.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.join(__dirname, "..", "dist", "index.js");

let failures = 0;

function assert(condition, message) {
  if (!condition) {
    failures += 1;
    console.error(`FAIL: ${message}`);
  } else {
    console.log(`ok - ${message}`);
  }
}

function approx(actual, expected, tolerance, label) {
  const diff = Math.abs(actual - expected);
  assert(diff <= tolerance, `${label}: expected ~${expected} (±${tolerance}), got ${actual} (diff ${diff.toFixed(4)})`);
}

function parseResult(callResult) {
  const text = callResult.content?.[0]?.text;
  assert(typeof text === "string", "tool response has text content");
  return JSON.parse(text);
}

async function main() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverEntry],
  });
  const client = new Client({ name: "calcuris-mcp-smoke-test", version: "0.1.0" });
  await client.connect(transport);

  try {
    // --- tools/list ---
    const { tools } = await client.listTools();
    assert(tools.length === 7, `tools/list returns 7 tools (got ${tools.length})`);
    const names = tools.map((t) => t.name).sort();
    console.log("tools:", names.join(", "));
    for (const expected of [
      "us_income_tax",
      "us_paycheck",
      "us_property_tax",
      "ca_income_tax",
      "au_income_tax",
      "au_stamp_duty",
      "uk_dividend_tax",
    ]) {
      assert(names.includes(expected), `tools/list includes ${expected}`);
    }

    // --- ca_income_tax: ON, $75,000, no RRSP → net take-home ≈ C$57,466 (±$2) ---
    const ca = parseResult(
      await client.callTool({
        name: "ca_income_tax",
        arguments: { grossIncome: 75000, provinceCode: "ON", rrspContribution: 0 },
      }),
    );
    approx(ca.result.netIncome, 57466, 2, "ca_income_tax ON $75,000 net income");
    assert(ca.reference_url === "https://calcuris.com/ca/income-tax-calculator/", "ca_income_tax reference_url");

    // --- au_stamp_duty: NSW, $750,000, owner-occupier, non-FHB, non-foreign → duty ≈ A$28,163 (±$2) ---
    const au = parseResult(
      await client.callTool({
        name: "au_stamp_duty",
        arguments: {
          propertyValue: 750000,
          stateCode: "NSW",
          firstHomeBuyer: false,
          foreignResident: false,
          principalResidence: true,
        },
      }),
    );
    approx(au.result.totalDuty, 28163, 2, "au_stamp_duty NSW $750,000 total duty");
    assert(au.reference_url === "https://calcuris.com/au/stamp-duty-calculator/", "au_stamp_duty reference_url");

    // --- us_property_tax: HI (eff. rate 0.29%) on a $350,000 home → 350000 * 0.29% = $1,015 ---
    const usHi = parseResult(
      await client.callTool({
        name: "us_property_tax",
        arguments: { homeValue: 350000, stateCode: "HI" },
      }),
    );
    approx(usHi.result.annualTax, 1015, 1, "us_property_tax HI $350,000 home annual tax");
    assert(usHi.stateBaseline.effectiveRatePct === 0.29, "us_property_tax HI baseline rate is 0.29%");

    // --- us_property_tax: NJ (eff. rate 1.88%) on a $350,000 home → 350000 * 1.88% = $6,580 ---
    const usNj = parseResult(
      await client.callTool({
        name: "us_property_tax",
        arguments: { homeValue: 350000, stateCode: "NJ" },
      }),
    );
    approx(usNj.result.annualTax, 6580, 1, "us_property_tax NJ $350,000 home annual tax");

    // --- Unknown code produces a clear MCP tool error, not a silent fallback ---
    const badState = await client.callTool({
      name: "us_property_tax",
      arguments: { homeValue: 100000, stateCode: "ZZ" },
    });
    assert(badState.isError === true, "us_property_tax rejects an invalid stateCode enum value (isError: true)");
    const badStateText = badState.content?.[0]?.text ?? "";
    assert(/ZZ/.test(badStateText), "us_property_tax error message references the invalid code");
  } finally {
    await client.close();
  }

  if (failures > 0) {
    console.error(`\n${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll smoke checks passed.");
}

main().catch((err) => {
  console.error("smoke test crashed:", err);
  process.exit(1);
});

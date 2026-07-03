# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-03

### Added

- Initial release of `calcuris-mcp`, an MCP stdio server exposing the
  Calcuris (calcuris.com) tax engines. Seven tools:
  - `us_income_tax` — US federal (2026 IRS brackets, post-OBBBA) + estimated
    state income tax, with progressive bracket breakdown.
  - `us_paycheck` — US take-home pay per pay period (federal withholding,
    Social Security, Medicare, Additional Medicare, state tax).
  - `us_property_tax` — annual/monthly US property tax from a home value and
    either a custom rate or a state's real 2026 effective rate.
  - `ca_income_tax` — Canadian federal + provincial/territorial income tax,
    CPP/QPP + CPP2/QPP2, EI/QPIP, net take-home pay; optional
    `compareAllProvinces`.
  - `au_income_tax` — Australian resident income tax (2025-26 ATO brackets)
    + Medicare levy, Medicare Levy Surcharge, LITO, HELP/HECS repayment.
  - `au_stamp_duty` — Australian state/territory stamp duty with
    first-home-buyer concessions and foreign purchaser surcharge; optional
    `compareAllStates`.
  - `uk_dividend_tax` — UK dividend tax (HMRC stacking method, tapered
    Personal Allowance, £500 dividend allowance, year-over-year comparison).

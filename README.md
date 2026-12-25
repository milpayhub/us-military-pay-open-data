# US Military Pay, BAH & VA COLA Open Dataset (2026–2027)

[![Validate Datasets](https://github.com/milpayhub/us-military-pay-open-data/actions/workflows/validate.yml/badge.svg)](https://github.com/milpayhub/us-military-pay-open-data/actions/workflows/validate.yml)

Machine-readable `JSON` and `CSV` reference datasets for U.S. military basic pay, 2027 DFAS/VA/retiree pay dates, **2027 official DoD BAS rates**, **2027 DoD/DTMO BAH tables (299 MHAs + 40,952 ZIPs)**, **2027 VA disability compensation rates (3.6% COLA)**, and statutory deployment, PCS/JTR, retirement, and 2027 TSP limits.

Curated and verified against primary `.gov` and `.mil` sources by [MilPayHub](https://milpayhub.com/) (last full source audit: **2026-12-24**).

> **Non-Affiliation Disclaimer:** This is an independent, unofficial open dataset maintained for informational and software development purposes. It is **not affiliated with, endorsed by, or sponsored by** the U.S. Department of Defense (DoD), Defense Finance and Accounting Service (DFAS), Department of Veterans Affairs (VA), Internal Revenue Service (IRS), Office of Personnel Management (OPM), USAA, or Navy Federal Credit Union. Always confirm official pay amounts and deposit dates with your LES, [dfas.mil](https://www.dfas.mil/), [va.gov](https://www.va.gov/), or your financial institution.

---

## Dataset Status & Official Sources (As of 2026-12-24)

| File (`data/json/` & `data/csv/`) | Coverage | Effective Date | Status | Primary Official Source |
| --- | --- | --- | --- | --- |
| `base-pay-2026.json`<br>`base-pay-2026.csv` | 2026 DFAS basic pay table (27 grades × 22 YOS brackets) + 2027 pay-raise parameters | `2026-01-01` | **Enacted** (2026 base pay). *2027 update:* 119th Congress adjourned *sine die* without enacting `H.R. 11244`; `3.6%` statutory ECI baseline (`37 U.S.C. § 1009`) applies pending White House EO & DFAS 2027 table release | [DFAS Pay Tables](https://www.dfas.mil/MilitaryMembers/payentitlements/Pay-Tables/) |
| `bah-2027-full.json`<br>`bah-2027-mha.csv` | 2027 & 2026 BAH rates across 299 MHAs + 39 `ZZ` County Cost Groups (`338` rate tables × 24 grades × With/Without Dependents), `40,952` ZIP → MHA mappings, `42` base aliases | `2027-01-01` | **Enacted** (announced Dec 10, 2026; avg `+2.3%`) | [DTMO BAH Rate Lookup](https://www.travel.dod.mil/Allowances/Basic-Allowance-for-Housing/BAH-Rate-Lookup/) |
| `special-pay-2027.json`<br>`pcs-weight-allowances.csv` | **2027 DoD BAS** (`$486.80` Enlisted / `$335.38` Officer / `$973.60` BAS II), `bas_2026` baseline, Oct 2026 Deployment (`HFP`/`IDP`/`FSA`/`CZTE`), FY27 JTR/PCS, Retirement, 2027 TSP | `2027-01-01` (BAS/TSP) / Varies | **Enacted**: 2027 DoD BAS (`+2.1%`, DFAS table mirror pending), Oct 2026 deployment pays, FY27 Per Diem (`$181`), `IRS Notice 2026-66` (`$25,500` TSP cap) | [DoD BAS Rates](https://militarypay.defense.gov/Pay/Allowances/BAS/) / IRS / JTR |
| `va-rates-2027.json`<br>`va-rates-2027.csv` | 2027 VA disability monthly compensation (10%–100%, 122 table entries: flat, no children, with children, added amounts) | `2026-12-01` (1st check `2026-12-31`) | **Enacted** (`3.6%` COLA; 122/122 cells verified directly against `va.gov`) | [VA Disability Rates](https://www.va.gov/disability/compensation-rates/veteran-rates/) |
| `pay-dates-2027.json`<br>`pay-dates-2027-{active,retiree,va}.csv` | 2027 Active Duty (24 periods), Retiree/SBP (13 months, Dec 2026–Dec 2027), VA Disability (13 months) | `2026-12-31` – `2028-01-03` | Derived from DFAS/VA statutory schedules & OPM holiday rules (`nfcu`/`usaa` dates are historical estimates) | DFAS / VA / OPM |

See [SOURCES.md](SOURCES.md) for the complete audit log and statutory citations.

---

## Schema Overview

### 1. `data/json/base-pay-2026.json`
- Top-level metadata: `effective_date` (`"2026-01-01"`), `raise_pct_2026` (`3.8`), `exec_level_ii_cap_monthly` (`18999.90`), `exec_level_v_cap_monthly` (`15408.30`), `e1_lt_4mo` (`2225.70`), `source`.
- `yos_brackets`: Array of 22 length-of-service bracket objects (`{ key, label, min_yos, max_yos }`) from `le2` through `gt40`.
- `grades`: Object keyed by 27 pay grades (`E-1`–`E-9`, `W-1`–`W-5`, `O-1E`–`O-3E`, `O-1`–`O-10`), each holding a 22-element monthly USD array aligned with `yos_brackets` (`null` where grade/YOS is not applicable).
- `plans_2027`: Parameterized comparison scenarios — `eci` (`3.6%` statutory `37 U.S.C. § 1009` baseline), `ndaa` (*expired 119th Congress `H.R. 11244` compromise `6%/5%` comparison*), `765` (`7-6-5%`), and `official_2026` (`0%`).

### 2. `data/json/bah-2027-full.json`
- Top-level metadata: `v` (`"2027-dtmo-20261210"`), `source`, `mhaCount` (`299`), `zzCount` (`39`), `rateRows` (`338`), `zipCount` (`40952`).
- `grades`: 24 BAH pay grades (`E-1`–`E-9`, `W-1`–`W-5`, `O-1E`–`O-3E`, `O-1`–`O-7`).
- `codes` / `names`: 339 parallel entries (`338` CONUS/Hawaii/Alaska rate rows + index `338` `"XX499"` OCONUS/OHA marker).
- `w27`, `wo27`, `w26`, `wo26`: `338 × 24` integer monthly USD matrices for 2027/2026 With-Dependents and Without-Dependents rates.
- `zips`: Map of `40,952` 5-digit U.S. ZIP codes to MHA / County Cost Group codes.
- `aliases`: Map of `42` major military installations (including updated and legacy names) to `{ mha, zip }`.

### 3. `data/json/pay-dates-2027.json`
- `year`: `2027`
- `active_duty` (24 entries): `{ period, official, nfcu, usaa, note }`
- `retiree` (13 entries, `December 2026`–`December 2027`): `{ entitlement, official, sbp, note }`
- `va_disability` (13 entries, `December 2026`–`December 2027`): `{ entitlement, official, note }`

### 4. `data/json/special-pay-2027.json`
- `bas_2027`: Official 2027 DoD BAS (`{ enlisted: 486.80, officer: 335.38, bas_ii_enlisted: 973.60, effective_date: "2027-01-01", increase_pct: 2.1, source, status }`).
- `bas_2026`: 2026 DFAS BAS (`{ enlisted: 476.95, officer: 328.48, bas_ii_enlisted: 953.90, status }`).
- `bah_2027`: Headline summary (`avg_increase_pct: 2.3`, `announced_date: "2026-12-10"`, `effective_date: "2027-01-01"`, `dtmo_lookup_url`).
- `deployment`: `{ hfp_monthly, idp_monthly, idp_daily, fsa_monthly, fsa_daily, hdp_l_tiers, sdp_apr, sdp_max_deposit, czte_highest_enlisted_grade, czte_highest_enlisted_role, czte_sma_base_2026, note }`.
- `pcs_jtr`: `{ malt_per_mile, malt_effective, per_diem_conus_fy2027, per_diem_dep_12_plus_pct, per_diem_dep_under_12_pct, miles_first_day, miles_per_day_after, weight_allowances }`.
- `retirement`: `{ brs_multiplier, high3_multiplier, tsp_auto_pct, tsp_max_match_pct, cola_2027_pct }`.
- `tsp_2027`: `{ irs_notice, elective_deferral_limit, catchup_50_plus, super_catchup_60_63, annual_additions_limit_415c, mandatory_roth_catchup_wage_threshold, brs_auto_pct, brs_max_match_pct, default_annual_return_pct }`.

### 5. `data/json/va-rates-2027.json`
- Metadata: `effective_date` (`"2026-12-01"`), `first_payment_date` (`"2026-12-31"`), `cola_pct` (`3.6`), `source`.
- `flat_rates`: `{ "10": 186.92, "20": 369.5 }`.
- `no_children` (`"30"`–`"100"`): `{ veteran_alone, spouse_only, spouse_1parent, spouse_2parents, 1parent_only, 2parents_only }`.
- `with_children` (`"30"`–`"100"`): `{ 1child_only, 1child_spouse, 1child_spouse_1parent, 1child_spouse_2parents, 1child_1parent, 1child_2parents }`.
- `added_amounts` (`"30"`–`"100"`): `{ spouse_aa, add_child_under_18, add_child_school_18_plus }`.

---

## Quick Start

### JavaScript / Node.js (`fetch`)
```js
const baseUrl = "https://raw.githubusercontent.com/milpayhub/us-military-pay-open-data/main/data/json";

const payDates = await fetch(`${baseUrl}/pay-dates-2027.json`).then((r) => r.json());
console.log("Next Active Duty paydays:", payDates.active_duty.slice(0, 3));

const bah = await fetch(`${baseUrl}/bah-2027-full.json`).then((r) => r.json());
const mha = bah.zips["76544"]; // TX286 (Fort Cavazos / Fort Hood)
const rowIdx = bah.codes.indexOf(mha);
const e5Idx = bah.grades.indexOf("E-5");
console.log("2027 E-5 With-Dep BAH for 76544:", bah.w27[rowIdx][e5Idx]);
```

### Python
```python
import json
import urllib.request

url = "https://raw.githubusercontent.com/milpayhub/us-military-pay-open-data/main/data/json/va-rates-2027.json"
with urllib.request.urlopen(url) as resp:
    va = json.load(resp)

print("100% veteran alone (2027):", va["no_children"]["100"]["veteran_alone"])
```

### Local Validation & CSV Generation
Requires Node.js >= 20 with zero external npm dependencies:
```bash
node scripts/build-csv.mjs
node scripts/validate.mjs
```

---

## Interactive Calculators & Reference Pages

Interactive calculators, printable tables, and `.ics` calendars powered by these verified datasets (free, no login required):

- [2027 Military Pay Calculator (Home)](https://milpayhub.com/)
- [2027 Military Pay Chart](https://milpayhub.com/2027-military-pay-chart)
- [2027 Military Pay Dates](https://milpayhub.com/2027-military-pay-dates)
- [2027 Military Pay Raise Tracker](https://milpayhub.com/2027-military-pay-raise)
- [2027 BAH Calculator](https://milpayhub.com/bah-calculator)
- [Dual-Military BAH Calculator](https://milpayhub.com/dual-military-bah-calculator)
- [2027 VA Disability Calculator](https://milpayhub.com/2027-va-disability-calculator)
- [Deployment Pay & CZTE Calculator](https://milpayhub.com/deployment-pay-calculator)
- [Drill Pay Calculator (Guard & Reserve)](https://milpayhub.com/drill-pay-calculator)
- [Military Retirement Calculator (BRS vs. High-3)](https://milpayhub.com/military-retirement-calculator)
- [PCS Move & PPM Calculator](https://milpayhub.com/pcs-move-calculator)
- [About & Data Methodology](https://milpayhub.com/about)

---

## Corrections & Contributing

Spotted a rounding discrepancy or an official DFAS/DTMO/VA update?
- Open a GitHub Issue or Pull Request citing the official `.gov` or `.mil` URL (CI runs `node scripts/validate.mjs` on all PRs).
- Or contact **contact@milpayhub.com**.

## License

- **Datasets** (`data/json/`, `data/csv/`): [CC0 1.0 Universal](LICENSE-DATA) (U.S. federal public-domain rate tables).
- **Scripts & validation code** (`scripts/`, `.github/`): [MIT License](LICENSE-CODE).

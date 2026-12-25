# Changelog

All notable dataset releases and statutory updates are documented in this file.

## [v2027.0] - 2026-12-24

Initial public dataset release (`CC0-1.0` data / `MIT` scripts), verified against primary `.gov` and `.mil` sources as of **December 24, 2026**:

### Added Datasets (`data/json/` & `data/csv/`)
- **`base-pay-2026.json` & `base-pay-2026.csv`**: Official 2026 DFAS basic pay table (`3.8%` raise, effective Jan 1, 2026; 27 grades × 22 YOS brackets; `EX-II` `$18,999.90` / `EX-V` `$15,408.30` monthly caps) plus `plans_2027` parameters (`3.6%` statutory ECI baseline under `37 U.S.C. § 1009`, historical `H.R. 11244` `6%/5%` compromise expired with adjournment of the 119th Congress, and `7-6-5%`).
- **`bah-2027-full.json` & `bah-2027-mha.csv`**: Full 2027 DoD/DTMO Basic Allowance for Housing rate tables (`299` MHAs + `39` ZZ County Cost Groups = `338` rate tables × `24` pay grades × With/Without Dependents for 2026 & 2027, `40,952` ZIP-to-MHA mappings, `42` installation aliases, `XX499` OHA marker; effective Jan 1, 2027).
- **`special-pay-2027.json` & `pcs-weight-allowances.csv`**:
  - Official **2027 DoD BAS rates** (`+2.1%`, effective Jan 1, 2027): Enlisted `$486.80/mo`, Officer `$335.38/mo`, Enlisted BAS II `$973.60/mo` (while retaining `bas_2026` `$476.95 / $328.48 / $953.90`).
  - Statutory Oct 2026 deployment rates (`HFP` `$450/mo`, `IDP` `$275/mo`, `FSA` `$300/mo`, `26 U.S.C. § 112(c)(5)` Sergeant Major of the Army CZTE cap `$11,166.90/mo` 2026 base).
  - FY 2027 JTR PCS parameters (`MALT` `$0.235/mi`, CONUS per diem `$181.00`, 27-grade HHG weight allowances).
  - 2027 IRS TSP contribution limits (`IRS Notice 2026-66 / IR-2026-136`: `$25,500` elective deferral, `$8,500` age 50+ catch-up, `$11,750` age 60–63 super catch-up, `$75,000` 415(c) cap).
- **`va-rates-2027.json` & `va-rates-2027.csv`**: 2027 VA disability compensation rates (`3.6%` COLA, effective Dec 1, 2026; first payment Dec 31, 2026), verified 122/122 cells directly against `va.gov` (including the 80% 1-parent-only rate `$2,323.83`).
- **`pay-dates-2027.json` & `pay-dates-2027-{active,retiree,va}.csv`**: 2027 Active Duty (24 periods), Retiree/SBP (13 months, Dec 2026–Dec 2027), and VA Disability (13 months) payment schedules.

### Tooling & CI
- Added deterministic CSV export (`scripts/build-csv.mjs`), comprehensive schema/arithmetic/parity validator (`scripts/validate.mjs`), CI validation workflow (`.github/workflows/validate.yml`), and automated release workflow (`.github/workflows/release.yml`).

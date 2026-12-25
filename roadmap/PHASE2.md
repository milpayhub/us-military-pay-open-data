# Dataset Expansion Roadmap

> No placeholder or synthetic datasets are committed before official `.gov` / `.mil` verification.

## Delivered in `v2027.0` (2026-12-24)
- `data/json/bah-2027-full.json` & `data/csv/bah-2027-mha.csv` (Full 2027 DoD/DTMO BAH rates across 299 MHAs, 39 ZZ County Cost Groups, and 40,952 ZIPs) — completed ahead of original schedule.
- Official 2027 DoD BAS (`$486.80 / $335.38 / $973.60`) integrated in `data/json/special-pay-2027.json`.
- 122/122 VA 2027 COLA cells reconciled against live `va.gov` with automated cross-column arithmetic validation.

## Planned for `v2027.1`
1. **`data/json/base-pay-2027.json` & `data/csv/base-pay-2027.csv`**:
   - Add official enacted 2027 basic pay tables once the White House Executive Order (*Adjustments of Certain Rates of Pay*) and DFAS 2027 basic pay schedules are published (`3.6%` ECI baseline or subsequent Congressional override).
2. **`data/json/tsp-limits-2024-2027.json`**:
   - Extract standalone multi-year historical TSP elective deferral, catch-up, and § 415(c) limits (`2024–2027`) alongside `special-pay-2027.json`.
3. **Interactive Calculator Links Sync**:
   - Once scheduled MilPayHub tools (`/2027-military-retirement-pay-chart`, `/tsp-calculator`) are live with `HTTP 200`, add clean reference links to `README.md`.

## Planned for `v2028.0` (Q4 2027)
- Roll forward 2028 VA disability COLA rates (`effective Dec 1, 2027`), 2028 IRS TSP limits, 2028 DFAS/VA payment calendars, and 2028 DoD/DTMO BAH rates.

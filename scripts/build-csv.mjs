import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, "..");
export const JSON_DIR = path.join(REPO_ROOT, "data", "json");
export const CSV_DIR = path.join(REPO_ROOT, "data", "csv");

/**
 * Escape a single CSV cell according to RFC 4180.
 * @param {string | number | null | undefined} value
 * @returns {string}
 */
export function csvCell(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Render an array of rows into deterministic LF-delimited CSV text.
 * @param {string[]} headers
 * @param {Array<Array<string | number | null | undefined>>} rows
 * @returns {string}
 */
export function renderCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(csvCell).join(","));
  }
  return `${lines.join("\n")}\n`;
}

/**
 * Load a JSON file from data/json.
 * @param {string} filename
 * @returns {any}
 */
export function loadJson(filename) {
  const filePath = path.join(JSON_DIR, filename);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Generate all 7 deterministic CSV datasets in memory from data/json/*.json.
 * @returns {Map<string, string>}
 */
export function generateCsvMap() {
  const basePay = loadJson("base-pay-2026.json");
  const payDates = loadJson("pay-dates-2027.json");
  const specialPay = loadJson("special-pay-2027.json");
  const vaRates = loadJson("va-rates-2027.json");
  const bah = loadJson("bah-2027-full.json");

  const csvs = new Map();

  // 1. base-pay-2026.csv (27 grades x 22 YOS brackets = 594 rows)
  {
    const rows = [];
    for (const [grade, amounts] of Object.entries(basePay.grades)) {
      basePay.yos_brackets.forEach((bracket, idx) => {
        const val = amounts[idx];
        rows.push([
          grade,
          bracket.key,
          bracket.label,
          bracket.min_yos,
          bracket.max_yos,
          val === null ? "" : Number(val).toFixed(2),
        ]);
      });
    }
    csvs.set(
      "base-pay-2026.csv",
      renderCsv(
        ["pay_grade", "yos_key", "yos_label", "min_yos", "max_yos", "monthly_usd"],
        rows
      )
    );
  }

  // 2. pay-dates-2027-active.csv (24 rows)
  {
    const rows = payDates.active_duty.map((d) => [
      d.period,
      d.official,
      d.nfcu,
      d.usaa,
      d.note,
    ]);
    csvs.set(
      "pay-dates-2027-active.csv",
      renderCsv(["period", "official", "nfcu", "usaa", "note"], rows)
    );
  }

  // 3. pay-dates-2027-retiree.csv (13 rows)
  {
    const rows = payDates.retiree.map((d) => [
      d.entitlement,
      d.official,
      d.sbp,
      d.note,
    ]);
    csvs.set(
      "pay-dates-2027-retiree.csv",
      renderCsv(["entitlement", "official", "sbp", "note"], rows)
    );
  }

  // 4. pay-dates-2027-va.csv (13 rows)
  {
    const rows = payDates.va_disability.map((d) => [
      d.entitlement,
      d.official,
      d.note,
    ]);
    csvs.set(
      "pay-dates-2027-va.csv",
      renderCsv(["entitlement", "official", "note"], rows)
    );
  }

  // 5. va-rates-2027.csv (122 rows)
  {
    const rows = [];
    for (const pct of ["10", "20"]) {
      rows.push([
        pct,
        "flat_rate",
        "veteran_only",
        Number(vaRates.flat_rates[pct]).toFixed(2),
      ]);
    }
    const ratings30to100 = ["30", "40", "50", "60", "70", "80", "90", "100"];
    const noChildCols = [
      "veteran_alone",
      "spouse_only",
      "spouse_1parent",
      "spouse_2parents",
      "1parent_only",
      "2parents_only",
    ];
    const withChildCols = [
      "1child_only",
      "1child_spouse",
      "1child_spouse_1parent",
      "1child_spouse_2parents",
      "1child_1parent",
      "1child_2parents",
    ];
    const addedCols = [
      "spouse_aa",
      "add_child_under_18",
      "add_child_school_18_plus",
    ];

    for (const pct of ratings30to100) {
      for (const col of noChildCols) {
        rows.push([
          pct,
          "no_children",
          col,
          Number(vaRates.no_children[pct][col]).toFixed(2),
        ]);
      }
    }
    for (const pct of ratings30to100) {
      for (const col of withChildCols) {
        rows.push([
          pct,
          "with_children",
          col,
          Number(vaRates.with_children[pct][col]).toFixed(2),
        ]);
      }
    }
    for (const pct of ratings30to100) {
      for (const col of addedCols) {
        rows.push([
          pct,
          "added_amount",
          col,
          Number(vaRates.added_amounts[pct][col]).toFixed(2),
        ]);
      }
    }
    csvs.set(
      "va-rates-2027.csv",
      renderCsv(["rating_pct", "category", "dependency_tier", "monthly_usd"], rows)
    );
  }

  // 6. pcs-weight-allowances.csv (27 grades)
  {
    const rows = Object.entries(specialPay.pcs_jtr.weight_allowances).map(
      ([grade, [withoutDep, withDep]]) => [grade, withoutDep, withDep]
    );
    csvs.set(
      "pcs-weight-allowances.csv",
      renderCsv(
        ["pay_grade", "without_dependents_lbs", "with_dependents_lbs"],
        rows
      )
    );
  }

  // 7. bah-2027-mha.csv (338 rateRows x 24 grades = 8,112 rows)
  {
    const rows = [];
    for (let i = 0; i < bah.rateRows; i++) {
      const code = bah.codes[i];
      const name = bah.names[i];
      const locationType = code.startsWith("ZZ") ? "county_cost_group" : "mha";
      for (let g = 0; g < bah.grades.length; g++) {
        rows.push([
          code,
          name,
          locationType,
          bah.grades[g],
          bah.w27[i][g],
          bah.wo27[i][g],
          bah.w26[i][g],
          bah.wo26[i][g],
        ]);
      }
    }
    csvs.set(
      "bah-2027-mha.csv",
      renderCsv(
        [
          "mha_code",
          "mha_name",
          "location_type",
          "pay_grade",
          "with_dependents_2027",
          "without_dependents_2027",
          "with_dependents_2026",
          "without_dependents_2026",
        ],
        rows
      )
    );
  }

  return csvs;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  fs.mkdirSync(CSV_DIR, { recursive: true });
  const csvMap = generateCsvMap();
  for (const [filename, content] of csvMap.entries()) {
    const outPath = path.join(CSV_DIR, filename);
    fs.writeFileSync(outPath, content, "utf8");
    const rowCount = content.trimEnd().split("\n").length - 1;
    console.log(`wrote data/csv/${filename} (${rowCount} rows, ${Buffer.byteLength(content)} bytes)`);
  }
}

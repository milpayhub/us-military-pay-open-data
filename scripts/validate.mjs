import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CSV_DIR, generateCsvMap, loadJson } from "./build-csv.mjs";

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

let passedChecks = 0;
function check(name, fn) {
  fn();
  passedChecks += 1;
}

function assertValidWeekdayIsoDate(dateStr, label) {
  assert.match(dateStr, /^\d{4}-\d{2}-\d{2}$/, `${label}: invalid ISO date ${dateStr}`);
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  assert.equal(dt.getUTCFullYear(), y, `${label}: year overflow for ${dateStr}`);
  assert.equal(dt.getUTCMonth(), m - 1, `${label}: month overflow for ${dateStr}`);
  assert.equal(dt.getUTCDate(), d, `${label}: day overflow for ${dateStr}`);
  const dow = dt.getUTCDay();
  assert.ok(dow >= 1 && dow <= 5, `${label}: date ${dateStr} falls on weekend (dow=${dow})`);
}

const basePay = loadJson("base-pay-2026.json");
const payDates = loadJson("pay-dates-2027.json");
const specialPay = loadJson("special-pay-2027.json");
const vaRates = loadJson("va-rates-2027.json");
const bah = loadJson("bah-2027-full.json");

// 1. Validate base-pay-2026.json
check("base-pay-2026.json metadata & legislative plan keys", () => {
  assert.equal(basePay.effective_date, "2026-01-01");
  assert.equal(basePay.raise_pct_2026, 3.8);
  assert.equal(basePay.exec_level_ii_cap_monthly, 18999.9);
  assert.equal(basePay.exec_level_v_cap_monthly, 15408.3);
  assert.equal(basePay.e1_lt_4mo, 2225.7);
  assert.equal(basePay.yos_brackets.length, 22);
  assert.equal(Object.keys(basePay.grades).length, 27);
  for (const planKey of ["ndaa", "eci", "765", "official_2026"]) {
    assert.ok(basePay.plans_2027[planKey], `Missing plans_2027.${planKey}`);
  }
});

check("base-pay-2026.json grade rows monotonicity & statutory caps", () => {
  for (const [grade, arr] of Object.entries(basePay.grades)) {
    assert.equal(arr.length, 22, `${grade}: expected 22 YOS slots`);
    let prev = 0;
    for (let i = 0; i < arr.length; i++) {
      const val = arr[i];
      if (val === null) continue;
      assert.equal(typeof val, "number", `${grade}[${i}] must be number or null`);
      assert.ok(val > 0, `${grade}[${i}] must be > 0`);
      assert.ok(val >= prev, `${grade}[${i}] (${val}) < previous (${prev})`);
      assert.ok(
        val <= basePay.exec_level_ii_cap_monthly,
        `${grade}[${i}] exceeds EX-II cap`
      );
      if (grade === "O-6") {
        assert.ok(
          val <= basePay.exec_level_v_cap_monthly,
          `O-6[${i}] exceeds EX-V cap`
        );
      }
      prev = val;
    }
  }
});

// 2. Validate pay-dates-2027.json
check("pay-dates-2027.json structure, valid weekday dates & ordering", () => {
  assert.equal(payDates.year, 2027);
  assert.equal(payDates.active_duty.length, 24);
  assert.equal(payDates.retiree.length, 13);
  assert.equal(payDates.va_disability.length, 13);

  let prevActive = "";
  for (const row of payDates.active_duty) {
    assertValidWeekdayIsoDate(row.official, `active.${row.period}.official`);
    assertValidWeekdayIsoDate(row.nfcu, `active.${row.period}.nfcu`);
    assertValidWeekdayIsoDate(row.usaa, `active.${row.period}.usaa`);
    assert.ok(
      row.usaa < row.nfcu && row.nfcu < row.official,
      `active.${row.period}: expected usaa < nfcu < official`
    );
    assert.ok(
      row.official > prevActive,
      `active.${row.period}: official date not strictly ascending`
    );
    prevActive = row.official;
  }

  let prevRet = "";
  for (const row of payDates.retiree) {
    assertValidWeekdayIsoDate(row.official, `retiree.${row.entitlement}.official`);
    assertValidWeekdayIsoDate(row.sbp, `retiree.${row.entitlement}.sbp`);
    assert.ok(
      row.official > prevRet,
      `retiree.${row.entitlement}: official date not strictly ascending`
    );
    prevRet = row.official;
  }

  let prevVa = "";
  for (const row of payDates.va_disability) {
    assertValidWeekdayIsoDate(row.official, `va.${row.entitlement}.official`);
    assert.ok(
      row.official > prevVa,
      `va.${row.entitlement}: official date not strictly ascending`
    );
    prevVa = row.official;
  }
});

// 3. Validate special-pay-2027.json
check("special-pay-2027.json BAS 2026/2027, deployment, PCS/JTR & TSP 2027", () => {
  assert.equal(specialPay.bas_2026.enlisted, 476.95);
  assert.equal(specialPay.bas_2026.officer, 328.48);
  assert.equal(specialPay.bas_2026.bas_ii_enlisted, 953.9);
  assert.equal(
    round2(specialPay.bas_2026.enlisted * 2),
    specialPay.bas_2026.bas_ii_enlisted
  );

  assert.equal(specialPay.bas_2027.effective_date, "2027-01-01");
  assert.equal(specialPay.bas_2027.enlisted, 486.8);
  assert.equal(specialPay.bas_2027.officer, 335.38);
  assert.equal(specialPay.bas_2027.bas_ii_enlisted, 973.6);
  assert.equal(
    round2(specialPay.bas_2027.enlisted * 2),
    specialPay.bas_2027.bas_ii_enlisted
  );

  assert.equal(specialPay.deployment.hfp_monthly, 450);
  assert.equal(specialPay.deployment.idp_monthly, 275);
  assert.equal(specialPay.deployment.fsa_monthly, 300);
  assert.equal(specialPay.deployment.czte_sma_base_2026, 11166.9);

  assert.equal(specialPay.pcs_jtr.malt_per_mile, 0.235);
  assert.equal(specialPay.pcs_jtr.per_diem_conus_fy2027, 181);
  const weightEntries = Object.entries(specialPay.pcs_jtr.weight_allowances);
  assert.equal(weightEntries.length, 27);
  for (const [grade, [wo, w]] of weightEntries) {
    assert.ok(wo > 0 && wo <= w, `PCS weight allowance invalid for ${grade}`);
  }

  assert.equal(specialPay.tsp_2027.elective_deferral_limit, 25500);
  assert.equal(specialPay.tsp_2027.catchup_50_plus, 8500);
  assert.equal(specialPay.tsp_2027.super_catchup_60_63, 11750);
  assert.equal(specialPay.tsp_2027.annual_additions_limit_415c, 75000);
});

// 4. Validate va-rates-2027.json (including 80% 1-parent regression & cross-column arithmetic)
check("va-rates-2027.json metadata, flat rates & 80% 1-parent regression", () => {
  assert.equal(vaRates.effective_date, "2026-12-01");
  assert.equal(vaRates.first_payment_date, "2026-12-31");
  assert.equal(vaRates.cola_pct, 3.6);
  assert.equal(vaRates.flat_rates["10"], 186.92);
  assert.equal(vaRates.flat_rates["20"], 369.5);
  assert.equal(vaRates.no_children["80"]["1parent_only"], 2323.83);
});

check("va-rates-2027.json exhaustive 30%-100% cross-column arithmetic & monotonicity", () => {
  const ratings = ["30", "40", "50", "60", "70", "80", "90", "100"];
  const ncCols = [
    "veteran_alone",
    "spouse_only",
    "spouse_1parent",
    "spouse_2parents",
    "1parent_only",
    "2parents_only",
  ];
  const wcCols = [
    "1child_only",
    "1child_spouse",
    "1child_spouse_1parent",
    "1child_spouse_2parents",
    "1child_1parent",
    "1child_2parents",
  ];
  const addCols = ["spouse_aa", "add_child_under_18", "add_child_school_18_plus"];

  for (const pct of ratings) {
    const nc = vaRates.no_children[pct];
    const wc = vaRates.with_children[pct];

    const p1A = round2(nc["1parent_only"] - nc.veteran_alone);
    const p1B = round2(nc.spouse_1parent - nc.spouse_only);
    const p1C = round2(wc["1child_1parent"] - wc["1child_only"]);
    const p1D = round2(wc["1child_spouse_1parent"] - wc["1child_spouse"]);
    assert.ok(p1A > 0, `${pct}%: 1-parent delta must be positive`);
    assert.equal(p1B, p1A, `${pct}%: spouse_1parent - spouse_only mismatch`);
    assert.equal(p1C, p1A, `${pct}%: 1child_1parent - 1child_only mismatch`);
    assert.equal(p1D, p1A, `${pct}%: 1child_spouse_1parent - 1child_spouse mismatch`);

    const p2A = round2(nc["2parents_only"] - nc["1parent_only"]);
    const p2B = round2(nc.spouse_2parents - nc.spouse_1parent);
    const p2C = round2(wc["1child_2parents"] - wc["1child_1parent"]);
    const p2D = round2(wc["1child_spouse_2parents"] - wc["1child_spouse_1parent"]);
    assert.equal(p2A, p1A, `${pct}%: 2parents_only - 1parent_only mismatch`);
    assert.equal(p2B, p1A, `${pct}%: spouse_2parents - spouse_1parent mismatch`);
    assert.equal(p2C, p1A, `${pct}%: 1child_2parents - 1child_1parent mismatch`);
    assert.equal(p2D, p1A, `${pct}%: 1child_spouse_2parents - 1child_spouse_1parent mismatch`);
  }

  for (const col of ncCols) {
    for (let i = 1; i < ratings.length; i++) {
      assert.ok(
        vaRates.no_children[ratings[i]][col] > vaRates.no_children[ratings[i - 1]][col],
        `no_children.${col} not strictly increasing at ${ratings[i]}%`
      );
    }
  }
  for (const col of wcCols) {
    for (let i = 1; i < ratings.length; i++) {
      assert.ok(
        vaRates.with_children[ratings[i]][col] > vaRates.with_children[ratings[i - 1]][col],
        `with_children.${col} not strictly increasing at ${ratings[i]}%`
      );
    }
  }
  for (const col of addCols) {
    for (let i = 1; i < ratings.length; i++) {
      assert.ok(
        vaRates.added_amounts[ratings[i]][col] > vaRates.added_amounts[ratings[i - 1]][col],
        `added_amounts.${col} not strictly increasing at ${ratings[i]}%`
      );
    }
  }
});

// 5. Validate bah-2027-full.json
check("bah-2027-full.json dimensions, rate sanity, ZIP map & base aliases", () => {
  assert.equal(bah.mhaCount, 299);
  assert.equal(bah.zzCount, 39);
  assert.equal(bah.rateRows, 338);
  assert.equal(bah.zipCount, 40952);
  assert.equal(bah.grades.length, 24);
  assert.equal(bah.codes.length, 339);
  assert.equal(bah.names.length, 339);
  assert.equal(bah.codes[338], "XX499");

  const codeSet = new Set(bah.codes);
  assert.equal(codeSet.size, 339, "Duplicate MHA code found");

  for (const arrName of ["w27", "wo27", "w26", "wo26"]) {
    assert.equal(bah[arrName].length, 338, `${arrName} must have 338 rows`);
  }

  for (let i = 0; i < bah.rateRows; i++) {
    for (let g = 0; g < bah.grades.length; g++) {
      const w27 = bah.w27[i][g];
      const wo27 = bah.wo27[i][g];
      const w26 = bah.w26[i][g];
      const wo26 = bah.wo26[i][g];
      assert.ok(Number.isInteger(w27) && w27 > 0, `Invalid w27[${i}][${g}]`);
      assert.ok(Number.isInteger(wo27) && wo27 > 0, `Invalid wo27[${i}][${g}]`);
      assert.ok(Number.isInteger(w26) && w26 > 0, `Invalid w26[${i}][${g}]`);
      assert.ok(Number.isInteger(wo26) && wo26 > 0, `Invalid wo26[${i}][${g}]`);
      assert.ok(w27 >= wo27, `w27 < wo27 at ${bah.codes[i]} ${bah.grades[g]}`);
      assert.ok(w26 >= wo26, `w26 < wo26 at ${bah.codes[i]} ${bah.grades[g]}`);
    }
  }

  const zipEntries = Object.entries(bah.zips);
  assert.equal(zipEntries.length, 40952);
  for (const [zip, mha] of zipEntries) {
    assert.match(zip, /^\d{5}$/, `Invalid ZIP key ${zip}`);
    assert.ok(codeSet.has(mha), `ZIP ${zip} points to unknown MHA ${mha}`);
  }

  for (const [alias, info] of Object.entries(bah.aliases)) {
    assert.match(info.zip, /^\d{5}$/, `Alias ${alias} has invalid ZIP ${info.zip}`);
    assert.ok(codeSet.has(info.mha), `Alias ${alias} points to unknown MHA ${info.mha}`);
  }
});

// 6. Validate CSV parity against data/csv/*
check("CSV artifacts match JSON-derived output byte-for-byte with no stale files", () => {
  const expected = generateCsvMap();
  const actualFiles = fs
    .readdirSync(CSV_DIR)
    .filter((f) => !f.startsWith("."))
    .sort();
  const expectedFiles = [...expected.keys()].sort();
  assert.deepEqual(actualFiles, expectedFiles, "CSV file list mismatch in data/csv/");

  for (const [filename, expectedContent] of expected.entries()) {
    const actualPath = path.join(CSV_DIR, filename);
    const actualContent = fs.readFileSync(actualPath, "utf8");
    assert.equal(
      actualContent,
      expectedContent,
      `data/csv/${filename} is out of sync with data/json (run node scripts/build-csv.mjs)`
    );
  }
});

console.log(`ALL VALIDATION CHECKS PASSED (${passedChecks} suites verified, 0 failures).`);

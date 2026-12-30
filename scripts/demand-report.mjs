import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const EVIDENCE_GRADES = new Set([
  "A_verified_payment",
  "B_direct_validation",
  "C_specific_public_incident",
  "D_context_only",
  "D_vendor_or_self_promotion",
]);

const REAL_TEST_STATUSES = new Set([
  "not_started",
  "example_only",
  "sanitized_project",
  "client_sent",
  "repeat_use",
]);

const PAID_STATUSES = new Set(["paid_pilot", "paid_order"]);
const REAL_PROJECT_STATUSES = new Set(["sanitized_project", "client_sent", "repeat_use"]);

function readCsv(content) {
  return parse(content, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function buildDemandReport(records, assessments, { asOf = new Date() } = {}) {
  const errors = [];
  const recordIds = new Set();
  const assessmentIds = new Set();

  for (const record of records) {
    if (!record.record_id) errors.push("A demand record is missing record_id.");
    if (recordIds.has(record.record_id)) errors.push(`Duplicate demand record: ${record.record_id}`);
    recordIds.add(record.record_id);
    if (!isHttpsUrl(record.source_url)) {
      errors.push(`${record.record_id}: source_url must be a valid HTTPS URL.`);
    }
  }

  for (const assessment of assessments) {
    const id = assessment.record_id;
    if (assessmentIds.has(id)) errors.push(`Duplicate assessment: ${id}`);
    assessmentIds.add(id);
    if (!recordIds.has(id)) errors.push(`Assessment ${id} has no matching demand-log record.`);
    if (!EVIDENCE_GRADES.has(assessment.evidence_grade)) {
      errors.push(`${id}: invalid evidence_grade ${assessment.evidence_grade}`);
    }
    if (!["yes", "no", "unclear"].includes(assessment.recent_specific)) {
      errors.push(`${id}: recent_specific must be yes, no, or unclear.`);
    }
    if (!REAL_TEST_STATUSES.has(assessment.real_test_status)) {
      errors.push(`${id}: invalid real_test_status ${assessment.real_test_status}`);
    }
  }

  for (const id of recordIds) {
    if (!assessmentIds.has(id)) errors.push(`Demand record ${id} is missing an assessment.`);
  }

  if (errors.length > 0) return { errors };

  const assessmentById = new Map(assessments.map((row) => [row.record_id, row]));
  const clusters = new Map();
  const grades = Object.fromEntries([...EVIDENCE_GRADES].map((grade) => [grade, 0]));

  for (const record of records) {
    const assessment = assessmentById.get(record.record_id);
    grades[assessment.evidence_grade] += 1;

    const cluster = assessment.need_cluster || "uncategorized";
    if (!clusters.has(cluster)) {
      clusters.set(cluster, {
        cluster,
        records: 0,
        specificPublicOrBetter: 0,
        recentSpecific: 0,
        interviews: 0,
        realProjectTests: 0,
        paidOrders: 0,
      });
    }

    const summary = clusters.get(cluster);
    summary.records += 1;
    if (["A_verified_payment", "B_direct_validation", "C_specific_public_incident"].includes(assessment.evidence_grade)) {
      summary.specificPublicOrBetter += 1;
    }
    if (assessment.recent_specific === "yes") summary.recentSpecific += 1;
    if (record.interview_status === "completed") summary.interviews += 1;
    if (REAL_PROJECT_STATUSES.has(assessment.real_test_status)) summary.realProjectTests += 1;
    if (PAID_STATUSES.has(record.payment_status)) summary.paidOrders += 1;
  }

  const totals = {
    records: records.length,
    recentSpecificIncidents: assessments.filter((row) => row.recent_specific === "yes").length,
    completedInterviews: records.filter((row) => row.interview_status === "completed").length,
    realProjectTests: assessments.filter((row) => REAL_PROJECT_STATUSES.has(row.real_test_status)).length,
    paidOrders: records.filter((row) => PAID_STATUSES.has(row.payment_status)).length,
    statedSoftwareSpend: records.filter((row) => {
      const spend = row.existing_spend?.trim().toLowerCase();
      return spend && !["unknown", "not_stated", "none_stated"].includes(spend);
    }).length,
  };

  return {
    errors,
    asOf: asOf.toISOString().slice(0, 10),
    totals,
    grades,
    clusters: [...clusters.values()].sort((a, b) => b.records - a.records || a.cluster.localeCompare(b.cluster)),
  };
}

export function formatMarkdownReport(report) {
  if (report.errors?.length) {
    return `Demand evidence validation failed:\n${report.errors.map((error) => `- ${error}`).join("\n")}`;
  }

  const lines = [
    "# Demand evidence report",
    "",
    `As of ${report.asOf}. Public anecdotes are leads, not interviews or purchase evidence.`,
    "",
    "## Funnel totals",
    "",
    "| Metric | Count |",
    "| --- | ---: |",
    `| Evidence records | ${report.totals.records} |`,
    `| Recent specific incidents | ${report.totals.recentSpecificIncidents} |`,
    `| Completed interviews | ${report.totals.completedInterviews} |`,
    `| Sanitized real-project tests or stronger | ${report.totals.realProjectTests} |`,
    `| Paid orders | ${report.totals.paidOrders} |`,
    `| Records with stated current software spend | ${report.totals.statedSoftwareSpend} |`,
    "",
    "## Evidence grades",
    "",
    "| Grade | Count |",
    "| --- | ---: |",
    ...Object.entries(report.grades).map(([grade, count]) => `| ${grade} | ${count} |`),
    "",
    "## Need clusters",
    "",
    "| Cluster | Records | Specific or better | Recent specific | Interviews | Real tests | Paid orders |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...report.clusters.map((row) => `| ${row.cluster} | ${row.records} | ${row.specificPublicOrBetter} | ${row.recentSpecific} | ${row.interviews} | ${row.realProjectTests} | ${row.paidOrders} |`),
    "",
    "A_verified_payment requires a reconciled order. Verbal interest, compliments, upvotes, and search volume never count as paid orders.",
  ];

  return lines.join("\n");
}

async function main() {
  const [recordsCsv, assessmentsCsv] = await Promise.all([
    readFile(resolve(root, "docs/demand-log.csv"), "utf8"),
    readFile(resolve(root, "docs/demand-assessments.csv"), "utf8"),
  ]);
  const report = buildDemandReport(readCsv(recordsCsv), readCsv(assessmentsCsv));
  const asJson = process.argv.includes("--json");

  if (asJson) console.log(JSON.stringify(report, null, 2));
  else console.log(formatMarkdownReport(report));

  if (report.errors?.length) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

import { describe, expect, it } from "vitest";
import { buildDemandReport, formatMarkdownReport } from "./demand-report.mjs";

const records = [
  {
    record_id: "T-001",
    source_url: "https://example.com/post/1",
    interview_status: "completed",
    payment_status: "not_observed",
    existing_spend: "$20/month for invoicing",
  },
  {
    record_id: "T-002",
    source_url: "https://example.com/post/2",
    interview_status: "not_interviewed",
    payment_status: "paid_order",
    existing_spend: "unknown",
  },
];

const assessments = [
  {
    record_id: "T-001",
    evidence_grade: "B_direct_validation",
    need_cluster: "approval_and_disputes",
    recent_specific: "yes",
    real_test_status: "sanitized_project",
  },
  {
    record_id: "T-002",
    evidence_grade: "A_verified_payment",
    need_cluster: "approval_and_disputes",
    recent_specific: "yes",
    real_test_status: "repeat_use",
  },
];

describe("demand report", () => {
  it("summarizes evidence through paid behavior", () => {
    const report = buildDemandReport(records, assessments, { asOf: new Date("2026-12-30T00:00:00Z") });

    expect(report.errors).toEqual([]);
    expect(report.totals).toEqual({
      records: 2,
      recentSpecificIncidents: 2,
      completedInterviews: 1,
      realProjectTests: 2,
      paidOrders: 1,
      statedSoftwareSpend: 1,
    });
    expect(report.clusters[0]).toMatchObject({
      cluster: "approval_and_disputes",
      interviews: 1,
      realProjectTests: 2,
      paidOrders: 1,
    });
    expect(formatMarkdownReport(report)).toContain("| Paid orders | 1 |");
  });

  it("rejects missing, duplicate, and invalid assessments", () => {
    const report = buildDemandReport(
      [{ ...records[0], source_url: "javascript:alert(1)" }],
      [{ ...assessments[0], evidence_grade: "E_vibes", real_test_status: "unknown" }],
    );

    expect(report.errors.join("\n")).toContain("source_url must be a valid HTTPS URL");
    expect(report.errors.join("\n")).toContain("invalid evidence_grade");
    expect(report.errors.join("\n")).toContain("invalid real_test_status");
  });

  it("rejects orphan assessments", () => {
    const report = buildDemandReport(records, assessments.slice(0, 1));
    expect(report.errors).toContain("Demand record T-002 is missing an assessment.");
  });
});

import { describe, expect, it } from "vitest";
import {
  addCalendarDays,
  calculateTotals,
  formatDate,
  formatMoney,
  requestAmount,
} from "./calculations";

describe("request pricing", () => {
  it("rounds a line item to cents", () => {
    expect(requestAmount({ hours: 2.5, hourlyRate: 99.99, delayDays: 0 })).toBe(
      249.98,
    );
  });

  it("sums rounded line items and hours", () => {
    const totals = calculateTotals([
      { hours: 1.25, hourlyRate: 80, delayDays: 2 },
      { hours: 3.5, hourlyRate: 95, delayDays: 1 },
      { hours: 2, hourlyRate: 120, delayDays: 0 },
    ]);

    expect(totals).toEqual({
      hours: 6.8,
      amount: 672.5,
      delayDays: 3,
      count: 3,
    });
  });

  it("does not reduce the timeline for negative delays", () => {
    const totals = calculateTotals([
      { hours: 1, hourlyRate: 80, delayDays: -4 },
    ]);
    expect(totals.delayDays).toBe(0);
  });

  it("formats supported currencies in US English", () => {
    expect(formatMoney(1234.5, "EUR")).toContain("1,234.50");
    expect(formatMoney(1234.5, "USD")).toBe("$1,234.50");
  });
});

describe("delivery dates", () => {
  it("adds calendar days across months", () => {
    expect(addCalendarDays("2026-01-30", 4)).toBe("2026-02-03");
  });

  it("handles leap day", () => {
    expect(addCalendarDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addCalendarDays("2026-02-28", 1)).toBe("2026-03-01");
  });

  it("keeps date formatting independent of the host timezone", () => {
    expect(formatDate("2026-12-25")).toBe("Dec 25, 2026");
  });

  it("returns an empty value for invalid dates", () => {
    expect(addCalendarDays("", 3)).toBe("");
    expect(addCalendarDays("not-a-date", 3)).toBe("");
  });
});

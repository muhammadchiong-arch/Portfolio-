import { describe, expect, it } from "vitest";
import { formatIssued, formatPeriod } from "@/lib/format";

const period = (start: string | null, end: string | null, label: string | null = null) =>
  formatPeriod({ startDate: start ? new Date(start) : null, endDate: end ? new Date(end) : null, periodLabel: label });

describe("formatPeriod", () => {
  it("shows an open period as present", () => expect(period("2024-03-11", null)).toBe("Mar 2024 to present"));
  it("shows both ends", () => expect(period("2024-03-11", "2025-01-02")).toBe("Mar 2024 to Jan 2025"));
  it("shows a single month once", () => expect(period("2026-11-09", "2026-11-11")).toBe("Nov 2026"));
  it("does not slip to the month before", () => expect(period("2025-01-01", "2025-02-01")).toBe("Jan 2025 to Feb 2025"));
  it("prefers the label", () => expect(period("2026-11-09", null, "2026")).toBe("2026"));
  it("stays empty without a date", () => expect(period(null, null)).toBe(""));
});

describe("formatIssued", () => {
  it("shows when it was issued", () => expect(formatIssued({ issuedAt: new Date("2026-03-01"), expiresAt: null })).toBe("Issued Mar 2026"));
  it("adds when it ends", () => expect(formatIssued({ issuedAt: new Date("2026-03-01"), expiresAt: new Date("2029-03-01") })).toBe("Issued Mar 2026, until Mar 2029"));
});

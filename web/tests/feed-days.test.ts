import { describe, expect, it } from "vitest";
import { dayKey, dayLabel, groupByDay } from "@/lib/feed-days";
import { weekSummary } from "@/lib/week-summary";

const NOW = new Date("2026-12-28T10:00:00Z");

describe("day grouping across time zones", () => {
  it("puts an activity late on 31 December in the next day in Amsterdam, but not in UTC", () => {
    const iso = "2026-12-31T23:30:00Z";
    expect(dayKey(iso, "Europe/Amsterdam")).toBe("2027-01-01");
    expect(dayKey(iso, "UTC")).toBe("2026-12-31");
  });

  it("groups consecutive items of one local day under one header and keeps their order", () => {
    const items = [
      { id: "a", startedAt: "2026-12-28T08:00:00Z" },
      { id: "b", startedAt: "2026-12-28T06:00:00Z" },
      { id: "c", startedAt: "2026-12-27T20:00:00Z" },
    ];
    const groups = groupByDay(items, "Europe/Amsterdam", NOW);
    expect(groups.map((g) => g.items.map((i) => i.id))).toEqual([["a", "b"], ["c"]]);
    expect(groups[0].label).toBe("Vandaag");
    expect(groups[1].label).toBe("Gisteren");
  });

  it("splits the same instant differently in two zones, so the header follows the viewer", () => {
    const items = [{ id: "x", startedAt: "2026-12-31T23:30:00Z" }];
    expect(groupByDay(items, "Europe/Amsterdam", new Date("2027-01-01T12:00:00Z"))[0].label).toBe("Vandaag");
    expect(groupByDay(items, "UTC", new Date("2027-01-01T12:00:00Z"))[0].key).toBe("2026-12-31");
  });

  it("continues a day across two pages without a second header", () => {
    const page1 = [{ id: "a", startedAt: "2026-12-28T09:00:00Z" }];
    const page2 = [{ id: "b", startedAt: "2026-12-28T07:00:00Z" }];
    const groups = groupByDay([...page1, ...page2], "UTC", NOW);
    expect(groups).toHaveLength(1);
    expect(groups[0].items).toHaveLength(2);
  });

  it("returns no groups for an empty feed", () => {
    expect(groupByDay([], "UTC", NOW)).toEqual([]);
  });
});

describe("yesterday across daylight saving time", () => {
  // Spring: 29 March 2026 22:30 UTC is already 30 March 00:30 in Amsterdam (CEST).
  it("calls 29 March 'Gisteren' on 30 March just after midnight (spring switch)", () => {
    const now = new Date("2026-03-29T22:30:00Z");
    expect(dayKey(now.toISOString(), "Europe/Amsterdam")).toBe("2026-03-30");
    expect(dayLabel("2026-03-29", "Europe/Amsterdam", now)).toBe("Gisteren");
  });

  // Autumn: 25 October 2026 23:30 UTC is already 26 October 00:30 in Amsterdam (CET).
  it("calls 25 October 'Gisteren' on 26 October just after midnight (autumn switch)", () => {
    const now = new Date("2026-10-25T23:30:00Z");
    expect(dayKey(now.toISOString(), "Europe/Amsterdam")).toBe("2026-10-26");
    expect(dayLabel("2026-10-25", "Europe/Amsterdam", now)).toBe("Gisteren");
  });

  it("does not turn an activity from two days ago into yesterday across the switch", () => {
    const now = new Date("2026-03-29T22:30:00Z");
    expect(dayLabel("2026-03-28", "Europe/Amsterdam", now)).toBe("zaterdag 28 maart");
  });
});

describe("date headers for older years", () => {
  it("adds the year when the date is from another year", () => {
    const now = new Date("2026-12-28T10:00:00Z");
    expect(dayLabel("2025-12-28", "UTC", now)).toBe("zondag 28 december 2025");
  });

  it("leaves the year out for dates in the current year", () => {
    const now = new Date("2026-12-28T10:00:00Z");
    expect(dayLabel("2026-12-26", "UTC", now)).toBe("zaterdag 26 december");
  });
});

describe("week summary edge cases", () => {
  it("never shows 100 percent while the goal is not reached", () => {
    const s = weekSummary(179, 180, 2);
    expect(s.percent).toBe(99);
    expect(s.reached).toBe(false);
    expect(weekSummary(179.4 as number, 180, 2).percent).toBe(99);
  });

  it("shows 100 percent exactly when the goal is reached", () => {
    expect(weekSummary(180, 180, 2).percent).toBe(100);
  });

  it("reports no goal, so the UI shows text instead of a progress bar", () => {
    const s = weekSummary(120, 0, 3);
    expect(s.hasGoal).toBe(false);
    expect(s.percent).toBe(0);
  });

  it("empty week: no activities and no progress", () => {
    const s = weekSummary(0, 180, 0);
    expect(s.empty).toBe(true);
    expect(s.percent).toBe(0);
    expect(s.reached).toBe(false);
    expect(s.status).toBe("Nog 180 min");
  });

  it("goal of 0: no division by zero, no percentage, a clear status", () => {
    const s = weekSummary(45, 0, 1);
    expect(s.hasGoal).toBe(false);
    expect(s.percent).toBe(0);
    expect(s.reached).toBe(false);
    expect(s.status).toBe("Geen weekdoel ingesteld");
  });

  it("exactly at the goal: 100 percent and 'precies gehaald'", () => {
    const s = weekSummary(180, 180, 3);
    expect(s.percent).toBe(100);
    expect(s.reached).toBe(true);
    expect(s.status).toBe("Doel precies gehaald");
  });

  it("above the goal: percentage stays at 100 and the surplus is shown", () => {
    const s = weekSummary(230, 180, 4);
    expect(s.percent).toBe(100);
    expect(s.reached).toBe(true);
    expect(s.over).toBe(50);
    expect(s.status).toBe("Doel gehaald, 50 min erboven");
  });
});

import { describe, expect, it } from "vitest";
import { goalSentence } from "@/components/week-goal";

const week = (todayIndex: number) =>
  Array.from({ length: 7 }, (_, i) => ({ day: String(i), durationSeconds: 0, isToday: i === todayIndex }));

describe("goalSentence", () => {
  it("says the week is empty instead of only counting down", () => {
    expect(goalSentence(0, 180, week(0))).toContain("Deze week is nog leeg");
    expect(goalSentence(0, 180, week(6))).toContain("Vandaag is je kans");
  });
  it("still counts down when there is progress", () => {
    expect(goalSentence(60, 180, week(0))).toBe("Nog 120 min tot je weekdoel, nog 6 dagen na vandaag.");
  });
});

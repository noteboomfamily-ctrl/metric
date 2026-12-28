/** The numbers behind the week overview, without any rendering, so the edge cases can be tested. */
export function weekSummary(minutes: number, goalMinutes: number, count: number) {
  const hasGoal = goalMinutes > 0;
  const reached = hasGoal && minutes >= goalMinutes;
  // Below the goal the figure never shows 100: rounding up would claim a goal that is not yet reached.
  const percent = !hasGoal ? 0 : reached ? 100 : Math.min(99, Math.floor((minutes / goalMinutes) * 100));
  const over = hasGoal ? Math.max(minutes - goalMinutes, 0) : 0;
  const left = hasGoal ? Math.max(goalMinutes - minutes, 0) : 0;
  let status: string;
  if (!hasGoal) status = "Geen weekdoel ingesteld";
  else if (reached) status = minutes === goalMinutes ? "Doel precies gehaald" : `Doel gehaald, ${over} min erboven`;
  else status = `Nog ${left} min`;
  return { empty: count === 0, hasGoal, percent, reached, over, left, status };
}

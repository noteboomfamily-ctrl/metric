import { formatCount, formatKm, toMinutes } from "@/lib/format";
import { weekSummary } from "@/lib/week-summary";

/**
 * The week at a glance: real minutes, distance and activity count against the personal goal.
 * Every number comes from getStats; an empty week says so instead of showing a fake progress.
 */
export function WeekHero({
  durationSeconds,
  distanceMeters,
  count,
  goalMinutes,
}: {
  durationSeconds: number;
  distanceMeters: number;
  count: number;
  goalMinutes: number;
}) {
  const minutes = toMinutes(durationSeconds);
  const { empty, hasGoal, percent, reached, status } = weekSummary(minutes, goalMinutes, count);

  return (
    <section aria-labelledby="week-hero-title" className="panel relative overflow-hidden p-6 max-sm:p-5">
      {/* A single yellow lane across the top: the quiet accent, without lines behind the numbers. */}
      <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-accent" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p id="week-hero-title" className="label">
            Deze week
          </p>
          <p className="mt-2 flex items-baseline gap-3">
            <span className={`figure-xl text-[72px] max-sm:text-[56px] ${reached && !empty ? "text-volt" : ""}`}>{minutes}</span>
            <span className="figure-label text-muted">{hasGoal ? `van ${goalMinutes} min` : "min deze week"}</span>
          </p>
          <p className="mt-2 text-muted">
            {empty
              ? "Nog geen activiteiten deze week."
              : `${formatCount(count)} ${count === 1 ? "activiteit" : "activiteiten"} · ${formatKm(distanceMeters)} km`}
          </p>
        </div>

        <div className="w-full md:w-[320px]">
          {hasGoal ? (
            <>
              <div
                role="progressbar"
                aria-label="Voortgang naar je weekdoel"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-3 w-full overflow-hidden rounded-full bg-raised"
              >
                <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${percent}%` }} />
              </div>
              <div className="num mt-2 flex justify-between text-[14px] text-muted">
                <span>{percent}% van je doel</span>
                <span>{status}</span>
              </div>
            </>
          ) : (
            <p className="text-[15px] text-muted">{status}. Stel een weekdoel in bij Voortgang, dan zie je hier hoe ver je bent.</p>
          )}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { FeedList } from "@/components/feed-list";
import { PlusIcon } from "@/components/icons";
import { LeaderboardList, leaderboardValue } from "@/components/leaderboard";
import { PageTitle, Panel } from "@/components/ui";
import { WeekHero } from "@/components/week-hero";
import { listFeed } from "@/server/activities";
import { getTimeZone, requireUser } from "@/server/session";
import { getLeaderboard, getStats } from "@/server/stats";

export const metadata: Metadata = { title: "Feed" };

export default async function FeedPage() {
  const user = await requireUser();
  const timeZone = await getTimeZone();
  const [feed, stats, board] = await Promise.all([
    listFeed(user.id, { limit: 20, withRoutePreview: true }),
    getStats(user, 1, timeZone),
    getLeaderboard(user, "duration", timeZone),
  ]);

  const leader = board.entries[0];
  const finding =
    board.entries.length > 1 && leader && leader.value > 0
      ? `${leader.isMe ? "Jij staat" : `${leader.user.displayName} staat`} deze week bovenaan met ${leaderboardValue("duration", leader.value)}.`
      : undefined;

  return (
    <>
      <PageTitle
        title="Feed"
        sub={finding}
        action={
          <Link href="/activities/new" className="btn btn-primary">
            <PlusIcon />
            Activiteit toevoegen
          </Link>
        }
      />
      <div className="mb-4">
        <WeekHero
          durationSeconds={stats.thisWeek.durationSeconds}
          distanceMeters={stats.thisWeek.distanceMeters}
          count={stats.thisWeek.count}
          goalMinutes={stats.thisWeek.goalMinutes}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          {feed.activities.length === 0 ? (
            <Panel title="Welkom bij Metric">
              <ol className="flex flex-col gap-3 text-[15px] leading-6">
                <li>
                  <span className="font-medium">1. Voeg een activiteit toe.</span>{" "}
                  <span className="text-muted">Dat kan met de knop hierboven, of automatisch vanaf je iPhone of Apple Watch.</span>
                </li>
                <li>
                  <span className="font-medium">2. Bepaal wie hem ziet.</span>{" "}
                  <span className="text-muted">Per activiteit kies je privé, vrienden of openbaar. Privé ziet alleen jij.</span>
                </li>
                <li>
                  <span className="font-medium">3. Nodig vrienden uit.</span>{" "}
                  <span className="text-muted">Zij zien alleen wat je met vrienden deelt, en jij ziet wat zij met jou delen.</span>
                </li>
              </ol>
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                <Link href="/activities/new" className="link">
                  Voeg je eerste activiteit toe
                </Link>
                <Link href="/friends" className="link">
                  Nodig vrienden uit
                </Link>
              </p>
            </Panel>
          ) : (
            <FeedList initial={feed.activities} initialCursor={feed.nextCursor} timeZone={timeZone} viewerId={user.id} />
          )}
        </div>
        <aside className="stagger flex flex-col gap-4 max-lg:order-first">
          <Panel
            title="Startopstelling"
            className="max-lg:hidden"
            aside={
              <Link href="/friends" className="link">
                Bekijk alles
              </Link>
            }
          >
            <LeaderboardList board={board} limit={5} />
          </Panel>
        </aside>
      </div>
    </>
  );
}

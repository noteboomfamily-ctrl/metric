"use client";

import { useState, useTransition } from "react";
import { loadFeedAction } from "@/app/actions/activities";
import { groupByDay } from "@/lib/feed-days";
import { sportColor } from "@/lib/sports";
import { ActivityCard, type CardActivity } from "./activity-card";
import { useMorePages } from "./use-more-pages";

export function FeedList({
  initial,
  initialCursor,
  timeZone,
  viewerId,
}: {
  initial: CardActivity[];
  initialCursor: string | null;
  timeZone: string;
  viewerId: string;
}) {
  const { items, cursor, append } = useMorePages(initial, initialCursor);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="stagger relative flex flex-col gap-4 pl-6 max-sm:pl-4">
      {/* The timeline rail: one dot per activity, joined by a quiet line. */}
      <span aria-hidden className="absolute bottom-6 left-[7px] top-6 w-px bg-line max-sm:left-[5px]" />
      {groupByDay(items, timeZone).map((group) => (
        <section key={group.key} aria-label={group.label} className="flex flex-col gap-4">
          <h2 className="label relative pt-1">{group.label}</h2>
          {group.items.map((activity) => (
            <div key={activity.id} className="relative">
              <span
                aria-hidden
                className="absolute -left-6 top-7 h-[15px] w-[15px] rounded-full border-2 border-ground max-sm:-left-4"
                style={{ background: sportColor(activity.type) }}
              />
              <ActivityCard activity={activity} timeZone={timeZone} viewerId={viewerId} />
            </div>
          ))}
        </section>
      ))}
      {cursor ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                try {
                  const page = await loadFeedAction(cursor);
                  setFailed(false);
                  append(page);
                } catch {
                  setFailed(true);
                }
              })
            }
          >
            {pending ? "Laden…" : "Meer laden"}
          </button>
          {failed ? (
            <p role="alert" className="text-negative">
              Laden is niet gelukt. Probeer het opnieuw.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

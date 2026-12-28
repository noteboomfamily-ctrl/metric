import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { GET as getActivity } from "@/app/api/v1/activities/[id]/route";
import { GET as feed } from "@/app/api/v1/feed/route";
import { listFeed } from "@/server/activities";
import { getPool } from "@/server/db";
import { addActivity, befriend, call, resetDb, signUp } from "./helpers";

beforeEach(resetDb);
afterAll(() => getPool().end());

const route = [
  [52.37, 4.89],
  [52.371, 4.891],
];

async function detail(token: string | null, id: string) {
  return call(getActivity, { token, params: { id } });
}

describe("route privacy", () => {
  it("never shows the route of a private activity to anyone but the owner", async () => {
    const sam = await signUp("sam");
    const anna = await signUp("anna");
    await befriend(sam, anna);
    const act = await addActivity(sam.token, { visibility: "private", route });

    const owner = await detail(sam.token, act.id);
    expect(owner.status).toBe(200);
    expect(owner.data.activity.route).toEqual(route);

    const friend = await detail(anna.token, act.id);
    expect(friend.status).toBe(404);
    expect(friend.data?.activity?.route).toBeUndefined();
    expect(JSON.stringify(friend.data)).not.toContain("52.37");

    const stranger = await detail(null, act.id);
    expect(stranger.status).toBe(404);
    expect(stranger.data?.activity?.route).toBeUndefined();
  });

  it("shows the route of a friends-only activity to friends, not to strangers", async () => {
    const sam = await signUp("sam");
    const anna = await signUp("anna");
    const bob = await signUp("bob");
    await befriend(sam, anna);
    const act = await addActivity(sam.token, { visibility: "friends", title: "Geheime titel", route });

    const friend = await detail(anna.token, act.id);
    expect(friend.status).toBe(200);
    expect(friend.data.activity.route).toEqual(route);

    const stranger = await detail(bob.token, act.id);
    expect(stranger.status).toBe(404);
    expect(stranger.data?.activity?.route).toBeUndefined();
    expect(JSON.stringify(stranger.data)).not.toContain("Geheime titel");
    expect(JSON.stringify(stranger.data)).not.toContain("52.37");
  });

  it("shows the route of a public activity to anyone with the link", async () => {
    const sam = await signUp("sam");
    const act = await addActivity(sam.token, { visibility: "public", route });

    const stranger = await detail(null, act.id);
    expect(stranger.status).toBe(200);
    expect(stranger.data.activity.route).toEqual(route);
  });

  it("keeps routes out of the API feed, and gives website previews only for visible activities", async () => {
    const sam = await signUp("sam");
    const anna = await signUp("anna");
    const bob = await signUp("bob");
    await befriend(sam, anna);
    await addActivity(sam.token, { visibility: "friends", title: "Vrienden", route });
    await addActivity(sam.token, { visibility: "private", title: "Privé", route });

    const apiFeed = await call(feed, { token: anna.token });
    expect(apiFeed.status).toBe(200);
    expect(JSON.stringify(apiFeed.data)).not.toContain("Privé");
    expect(JSON.stringify(apiFeed.data)).not.toContain("52.37");

    const annaId = anna.user.id;
    const bobId = bob.user.id;
    const friendView = await listFeed(annaId, { limit: 20, withRoutePreview: true });
    const titles = friendView.activities.map((a) => a.title);
    expect(titles).toContain("Vrienden");
    expect(titles).not.toContain("Privé");
    const friendPreview = friendView.activities.find((a) => a.title === "Vrienden");
    expect(friendPreview?.routePreview).toEqual(route);

    const strangerView = await listFeed(bobId, { limit: 20, withRoutePreview: true });
    expect(strangerView.activities).toHaveLength(0);
  });
});

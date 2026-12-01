// TrackBoard calendar proxy (Cloudflare Worker)
// Fetches a Blackboard calendar feed (.ics) for the TrackBoard page, because
// browsers block a page from reading another site's calendar directly (CORS).
//
// Safety rules:
//   - Only https links on hosts listed in ALLOWED_HOSTS, or links shaped exactly
//     like a Blackboard Learn calendar feed, are fetched, so this cannot be
//     used as an open proxy to the rest of the internet.
//   - Only answers requests from the page's own origin (ALLOWED_ORIGIN).
//   - Nothing is stored or logged; the response is passed straight through.

const ALLOWED_HOSTS = [/\.blackboard\.com$/i, /^elearning\.kctcs\.edu$/i];  // add your school's Blackboard host here
// Self-hosted Blackboard Learn feeds use this path, so any school's feed link is accepted too.
const FEED_PATH = /^\/webapps\/calendar\/calendarFeed\/[A-Za-z0-9]+\/learn\.ics$/;
const ALLOWED_ORIGIN = "https://baebasaur.github.io";   // where TrackBoard is hosted
const MAX_BYTES = 2_000_000;                            // calendar feeds are small; refuse anything huge

export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405, headers: cors });

    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN) return new Response("Forbidden origin", { status: 403, headers: cors });

    const target = new URL(request.url).searchParams.get("url");
    let feed;
    try { feed = new URL(target); } catch { return new Response("Missing or invalid url", { status: 400, headers: cors }); }
    const allowed = ALLOWED_HOSTS.some(re => re.test(feed.hostname)) || FEED_PATH.test(feed.pathname);
    if (feed.protocol !== "https:" || !allowed) {
      return new Response("That calendar host is not allowed", { status: 403, headers: cors });
    }

    let upstream;
    try {
      upstream = await fetch(feed.toString(), { headers: { "Accept": "text/calendar" }, redirect: "follow", cf: { cacheTtl: 300 } });
    } catch { return new Response("Could not reach Blackboard", { status: 502, headers: cors }); }
    if (!upstream.ok) return new Response("Blackboard answered " + upstream.status, { status: 502, headers: cors });

    const text = await upstream.text();
    if (text.length > MAX_BYTES || !text.includes("BEGIN:VCALENDAR")) {
      return new Response("That link did not return a calendar", { status: 422, headers: cors });
    }
    return new Response(text, { headers: { ...cors, "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" } });
  },
};

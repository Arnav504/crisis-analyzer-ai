import { createFileRoute } from "@tanstack/react-router";

import { loadIncidentFeed } from "@/lib/incidents.server";

/**
 * Public HTTP endpoint mirroring getIncidentsFeed().
 *   curl http://127.0.0.1:8080/api/incidents
 *
 * Controlled by server env:
 *   DATA_MODE=mock|replay
 *   REPLAY_DATA_PATH=data/replay/incidents.json
 */
export const Route = createFileRoute("/api/incidents")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const feed = await loadIncidentFeed();
          return Response.json(feed, {
            headers: {
              "Cache-Control": "no-store",
            },
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          return Response.json({ error: "incident_feed_failed", message }, { status: 500 });
        }
      },
    },
  },
});

import { createServerFn } from "@tanstack/react-start";

import { loadIncidentFeed } from "../incidents.server";
import type { IncidentFeed } from "../incident-feed";

/**
 * App-facing loader for the incident corpus.
 * Prefer this from route `loader`s. For raw HTTP clients, use GET /api/incidents.
 */
export const getIncidentsFeed = createServerFn({ method: "GET" }).handler(
  async (): Promise<IncidentFeed> => {
    return loadIncidentFeed();
  },
);

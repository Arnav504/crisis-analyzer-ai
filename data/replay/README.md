# Replay data

Place sanitized real-world (or curated) incident dumps here.

## Switch modes

```bash
# Default — fabricated corpus in src/lib/mock-data.ts
DATA_MODE=mock bun run dev

# Replay file (JSON today; CSV also supported)
DATA_MODE=replay REPLAY_DATA_PATH=data/replay/incidents.json bun run dev
```

Then open `/` or `GET /api/incidents`.

## JSON shape

Either a bare array of `Incident` objects, or:

```json
{ "incidents": [ /* Incident[] */ ] }
```

See `src/lib/mock-data.ts` for the `Incident` TypeScript interface.

## CSV shape

Required columns:

`id,name,domain,region,country,sector,date,baselineRisk,aiAssistedRisk,economicSpillover,severity,summary`

Optional: `confidence,aiRelevance,cyberRelevance,actors,keyRiskFactors`  
(`actors` / `keyRiskFactors` are pipe-separated). Nested `timeline` / `vectors` are empty when loading from CSV.

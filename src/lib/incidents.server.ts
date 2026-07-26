import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { incidents as mockIncidents, type Incident } from "@/lib/mock-data";
import type { DataMode, IncidentFeed } from "@/lib/incident-feed";

const DEFAULT_REPLAY_PATH = "data/replay/incidents.json";

function resolveDataMode(raw: string | undefined): DataMode {
  const value = (raw ?? "mock").trim().toLowerCase();
  if (value === "replay") return "replay";
  return "mock";
}

/**
 * Server-only feed loader. Swap DATA_MODE without touching UI routes:
 *   mock   → in-repo synthetic corpus (default)
 *   replay → JSON or CSV file at REPLAY_DATA_PATH
 */
export async function loadIncidentFeed(): Promise<IncidentFeed> {
  const mode = resolveDataMode(process.env.DATA_MODE);
  const replayPath = process.env.REPLAY_DATA_PATH?.trim() || DEFAULT_REPLAY_PATH;

  if (mode === "mock") {
    return {
      mode: "mock",
      sourceLabel: "ERL Mock Corpus",
      replayPath: null,
      incidents: mockIncidents,
      fetchedAt: new Date().toISOString(),
    };
  }

  const incidents = await loadReplayFile(replayPath);
  return {
    mode: "replay",
    sourceLabel: `Replay · ${path.basename(replayPath)}`,
    replayPath,
    incidents,
    fetchedAt: new Date().toISOString(),
  };
}

async function loadReplayFile(relativeOrAbsolute: string): Promise<Incident[]> {
  const absolute = path.isAbsolute(relativeOrAbsolute)
    ? relativeOrAbsolute
    : path.resolve(process.cwd(), relativeOrAbsolute);

  let raw: string;
  try {
    raw = await readFile(absolute, "utf8");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `DATA_MODE=replay but could not read "${absolute}": ${message}. ` +
        `Create the file or set REPLAY_DATA_PATH.`,
    );
  }

  const lower = absolute.toLowerCase();
  if (lower.endsWith(".json")) {
    return parseReplayJson(raw, absolute);
  }
  if (lower.endsWith(".csv")) {
    return parseReplayCsv(raw, absolute);
  }

  throw new Error(`Unsupported replay file type for "${absolute}". Use .json or .csv.`);
}

function parseReplayJson(raw: string, source: string): Incident[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON in replay file "${source}".`);
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as { incidents?: unknown }).incidents)
      ? (parsed as { incidents: unknown[] }).incidents
      : null;

  if (!list) {
    throw new Error(
      `Replay JSON must be an Incident[] or { "incidents": Incident[] } ("${source}").`,
    );
  }

  return list.map((row, index) => normalizeIncident(row, index, source));
}

/**
 * Minimal CSV support for tomorrow's dumps.
 * Required headers: id,name,domain,region,country,sector,date,baselineRisk,aiAssistedRisk,economicSpillover,severity,summary
 * Optional: actors|keyRiskFactors as pipe-separated strings; confidence; aiRelevance; cyberRelevance
 * Nested timeline/vectors are omitted → empty arrays (simulator still works on baseline).
 */
function parseReplayCsv(raw: string, source: string): Incident[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));

  if (lines.length < 2) {
    throw new Error(`Replay CSV "${source}" needs a header row and at least one data row.`);
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim());
  const required = [
    "id",
    "name",
    "domain",
    "region",
    "country",
    "sector",
    "date",
    "baselineRisk",
    "aiAssistedRisk",
    "economicSpillover",
    "severity",
    "summary",
  ];
  for (const key of required) {
    if (!headers.includes(key)) {
      throw new Error(`Replay CSV "${source}" missing required column "${key}".`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const cols = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });

    return normalizeIncident(
      {
        id: row.id,
        name: row.name,
        domain: row.domain,
        region: row.region,
        country: row.country,
        sector: row.sector,
        date: row.date,
        baselineRisk: Number(row.baselineRisk),
        aiAssistedRisk: Number(row.aiAssistedRisk),
        economicSpillover: Number(row.economicSpillover),
        confidence: row.confidence ? Number(row.confidence) : 0.7,
        severity: row.severity,
        aiRelevance: row.aiRelevance || "Medium",
        cyberRelevance: row.cyberRelevance || "Medium",
        summary: row.summary,
        actors: row.actors ? row.actors.split("|").map((s) => s.trim()) : [],
        keyRiskFactors: row.keyRiskFactors
          ? row.keyRiskFactors.split("|").map((s) => s.trim())
          : [],
        timeline: [],
        vectors: [],
      },
      index,
      source,
    );
  });
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  out.push(current);
  return out;
}

function normalizeIncident(value: unknown, index: number, source: string): Incident {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid incident at index ${index} in "${source}".`);
  }
  const row = value as Partial<Incident>;
  if (!row.id || !row.name) {
    throw new Error(`Incident at index ${index} in "${source}" is missing id/name.`);
  }

  return {
    id: String(row.id),
    name: String(row.name),
    domain: (row.domain as Incident["domain"]) ?? "Geopolitical",
    region: String(row.region ?? "Unknown"),
    country: String(row.country ?? "Unknown"),
    sector: String(row.sector ?? "Unknown"),
    date: String(row.date ?? "1970-01-01"),
    baselineRisk: Number(row.baselineRisk ?? 0),
    aiAssistedRisk: Number(row.aiAssistedRisk ?? row.baselineRisk ?? 0),
    economicSpillover: Number(row.economicSpillover ?? 0),
    confidence: Number(row.confidence ?? 0.7),
    severity: (row.severity as Incident["severity"]) ?? "Medium",
    aiRelevance: (row.aiRelevance as Incident["aiRelevance"]) ?? "Medium",
    cyberRelevance: (row.cyberRelevance as Incident["cyberRelevance"]) ?? "Medium",
    summary: String(row.summary ?? ""),
    actors: Array.isArray(row.actors) ? row.actors.map(String) : [],
    keyRiskFactors: Array.isArray(row.keyRiskFactors) ? row.keyRiskFactors.map(String) : [],
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    vectors: Array.isArray(row.vectors) ? row.vectors : [],
  };
}

# Escalation Risk Lab

**Escalation Risk Lab** is a portfolio demo that explores how AI-assisted decision systems can change crisis escalation risk compared with a human-only baseline.

It presents a synthetic corpus of geopolitical, cyber, and energy incidents in a think-tank style dashboard. Analysts can browse incidents, compare baseline vs AI-assisted risk scores, and run what-if scenarios by tuning levers like detection speed, model confidence, false-positive risk, human oversight, attribution uncertainty, and economic dependency. The app also includes case studies, methodology notes, and an honest Trust page describing data practices and limitations.

Technically, it is a TypeScript/React app built with TanStack Start. Scoring runs client-side via a pure, unit-tested module. Incident data loads through `DATA_MODE`: **mock** (fabricated in-repo corpus) by default, or **replay** (local JSON/CSV dump) for sanitized real-world-style datasets later. There is no live intelligence feed, auth, or production backend — it is designed to demonstrate analytical framing and cybersecurity/AI-risk interest, not operational decision-making.

---

## Why this exists

AI systems are increasingly embedded in detection, attribution, targeting advisories, and market response. That can compress decision windows, amplify misattribution, and widen economic spillover — especially in cyber-physical crises (subsea cables, air-defense classifiers, disinformation-framed sabotage).

ERL makes that trade-off **visible and interactive**:

- How much does weak human oversight raise escalation risk?
- What happens when false-positive rates climb during a cable-cut event?
- Where does economic coupling turn a local incident into a regional shock?

---

## Features

| Area | What you get |
|---|---|
| **Overview** | Executive KPIs, 12-month risk trajectory, sector/domain exposure, top escalation drivers |
| **Incident Explorer** | Searchable/filterable corpus of synthetic incidents with timelines and escalation-vector radar charts |
| **Scenario Simulator** | Live what-if lab: tune six parameters and watch baseline vs AI-assisted scores and spillover channels update |
| **Case Studies** | Narrative deep-dives (decision compression, market contagion, synthetic attribution) |
| **Methods** | Score definitions, drivers, pipeline, and limitations |
| **Trust** | Data practices and security posture notes for the demo |

---

## How the analysis flow works

```text
Incident selected (mock corpus)
        │
        ▼
Risk factors & escalation vectors
  (decision speed, misattribution, latency, signaling, allied coupling)
        │
        ▼
Scenario adjustment (simulator sliders)
  detection · confidence · false positives · oversight · attribution · dependency
        │
        ▼
Score output
  baseline vs AI-assisted escalation (0–100)
  + economic spillover ($B) split across Energy / Trade / Regional stability
  + natural-language “why the score changed” explanation
```

### Simulator model (simplified)

The AI-assisted score is derived from the incident’s baseline risk plus a weighted combination of the six parameters (oversight reduces risk; the rest tend to increase it). Spillover scales the incident’s base economic exposure by those same conditions. Full assumptions and limitations are documented in-app under **Methods**.

All computation runs **client-side** over local mock data — there is no server-side ML pipeline.

---

## Tech stack

| Layer | Choice |
|---|---|
| Language | TypeScript (strict) |
| UI | React 19 + TanStack Router / Start |
| Charts | Recharts |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Tooling | Vite 7, Bun, ESLint, Prettier |
| Data | Synthetic corpus in `src/lib/mock-data.ts` |

---

## Quick start

**Requirements:** [Bun](https://bun.sh) (or Node 20+ with a compatible package manager)

```bash
# Install
bun install

# Dev server
bun run dev

# Unit tests (scoring engine)
bun run test

# Production build
bun run build
bun run preview
```

Then open the URL Vite prints (typically `http://localhost:3000` or `http://localhost:5173`).

### Data modes

| `DATA_MODE` | Source |
|---|---|
| `mock` (default) | In-repo synthetic corpus (`src/lib/mock-data.ts`) |
| `replay` | JSON or CSV file at `REPLAY_DATA_PATH` (default `data/replay/incidents.json`) |

```bash
# Fabricated demo (default)
bun run dev

# Replay dump (swap the file tomorrow for sanitized real events)
DATA_MODE=replay bun run dev

# Optional: point at a CSV
DATA_MODE=replay REPLAY_DATA_PATH=data/replay/incidents.sample.csv bun run dev
```

HTTP mirror of the loader:

```bash
curl http://127.0.0.1:8080/api/incidents
```

See `.env.example` and `data/replay/README.md`. No API keys are required for `mock` or local `replay`.

---

## Project structure

```text
src/
  components/          # App shell, theme, UI primitives
  lib/
    mock-data.ts       # Synthetic incident corpus + aggregates
    scoring.ts         # Pure escalation / spillover scoring + demo presets
    scoring.test.ts    # Vitest coverage for the scoring engine
  routes/
    index.tsx          # Overview dashboard
    incidents.tsx      # Incident Explorer
    simulator.tsx      # Scenario Simulator (interactive scoring)
    case-studies.tsx   # Narrative research
    methods.tsx        # Methodology & limitations
    trust.tsx          # Trust / security notes
```

---

## Demo walkthrough (≈5 minutes)

1. **Overview** — Start on the executive dashboard. Note average escalation delta and spillover; open a high-severity cyber row.
2. **Incident Explorer** — Filter by domain = Cyber (e.g. Transatlantic Cable Sabotage). Open the detail sheet: timeline + radar vectors.
3. **Scenario Simulator** — Use a demo preset (e.g. *False-positive cascade* or *Attribution fog*), or manually raise *false positive risk* / *attribution uncertainty* and lower *human oversight*. Watch scores and spillover channels update live.
4. **Case Studies → Methods** — Use the narratives and methods page to explain assumptions honestly to a technical audience.
5. **Trust** — Close with data practices: synthetic data, no PII, no auth, client-side analysis.

---

## Design principles for this demo

- **Compare, don’t predict** — Baseline vs AI-assisted is the core insight, not a point forecast.
- **Make levers tangible** — Sliders map to real operational concepts (oversight, false positives, attribution).
- **Be transparent** — Methods and Trust pages state limitations; scores are illustrative indices.
- **Cyber-relevant scenarios** — Misattribution, classifier false positives, AI-generated attribution narratives, and compressed C2 windows are first-class themes.

---

## Roadmap ideas (not yet implemented)

- Optional MITRE ATT&CK / kill-chain tagging on cyber incidents
- Guided “Present mode” tour for live interviews
- Deployed public demo URL + short Loom walkthrough
- Export a one-page brief from a simulator run

---

## License & disclaimer

Personal portfolio project. Synthetic data only — not for operational, investment, or policy decision-making.

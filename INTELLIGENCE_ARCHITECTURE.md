# Minetodo Intelligence — Architecture Proposal

**Status:** proposal only; this document implements no runtime architecture, model, provider, storage schema, or AI API.  
**Date:** 2026-12-09  
**Direction:** a local-first, explainable intelligence layer shared across Minetodo, with optional model-assisted language tasks only when they materially improve the experience.

## 1. Product identity

**Minetodo Intelligence helps people decide what to do next, at a pace that fits their real day.** It connects work planning, focus, self-care, and CozyQuest through one shared engine. It should feel like a calm, capable guide: it notices patterns the user has chosen to share, explains how a suggestion was formed, and leaves the decision with the user.

The intelligence layer is not a chatbot bolted onto each screen. It is a shared application capability with a common context model, deterministic facts and forecasts, a recommendation policy, and an optional assistant interface. Calendar, tasks, Focus, wellbeing tools, and CozyQuest can each present a different view of its output, but they use the same sources and rules.

**Product promise:** useful without an LLM, private by default, transparent about uncertainty, and unable to silently change tasks, schedules, rewards, or world state.

## 2. Current product reality and prerequisites

Architecture must distinguish current data from future concepts:

- Tasks have titles, descriptive type/priority fields, completion state, optional local dates, and a permanent first-completion reward ledger. “Project”, “Daily habit” and “Recurring task” are currently labels; no project grouping or recurrence engine exists.
- Calendar is derived from task dates. It has no separate event store or automatic scheduling engine.
- Focus has an in-memory timer, but no durable session history or task association.
- Mood is one replaceable, page-memory-only selection and clears on reload. The app stores no mood history or notes. The breathing pause stores no session data.
- CozyQuest progression is derived from the shared task/reward authority; world state has its own validated v2 schema and commit/recovery path.

The first intelligence release must use only current, approved data. It must not pretend that project membership, habits, completed focus sessions, or mood trends exist. Persisting any of these is a separate product, privacy, transfer, retention, and migration decision.

## 3. Shared architecture

The engine is a one-way analysis and suggestion system around existing authorities. It does not become another source of truth.

```mermaid
flowchart LR
  subgraph Sources[Existing authoritative domains]
    T[Tasks and reward ledger]
    C[Calendar derived from task dates]
    F[Focus timer, ephemeral today]
    W[Mood and self-care, ephemeral today]
    Q[CozyQuest progression and world state]
    P[Projects and habits, future approved domains]
  end
  subgraph Intelligence[Minetodo Intelligence]
    A[Context adapters and consent filter]
    N[Normalized read-only context snapshot]
    D[Deterministic facts, analytics and forecasts]
    R[Recommendation ranking and explanation]
    O[Assistant orchestrator and typed tools]
    S[Scheduling solver and plan proposals]
  end
  UI[Dashboard, Tasks, Calendar, Focus, Wellbeing, CozyQuest]
  Model[Optional local LLM; external model only by explicit opt-in]
  Sources --> A --> N --> D --> R --> UI
  N --> S --> R
  UI --> O
  O --> N
  O -. language help only .-> Model
  Model -. constrained structured result .-> O
  O --> UI
```

### 3.1 Data and context layer

**Responsibility:** assemble the smallest useful, typed, read-only context for one requested capability.

- Domain adapters call existing public APIs/selectors. They do not scrape rendered HTML, read arbitrary localStorage keys, or duplicate reward or world calculations.
- Context is request-scoped and immutable. Each field carries source, time range, freshness, permission status, and derivation metadata. Examples: `openTasks`, `tasksDueToday`, `focusTimerStatus`, `selectedMoodToday`, `earnedProgress`, `activeBiome`.
- The consent filter runs before any context leaves the local deterministic engine. Each capability declares a data manifest; users can disable domains independently. Mood, reflections, and future health-adjacent data are off by default for intelligence use.
- Distinguish `unknown`, `not collected`, `not permitted`, and a true zero. Never convert missing history into a claim about behavior.
- Current context is computed in memory from domain APIs. Do not persist derived profiles, embeddings, prompt histories, or analytics caches by default.
- Future persisted domains (projects, habits, focus history, mood history) each require their own versioned schema, validation, deletion/export behavior, and explicit migration approval. Intelligence reads them through adapters; it does not own their storage.
- Any future cache must be disposable, rebuildable, versioned, and excluded from backups unless approved. The first version should avoid a cache.

### 3.2 Deterministic analytics and prediction engine

**Responsibility:** provide useful answers that remain available offline and can be reproduced exactly from the same input snapshot.

Initial deterministic capabilities:

- Task counts by explicit date/status, overdue and undated totals, and completion summaries over a user-selected range.
- Current task records are a snapshot and have no completion timestamp. Current-state counts are available; completion summaries/rates by historical period require an explicitly approved event/history schema. Never substitute task creation date, due date, or reward-claim time for completion time.
- Workload totals by day/week from dates the user entered; no guessed due dates.
- Calendar capacity comparisons only after the user defines available time. Do not assume eight-hour workdays or infer working hours.
- Focus-duration summaries only after session history and task association are explicitly designed. Today’s timer state alone is not a completed session.
- Simple descriptive baselines (median, rolling average, variability) only when there are enough observations; show sample size and period. Never infer causality from correlation.
- Explainable forecasts using transparent rules, such as remaining scheduled effort divided by user-declared available capacity. Include assumptions, uncertainty range, and inputs that would change the forecast.

Avoid predictive ML when a deterministic rule suffices. No scores that rank a person’s worth, no streak-loss penalties, no productivity diagnosis, and no recommendation based on mood unless the user enabled that use. Analytics must not write to the task reward ledger, grant rewards, or change world progression.

### 3.3 Recommendation engine

**Responsibility:** convert facts and user goals into a short, optional set of actions.

- Candidate generators are deterministic and domain-specific: “choose one task due today,” “split this task,” “move a task to an open slot,” “take a break,” or “enter CozyQuest for a short reset.”
- Rank candidates by explicit user preferences and hard constraints first. Use stable tie-breaking. Avoid opaque global productivity scores.
- Every candidate includes `why`, evidence/source references, assumptions, confidence, affected data, and an expiry/recompute trigger.
- Separate **information** (display a fact), **recommendation** (show a suggestion), and **action** (write a change). Recommendations never mutate data. An action requires a preview and explicit confirmation at the point of change.
- Users can dismiss, snooze, disable a category, or ask “why?”. Feedback changes no task/reward data. Persisted personalization requires a separate retention/reset/export/deletion design.

### 3.4 AI assistant and tool orchestration

**Responsibility:** understand free-form intent and present useful language while authority stays in deterministic code.

- The assistant is an entry point into the shared engine, not an independent planner with database access.
- A registry of narrow, typed, read-only tools may answer `summarize_range`, `list_open_slots`, or `explain_recommendation`. Each tool has input bounds, permission requirements, output schema, and deterministic implementation.
- Write tools, if approved, are a separate allowlist with preview/confirmation UI. Never expose generic `execute`, shell, arbitrary JavaScript, direct storage writes, reward edits, or world-state mutation tools to a model.
- Orchestration: classify intent; request only necessary context; run deterministic tools; optionally ask a model to phrase, classify, or structure a low-risk request; validate structured output; present result and sources; require confirmation for any write.
- Treat model output, imported content, task text, and tool results as untrusted. Prompt injection in a task title cannot grant access or change tool permissions. The model cannot elevate consent or expand the declared data manifest.
- Model failure, unsupported hardware, unavailable network, malformed output, or cancellation falls back to deterministic UI and leaves data unchanged.

LLMs may help with natural-language task capture, intent clarification, drafting a checklist from a broad goal, conversational querying, and tone adaptation. They are not needed for counting, filtering, reward calculation, calendar arithmetic, recurrence generation, workload arithmetic, safety constraints, schedule optimization, permission checks, or deterministic explanations.

### 3.5 Intelligent scheduling

**Responsibility:** propose a feasible schedule, not silently rearrange a person’s day.

- Inputs are explicit: task duration estimates (user-entered or clearly labeled estimates), due dates, priority preferences, availability windows, fixed events, focus preferences, breaks, and timezone. Infer no work hours by default.
- Start with a deterministic solver: hard constraints first, then a documented objective (e.g. minimize lateness, context switching, or fragmentation using user-selected weights). A greedy or bounded search is adequate for a small local task list. Make the objective and tie-breaks visible.
- Return a plan with unscheduled tasks and the reason for each conflict; never conceal infeasibility. Include a preview diff and allow per-task acceptance, editing, or rejection.
- Scheduling must not change task completion, priority, reward claims, or world state. An approved schedule write affects only approved schedule fields through existing task APIs.
- No recurrence, notifications, background scheduling, calendar-service sync, or automatic rescheduling until schema, permission, timezone/DST, and behavior gates are resolved.

### 3.6 Wellbeing-aware intelligence

**Responsibility:** adapt pacing and presentation without diagnosing, pressuring, or making health claims.

- Use direct controls such as “keep suggestions gentle today,” “show fewer suggestions,” or “include my check-in.” A current ephemeral mood choice may influence only the current page/session when the user explicitly opts in; it is not retained for later inference.
- Never infer a mental-health condition, motivation, burnout, or wellbeing trend. Never penalize low mood, missed tasks, a break, or a rest day.
- Default mood/reflection data out of analytics and model prompts. Explain enabled use at opt-in and allow immediate disable/clear.
- Use nonjudgmental copy, uncertainty statements, and easy dismissal. Provide a neutral task-management path with all wellbeing features disabled.
- Persistent mood history or reflection requires a separate consent, retention, export, deletion, backup, and ownership design. No clinical claims or crisis detection are in scope.

### 3.7 CozyQuest companion integration

**Responsibility:** make the shared intelligence feel native without letting game mechanics distort productivity decisions.

- CozyQuest can present optional summaries of already-derived facts: completed steps, current world stage, owned decor, active biome, or a cosmetic activity. Read from existing progression/world APIs.
- Companion language may be model-generated only from a sanitized, minimal snapshot and approved tone guide. It must not imply a task caused a specific mood, diagnose the user, invent progress, or claim unearned rewards.
- Cosmetic suggestions (e.g. visit a biome or place an already-owned decoration) remain optional and use the existing validator and commit path when chosen.
- Keep XP, coins, resources, achievement grants, and one-time completion claims under current authorities. No intelligence recommendation or model response can grant, remove, or recompute rewards.
- Exclude world state from external prompts by default. Remote processing of cosmetic context requires a separate explicit data manifest and consent.

## 4. Data flow and trust boundaries

### Local deterministic flow

1. A user opens an intelligence surface or requests a summary.
2. The capability declares required domains and purpose.
3. Adapters read domain state through existing APIs; consent removes disallowed fields.
4. The engine builds an immutable, time-bounded context snapshot with provenance and missing-data markers.
5. Analytics and the schedule solver produce deterministic facts/candidates.
6. Recommendation policy ranks them and attaches explanations.
7. UI presents facts and optional recommendations. Nothing is written.
8. If a user chooses a write-capable operation, a separate preview shows exact before/after changes. Existing validators and commit/rollback paths perform the confirmed write.

### Optional model flow

1. The user explicitly chooses an AI-assisted action and sees whether the selected model is local or remote.
2. A data manifest shows which fields go to inference. Sensitive domains remain excluded unless separately enabled.
3. Minimize/redact context; send only the current task needed, not the full task database or history.
4. The model returns constrained structured output or draft wording. It has no storage/network tool access beyond its declared allowlist.
5. Validate output against schema and policy; show source facts and uncertainty; do not treat generated claims as facts.
6. Writes remain deterministic, user-confirmed operations. Cancel, failure, or timeout changes nothing.

## 5. Privacy, consent and security model

**Default:** deterministic intelligence runs locally against current app state. No account, server, telemetry, hidden history, or external model call is required.

- **Purpose limitation:** each feature declares why it needs each domain; do not build one broad profile for hypothetical future use.
- **Least data:** compute on demand; pass summaries rather than raw records; avoid sending names, full notes, IDs, reward ledger, or world ownership unless strictly necessary.
- **Domain controls:** independent switches for tasks, calendar dates, focus history, habits, mood/self-care, and CozyQuest; mood/reflection use is off by default.
- **Model mode is explicit:** label “On-device model” versus “External model,” identify provider, disclose data, retention, and likely cost before a remote call, and provide a non-AI alternative. No default remote fallback.
- **No hidden retention:** do not persist prompts, completions, embedding indexes, derived profiles, or recommendation history without a reviewed retention and deletion policy. Browser storage is not encryption.
- **No telemetry by default:** behavior metrics that could reveal personal activity need separate consent; task/mood contents never go into telemetry.
- **Security:** validate tool input/output; treat context as untrusted; enforce permissions outside the model; isolate model work in a worker where supported; cap input/output and execution time; render generated text as text, not HTML.
- **Deletion/export:** future intelligence-specific data must be discoverable, exportable where appropriate, and deletable without damaging task history or reward invariants. Derived caches can be rebuilt or erased.
- **Threat model:** local-first keeps data in the browser profile unless the user chooses otherwise; it does not protect against malware, same-origin script compromise, extensions with access, or physical profile access.

## 6. Capability placement: deterministic, local ML, or external model

| Capability | Recommended engine | External model needed? | Notes |
|---|---|---:|---|
| Task/calendar counts, due/overdue summaries | Deterministic local | No | Exact arithmetic and filters. |
| Reward/XP/world progression | Existing deterministic authority | No | Must remain fully outside AI authority. |
| Workload forecast from dates and declared capacity | Deterministic local | No | Explain assumptions; no hidden working-hours inference. |
| Schedule candidate generation | Deterministic local solver | No | Constraint optimization is structured, testable, explainable. |
| Recommendations from explicit goals/preferences | Deterministic local rules | No | LLM phrasing is optional; ranking stays policy-controlled. |
| Habit trends or focus analytics | Deterministic local statistics | No | Requires separately approved history and data lifecycle. |
| Mood-aware pacing | User-selected rules | No | Sensitive domain off by default; no inference or diagnosis. |
| CozyQuest progress summaries | Existing derivations + templates | No | Model only for optional varied narration. |
| Natural-language task capture / intent clarification | Local parser first; optional LLM | No, but can materially help | Local model can structure ambiguous language; remote model improves language breadth at privacy/cost tradeoff. Preview task/date/priority before save. |
| Drafting a project breakdown from a broad goal | LLM optional | No, but useful | Draft checklist only; requires real project domain first. |
| Conversational questions over user data | Deterministic tools plus optional LLM interface | No for common intents | LLM improves language flexibility. Ground answers in tool output and cite local facts. |
| Long-form coaching, creative reframing | LLM optional, carefully scoped | Often improves quality; not core | No clinical/medical advice or pressure. Keep a deterministic alternative. |
| Exact duration prediction from sparse personal data | Do not promise | No | A model cannot compensate for absent or unreliable history. |
| Mood recognition from text/audio/behavior | Exclude from initial product | No | Sensitive and unnecessary; requires separate review even if technically possible. |

## 7. Technology evaluation

Minetodo currently uses a static, no-build HTML/CSS/vanilla JavaScript app with classic scripts and UMD modules. Preserve that baseline for the first deterministic intelligence milestones.

| Option | Advantages | Costs/risks | Recommendation |
|---|---|---|---|
| Plain JavaScript in current architecture | Zero install/build; offline and `file://`; inspectable and testable; deterministic logic is small. | No automatic type checking; classic script order must be maintained. | **Use for 8.1–8.3:** contracts, context adapters, deterministic analytics and recommendations. Keep pure functions and explicit test vectors. |
| IndexedDB | Structured local datasets and transactional object stores. | Async lifecycle and migrations add complexity; quota/eviction varies; file-origin behavior differs. | **Do not introduce solely for intelligence.** Re-evaluate if an approved persisted domain exceeds current storage needs. Maintain export, validation and migration tests. |
| Web Worker | Keeps larger calculations/model inference off the UI thread. | Messaging, cancellation and compatibility paths; current workloads may not justify it. | Add only when measured work blocks UI; preserve a small-data synchronous fallback. |
| Browser local LLM (WebLLM or Transformers.js) | Language tasks without sending prompts to a remote inference API; can remain on-device. | Model download/storage size, WebGPU/browser/hardware variability, latency, battery, model licensing and quality limits; `file://` and offline first-run need special validation. | **Experimental optional adapter, not a dependency.** Compare after deterministic core and a concrete need. Download only after explicit choice; gracefully handle unavailable/offline hardware. |
| External hosted LLM API | Strong language coverage without local model download/hardware requirements. | User context leaves device; provider retention, region, terms, outages, cost, credentials, network/security and consent burden. | **Not in initial roadmap.** Requires explicit product/privacy/cost/security approval, provider evaluation and remote data-flow design. Never silently fall back from local to remote. |
| Cloud analytics/vector database/agent framework | Could support cross-device scale or retrieval at larger-product scale. | Infrastructure, accounts, schema duplication, synchronization, lock-in and attack surface without current need. | **Reject for current product direction.** No vector store or generic agent framework is needed for a small local structured task manager. |

Current documentation describes IndexedDB as structured client-side storage with transactions, and Web Workers as background threads. Transformers.js documents WASM CPU execution and WebGPU options; WebLLM describes browser-local inference via WebGPU and local model caching. These are viable experiments, not guarantees of uniform device support or dependable offline first-run behavior. Before adoption, evaluate supported browsers, model licenses, download size, cold-start time, memory, and output quality on representative hardware. [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), [MDN Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [Transformers.js](https://huggingface.co/docs/transformers.js/index), [WebLLM local inference](https://webllm.io/docs/guides/local-inference/).

## 8. Dependency graph and phased roadmap

```mermaid
flowchart TD
  I[8.0 Product identity and data inventory] --> A[8.1 Consent and context contracts]
  A --> D[8.2 Deterministic analytics]
  D --> R[8.3 Explainable recommendations]
  A --> S[8.4 Scheduling constraints and read-only solver]
  S --> R
  R --> U[8.5 Shared Intelligence UI across surfaces]
  U --> T[8.6 Typed assistant tools and deterministic orchestration]
  T --> L[8.7 Optional local model adapter]
  T --> C[8.8 External model design, separately gated]
  A --> W[Wellbeing data lifecycle approval]
  W --> WH[Wellbeing-aware recommendations]
  A --> P[Project and habit domain approval/migrations]
  P --> PX[Project/habit context adapters]
  U --> Q[CozyQuest read-only integration]
  Q --> X[Cosmetic action preview through existing APIs]
```

| Phase | Deliverable | Entry criteria / gate | Exit criteria |
|---|---|---|---|
| 8.0 Product framing and inventory | Approve identity/promise, inventory current vs future data, glossary and non-goals. This proposal is a starting artifact. | Product review. | Users understand what Minetodo Intelligence does and does not do; owners agree on one shared engine. |
| 8.1 Consent and context contracts | Data manifest, permission model, immutable snapshot types, provenance/missing-data semantics, capability boundaries. Read current data only. | Approve domains for each first capability; mood disabled by default. | Tests prove minimization, consent filtering, unknown-vs-zero and no writes. |
| 8.2 Deterministic analytics | Counts, summaries and explainable workload projections over current task/date fields. | 8.1 complete. | Same input yields same result; every fact links to source and period; offline, no schema changes. |
| 8.3 Recommendation policy | Candidate interface, deterministic ranking, reasons, expiry, dismiss/snooze controls (ephemeral first). | 8.2 complete; preference needs clarified. | Optional/read-only, stable results; no opaque score or silent mutation. |
| 8.4 Scheduling solver | User-defined availability, explicit duration inputs, constraint model, infeasibility reasons, preview plan. No write path initially. | Scheduling semantics, timezone/DST and duration UX approved; projects/recurrence not assumed. | Feasible and infeasible cases reproducible; proposes only; no notifications or auto-movement. |
| 8.5 Shared Intelligence surface | One panel/card with shared explanation UI in dashboard, tasks, calendar, focus and CozyQuest via adapters. | Core APIs stable; accessible navigation/dismiss controls specified. | All surfaces use same engine/output contracts; no duplicate rules per screen. |
| 8.6 Assistant and tool orchestration | Optional conversational UI over read-only typed tools; structured output validation; write preview/confirmation framework. | Tool threat model and assistant scope approved. | Prompt injection cannot expand tools/data; failure is safe; answers cite sources; no model-only authority. |
| 8.7 Optional local model adapter | Compare WebLLM and Transformers.js on agreed hardware/browser matrix for one bounded language task. | 8.6 useful without model; size/license/performance reviewed. | Opt-in download, local-inference disclosure, offline/failure fallback, no external prompt transmission. Omit if value is unproven. |
| 8.8 External model adapter (separate gate) | Optional remote inference only if local options fail a validated need. | Explicit approval of provider, data manifest, retention, cost, credentials, security, outage behavior and consent UX. | No default remote path; usage limits, deletion/retention terms and service tests documented. |
| 8.9 Domain expansion | Add projects, habits, focus history or mood history only through their own proposals/migrations, then register adapters. | Each domain’s schema, ownership, lifecycle, transfer and deletion approved. | Intelligence reads validated APIs; reward/world authority unchanged. |
| 8.10 Wellbeing and CozyQuest integration | User-controlled pacing and read-only companion narration; optional cosmetic actions via existing validated flows. | Wellbeing consent/copy review; CozyQuest scope agreed. | No diagnosis, coercion, invented rewards, or unconfirmed changes. |

Parallel work is possible only after context contracts stabilize. Analytics and UI adapters may then be developed separately, but no two writers should change the same files concurrently. External models, persisted sensitive domains, new project/habit schemas, recurrence, notifications, and task/reward/world changes remain explicit decision gates.

## 9. Initial acceptance and non-goals

The first useful version should answer “What needs attention today?” with deterministic, source-linked facts and at most a few optional recommendations. It should work offline in the current static app, with no new storage schema and no model. It must not change tasks, dates, priorities, completion state, reward claims, XP, coins, resources, world state, or backups.

Acceptance checks for every later capability:

1. Declare data inputs, purpose, permissions and retention before implementation.
2. Provide a deterministic fallback that remains useful offline.
3. Identify source facts, assumptions, sample size and uncertainty.
4. Test missing data, malformed data, consent denial, cancellation and dependency failure.
5. Verify no writes before explicit confirmation; validate and commit through owning domain APIs.
6. Prove reward ledger, task schema, world-state v2, import/export and recovery guarantees remain intact unless a separately approved migration explicitly changes them.
7. Measure UI responsiveness, accessibility, device compatibility and user comprehension before claiming benefit.

**Non-goals:** clinical assessment/treatment; automatic mood/emotion detection; autonomous task completion; silent rescheduling; hidden behavioral profiling; social sharing; cloud sync; generic agent access to the device; and AI-generated rewards or world progression.

## 10. Decisions required before implementation

- Who is the first target user and which single “next decision” is most valuable: daily task choice, workload balancing, or language-based capture?
- Which task fields and date ranges may deterministic analytics use by default?
- Should focus session history be a separate optional local domain? What are association, retention, export and deletion rules?
- Should mood ever inform suggestions? If so, which exact user action enables it, and how does consent expire?
- What are availability and duration semantics for scheduling, including timezone, travel, breaks and DST?
- Is assistant access strictly read-only for its first release? **Recommended: yes.**
- Is a model download acceptable, and what maximum size and supported device floor are acceptable?
- Would a remote model provider ever be acceptable? If so, what data may leave the device, at what cost and retention terms?
- Which assistant-written drafts may be saved only after explicit review?
- How should users inspect, reset, export, or delete personalization and future derived data?

Recommended decision order: validate the product promise and one target problem; approve 8.1 data/context boundaries; then ship deterministic analytics before evaluating an LLM. Add a model only if evaluation shows a meaningful advantage over clear deterministic controls.

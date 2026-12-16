# Minetodo Intelligence — Decision Register and Phase 8.1 Specification

**Status:** design specification; no runtime implementation or new persistence is authorized by this document. **Architecture authority:** [INTELLIGENCE_ARCHITECTURE.md](INTELLIGENCE_ARCHITECTURE.md). **Date:** 2026-12-09.

## 1. Executive decision

Phase 8.1 should establish a **read-only, request-scoped context contract** over validated existing task data, with explicit provenance, availability and permission states. It should add no durable state, no model dependency, no new task/world fields, and no UI that suggests nonexistent history. All intelligence output remains subordinate to existing task, reward, progression, world-state, import, and recovery authorities.

The smallest useful deterministic foundation after those contracts are in place is a “today at a glance” summary: current open tasks dated today, past-dated open tasks, undated open tasks, and tasks dated today that are currently marked done. This is a current-state snapshot, not a completion timeline: tasks have no completion timestamp. Until D04 is resolved, call past dates “past-dated,” not overdue. Keep this small summary in Phase 8.2; Phase 8.1 supplies the safe context on which it depends.

## 2. Complete proposal review and architectural conclusions

The accepted architecture specifies seven shared concerns: context/data adapters, deterministic analytics/predictions, recommendation policy, AI/tool orchestration, scheduling, wellbeing-aware intelligence, and CozyQuest integration. Its constraints are carried forward here:

- One shared engine serves all app surfaces; domain adapters are the only readers, and domain modules remain the only writers/authorities.
- Context is request-scoped, minimal, immutable and source-attributed. Unknown, absent, denied, invalid and true zero are distinct.
- Deterministic local rules are the baseline. Recommendations are optional and read-only. Writes require a separate preview and confirmation through owning APIs.
- The model is optional language help only; no model is needed for facts, arithmetic, scheduling constraints, permission enforcement or reward/progression calculations.
- Mood/reflection are excluded by default; no diagnosis, inference, pressure or hidden retention. Current page-only mood may only be used for an explicitly enabled current request.
- Scheduling requires explicit availability/duration semantics and initially proposes only. No recurrence, notifications, silent rescheduling or date/time schema changes are implied.
- CozyQuest consumes derived read-only context. Intelligence cannot grant or alter XP, coins, resources, achievements, ownership, or world state.
- No account/cloud, external model, prompt log, analytics cache, embedding index, profile, or persistent recommendation feedback is required for the initial foundation.

The proposal’s current-data inventory is confirmed against repository APIs: task v2 stores tasks and the permanent reward ledger; world v2 stores explicit owned-world deltas and grants; the calendar derives from task dates; Focus, mood, and breathing state are in memory. Task records include `createdAt`, `date`, `done`, and `rewardClaimed`, but **no completion timestamp**. A task due date is not evidence of when it was completed. Project and habit types remain labels.

## 3. Capability classification by existing data versus new schema

“Existing data” below means data already persisted under current validated schemas. In-memory signals are listed separately and must not be described as history.

| Capability | Available inputs now | Class | Phase 8.1/8.2 boundary |
|---|---|---|---|
| Open/done task counts and current task list summary | Current task v2 `tasks[]`, validated by `src/storage.js` | Existing persisted | Read-only. “Done” means current `done` state, not when completion happened. |
| Dated today / past-dated / undated open task counts | Current task `date`, `done`, plus injected local `YYYY-MM-DD` | Existing persisted | Deterministic comparisons. Call dates before today “past-dated” until task-date semantics are clarified. No title needed. |
| Tasks scheduled today that are marked done | Current task `date`, `done` | Existing persisted | Label as current state (“scheduled today, marked done”), never “completed today.” |
| Current lifetime XP/coins/resources and derived level/stage | Validated task reward ledger/baseline plus existing rules/progression APIs | Existing persisted inputs; derived output | Call owning derivation APIs. Never read or write an intelligence-owned duplicate. Not a time-series. |
| Current CozyQuest active biome, owned decor, saved placements | Validated world-state v2 through world APIs | Existing persisted | Optional, read-only context after domain permission; not needed for smallest foundation. |
| Search by title or task-specific natural-language request | Current task titles | Existing persisted, but content-sensitive | Local deterministic matching is possible. Exclude raw titles from general summaries and all model contexts by default. |
| Calendar day counts | Current task dates | Existing persisted | Day counts only. There are no time slots, fixed events, durations or availability windows. |
| Current running/paused Focus timer | In-memory timer snapshot in current page | Ephemeral only | May describe current timer status in the active page only. It cannot support session history, completed-session analytics or cross-reload continuity. |
| Current mood selection / breathing toggle | In-memory page state | Ephemeral and sensitive | Exclude by default. No trend, history, inference, export, or backup representation exists. |
| Completion rate/trend by day or week | No completion timestamp/event history; current task state may be edited/deleted | **Requires new event/history schema** | Do not calculate from `createdAt`, task due date, or ledger `claimedAt` as a substitute. |
| Projects, membership, project workload | “Project” is only a task type label; no membership/identity model | **Requires new task/project schema** | Needs project lifecycle, membership, archival/deletion, migration and transfer decisions. |
| Habits, recurrence, streaks, habit analytics | “Daily habit” and “Recurring task” are labels only | **Requires new habit/task schema** | Requires occurrence identity, timezone/DST, missed occurrence, reward and deletion semantics. |
| Focus session trends and per-task focus time | No persisted session log or task association | **Requires new focus-history schema** | Define start/end, interruptions, abandoned sessions, edits, retention and task linkage first. |
| Mood trends, self-care correlations, reflections | Mood and breathing are not persisted; no journal | **Requires sensitive new schema** | Separate opt-in and lifecycle review. No inference or clinical interpretation. |
| Available capacity / fixed calendar commitments | No availability or event store | **Requires new scheduling/preferences schema or explicit ephemeral inputs** | Solver cannot infer work hours. Day-level task due dates alone are insufficient for time-slot scheduling. |
| Duration estimates and observed duration errors | No task duration estimate or work log | **Requires new fields/history** | User estimates may be optional future data; historical prediction needs observed sessions and lifecycle review. |
| Persistent consent choices, disabled domains, recommendation dismissals/preferences | No Intelligence settings/profile schema | **Requires settings persistence decision** | Phase 8.1 can use an in-memory per-request allowlist and fixed deny-by-default policy; it must not save preferences. |
| Assistant conversations, prompt history, embeddings, derived profiles | None | **New persistence, explicitly out of initial scope** | Do not store. If later proposed, specify retention, reset, export, deletion, backup and model-provider behavior. |
| Scheduled plan persistence / accepted time blocks | Current task date is day-only and means a task date, not a slot | **Potential schema change** | In-memory plan proposal is possible; saving time blocks or changing due-date meaning requires approval. |

### Capabilities runnable without new schemas

With existing persisted data, deterministic local code can accurately report current task-state counts, explicit task-date buckets, current ledger-derived totals/progression, and world-state summaries. It can rank basic candidates based on task date and current status once date semantics and a ranking policy are separately defined. It cannot produce true completion trends, capacity forecasts, duration predictions, habits, project roll-ups, or wellbeing correlations from current data.

### New-schema capability families

Before implementing a family, define its domain owner, fields, schema version, validation, migration, backup/export inclusion, retention, deletion, recovery behavior, import compatibility, and impact on existing task/reward/world invariants. Do not put these records inside an “Intelligence profile” merely to simplify reads.

## 4. Decision register

Status meanings: **Open** = user/product decision remains unresolved; **Recommended** = proposed default for review, not silently treated as approved; **Gate** = no implementation depending on it until explicitly decided. No row below authorizes new persistence or remote processing.

| ID | Decision area | Unresolved decision | Recommended default | Status / implementation consequence |
|---|---|---|---|---|
| D01 | First user problem | Which single decision should Intelligence improve first: what to do today, workload balance, or language capture? | Start with “what needs attention today?” from current task state. | Open; validates smallest foundation and UI. |
| D02 | Data purpose | Which capability may use which domain and fields? | Per-capability manifest; current user request may use only the minimum local task fields. | Open; 8.1 must define manifest format, not a broad profile. |
| D03 | Task content | May task titles be used for summaries or assistant/model context? | Titles stay local; exclude from count summaries and all model contexts by default. | Recommended; any language feature shows exact submitted text and data route. |
| D04 | Date semantics | Does task `date` mean due date, planned date, or both? How are past dates interpreted? | Preserve current behavior and call it “task date” until product clarifies. Do not infer deadlines or completion dates. | Open; impacts overdue wording and future schedule solver. |
| D05 | Timezone / local day | Which timezone defines “today,” especially around travel or DST? | Use the app’s current device-local date, injected by the caller; never convert date keys through UTC. | Recommended for day buckets; cross-timezone scheduling remains gated. |
| D06 | Historical completion | Is completion history valuable, and what event fields/retention are acceptable? | No new history in initial foundation; current task state only. | Gate for trends/rates over time; requires event/history schema and deletion/export design. |
| D07 | Project model | Project identity, membership, multiple projects, archive/delete semantics, and what happens to member tasks? | Keep “Project” as descriptive label until separately designed. | Gate; requires schema/migration/transfer decisions. |
| D08 | Habit/recurrence model | Definition of habit, occurrence generation, timezone/DST, missed days, editing, deletion and reward behavior? | No recurrence engine or habit analytics now. | Gate; task schema, calendar and reward behavior may be affected. |
| D09 | Focus history | Persist sessions? Link one/multiple tasks? How represent pause, abandon, reset, overlap, manual correction? | Keep the timer ephemeral; no session analytics. | Gate; requires new store/record contract and retention/deletion. |
| D10 | Wellbeing data | May mood history or free-text reflections exist? Are they used by Intelligence? | Mood/reflection excluded and unpersisted; current mood remains page-only. | Gate; sensitive separate consent, lifecycle, backup and deletion review. |
| D11 | Wellbeing consent | Can current mood affect a suggestion, and how is consent granted, scoped and revoked? | Off by default; no mood input in 8.1/8.2. | Gate for any mood-aware feature; no inference. |
| D12 | Availability and capacity | How does a user define work windows, breaks, fixed commitments, travel, timezone and capacity? | No inferred hours. Scheduling starts only with explicit inputs; no assumed calendar integrations. | Gate for capacity forecast/time-slot solver. |
| D13 | Duration estimates | Who supplies estimates, can they be learned, and how are corrections retained/deleted? | No predicted duration; allow no duration claims until approved user input/history exists. | Gate for duration analytics and scheduling objective. |
| D14 | Consent/settings persistence | Should domain opt-outs, tone preferences, or capability settings survive reload? | Phase 8.1 allowlist is in-memory per request; no persisted profile/settings yet. | Open; persistent choices require settings schema and export/reset/deletion semantics. |
| D15 | Recommendation feedback | Should dismissals, snoozes, acceptance or preference feedback persist? For how long? | Ephemeral dismissal only in first display; no behavioral profile. | Open; durable feedback requires retention, reset, export and deletion policy. |
| D16 | Derived data/cache | May summaries, analytics, model inputs, embeddings or profiles be cached? | Compute on demand; persist none. | Recommended; any cache needs rebuildability, expiry, backup exclusion and erase path. |
| D17 | Assistant transcript | Should chats be saved, searchable, included in backup, or used for personalization? | No transcript/prompt persistence. | Recommended; new sensitive store and lifecycle review if changed. |
| D18 | Local model downloads | Is optional model download acceptable? Maximum size, license policy, cache location, offline behavior and supported hardware? | No model in 8.1–8.3; local inference experiment only after proven need. | Open; model files may be large and separately cached by runtime. |
| D19 | External model/provider | Is any personal data ever allowed off-device; which provider, region, retention, cost and outage fallback? | No external model or silent remote fallback. | Gate; separate threat model, user consent and cost/security approval. |
| D20 | Assistant tool authority | Read-only initially? Which write actions, confirmation language, and exact fields could ever be exposed? | Read-only tools for first assistant release; no direct model writes. | Recommended; writes require typed allowlist and UI confirmation. |
| D21 | Export/backup inclusion | Which future settings/history/derived records are included in backup? How does partial restore work? | 8.1 has nothing new to export; future domains opt in only after lifecycle review. | Open; before any persistent new domain or cache. |
| D22 | Deletion semantics | What does “delete Intelligence data” remove: preferences, feedback, caches, transcripts, downloaded models, or source task data? | Deleting Intelligence data must never delete task/reward/world records; derived data is erasable independently. | Open; define discoverability, scope, confirmation and verifiable completion before persistence. |
| D23 | Retention | Retention period for events, focus, mood, assistant history, recommendation feedback and backup copies? | No new data retention in first foundation. | Open; per-domain retention and backup pruning rules required before storage. |
| D24 | Migration | How are new schemas versioned/migrated, and how do older app versions handle unknown domains? | No migration in 8.1; future domains validate independently and fail closed without corrupting tasks/world. | Gate for every new schema. |
| D25 | Recovery/corruption | How are new domains quarantined, backed up, restored, and prevented from blocking unrelated tasks? | Keep intelligence context read-only; invalid domain reports unknown/partial and does not overwrite source data. | Open for future domains; align with existing two-domain recovery guarantees. |
| D26 | CozyQuest context | Which world fields can be shown to Intelligence or sent to a model? | Local read-only summaries only when requested; exclude world state from remote context. | Recommended; cosmetic actions remain in existing validators/commit flow. |
| D27 | Measurement/telemetry | How can product usefulness be evaluated without collecting personal behavior? | Local user feedback/research first; no telemetry or task-content analytics. | Open; separate consent and data minimization before any instrumentation. |
| D28 | Accounts/sync | Will Intelligence ever span profiles/devices? | Out of scope for Phase 8; no identity or cloud dependency. | Gate; requires separate Phase 6 architecture/ownership/security decisions. |

### Decision order

For the initial local task snapshot, use the recommended D01–D05 defaults: focus on “what needs attention today,” request only the task domain, omit titles, preserve neutral “task date” language, and inject the device-local date. These defaults are narrow and reversible; a broader metric or different date meaning needs a product decision. Resolve D14 before making privacy preferences persistent. Resolve domain-specific decisions (D06–D13) before introducing those domains. Resolve D17–D20 before assistant/model work. Resolve D21–D25 before any new persistent data. Remote processing and cross-device identity remain separate gates.

## 5. Smallest useful deterministic foundation

### First vertical slice: “Today at a glance” (Phase 8.2 candidate)

Use only current validated task state and an injected device-local date. Report four facts:

1. Open tasks whose task date equals today.
2. Open tasks whose non-empty task date is earlier than today (label **past-dated**, not overdue, until D04 is resolved).
3. Open tasks with no task date.
4. Tasks dated today that are currently marked done.

Show the source period as **current saved task state** and the date used. State that completion timing is unavailable. Do not say “completed today,” calculate completion rates/trends, infer duration/capacity, use mood/focus, read world state, or inspect titles/priority/reward fields. The empty state is zero only when storage was successfully read and no task records exist; invalid, partial, or unavailable storage yields “summary unavailable/incomplete,” not a zero count.

This is deliberately not a recommendation system. It is the smallest useful deterministic fact surface that validates the context contract before adding ranking or forecasting. It needs no model, dependency, schema, cache, user profile, consent preference store, or write path.

## 6. Phase 8.1 implementation specification

### Objective and boundary

Deliver pure, testable context-contract modules and additive load-quality metadata from existing task storage. Phase 8.1 does not add visible Intelligence UI, analytics history, recommendations, scheduler, AI assistant, local/remote model, schema, migration, settings key, telemetry, or persistent consent. It creates the permission/provenance boundary needed for a later local read-only summary.

**In scope:** domain/capability manifests; request-scoped allowlist intersection; minimum task-field projection; source availability/completeness contract; immutable context snapshots; explicit local-date input; fail-closed behavior; unit and storage contract tests.

**Out of scope:** task or world data edits; persistent preferences or dismissals; mood/focus/world context in the first contract; title-based prompts; new recommendation persistence; import/export changes; browser UI; external network/model dependencies.

### Proposed module boundaries

- `src/intelligence/manifest.js` — frozen registry of capability IDs, requested domains, fields, sensitivity labels, local-only policy, and whether a capability is permitted in this phase. Unknown capability IDs fail closed.
- `src/intelligence/taskContext.js` — pure adapter/projection from the validated task load result plus explicit request metadata. It reads no storage or DOM itself.
- `src/intelligence/context.js` — validates the manifest, intersects requested and caller-allowed domains, normalizes per-domain availability, deep-freezes the request-scoped result, and returns structured issues rather than fabricating values.
- `src/storage.js` — add non-persistent load-result metadata sufficient to distinguish successful absence, complete valid state, valid-but-partial state, invalid/quarantined state, and read failure. No keys or serialized schema change.
- `tests/intelligence-*.test.js` — pure context, policy, and source-quality contracts using fixtures/fake storage; `tests/storage.test.js` — additive load-result metadata regression coverage.

Keep each new browser module UMD/classic-script compatible. If Phase 8.1 does not need browser UI, it need not be wired into `index.html` yet. The existing `src/storage.js` and rules remain authoritative; do not create a second task validator or reward calculator.

### Request and permission contract

Every context build receives an explicit request object with:

- `capabilityId` from the frozen manifest;
- `requestedAt` and `localDate` supplied by the caller (pure code must not read the clock or infer timezone);
- `allowedDomains` for this in-memory request only;
- source load results for requested domains, already produced by their owning modules.

The builder intersects `allowedDomains` with the capability manifest. Missing allowlist, unknown capability, unknown domain, unapproved capability, or a denied domain produces a structured `not-permitted`/`unavailable` result and no data for that domain. No consent setting is written. The first registered capability is `today-overview` with only the `tasks` domain; mood, focus, wellbeing, world, assistant, and remote inference are not registered as allowed inputs for this slice.

### Task projection contract

The 8.1 task context includes only:

- `date`: valid local `YYYY-MM-DD` string or `null` for no date;
- `done`: validated boolean.

Do not include task title, raw ID, type, priority, `createdAt`, `rewardClaimed`, ledger, reward snapshots, or derived XP in the first `today-overview` context. Later capabilities may request a reviewed field set from the manifest. Date comparisons are lexical only after existing validation and use the supplied local date; never parse a date key as UTC.

The source envelope records `sourceDomain: 'tasks'`, the owning storage schema version, whether the state is complete/partial/empty/invalid/unavailable, a capture time supplied by the caller, and validation issue codes/counts (not raw task text or storage errors that may contain personal content). If the source is partial, numbers must be labeled incomplete; if invalid/unavailable, do not emit facts. If no task key exists and storage read succeeded, return `empty` and a valid zero-task snapshot. If data was quarantined or storage read failed, return `invalid` or `unavailable`, never `empty`.

### Additive storage metadata requirement

Current task loading can fall through to an empty-looking state after an invalid key or failed read. Before summary output is enabled, the load result must expose enough non-persistent status to distinguish:

| Load status | Meaning | Context behavior |
|---|---|---|
| `available` | Existing state validated with no skipped/invalid records. | Counts may be described as complete current state. |
| `partial` | Validator/migration returned a usable state with record warnings or skipped values. | Only explicitly partial summaries; disclose incompleteness. |
| `empty` | Reads succeeded; neither current nor legacy task key contained data. | A true current zero-task state. |
| `invalid` | Stored data failed parsing/validation or was quarantined and no valid state replaced it. | No zero; summary unavailable with neutral reason. |
| `unavailable` | Storage read failed, or recovery/load state is not safe to consume. | No zero; summary unavailable. |

Preserve existing `state`, `source`, `migrated`, `issues`, quarantine, migration and recovery behavior. The new metadata is return-value-only. Do not add per-task fields, keys, serialized files or a settings store. Keep detailed storage errors out of user-facing output unless sanitized into fixed issue codes.

### Return shape (in-memory contract, illustrative)

```js
{
  contractVersion: 1,
  capabilityId: 'today-overview',
  requestedAt: 'caller-supplied ISO timestamp',
  localDate: 'caller-supplied YYYY-MM-DD',
  domains: {
    tasks: {
      access: 'allowed',
      availability: 'available | partial | empty | invalid | unavailable | not-permitted',
      source: { name: 'task-storage', schemaVersion: 2, capturedAt: 'caller-supplied timestamp' },
      tasks: [{ date: 'YYYY-MM-DD or null', done: false }],
      issueCount: 0
    }
  }
}
```

This object is transient and never serialized or backed up. The illustration does not define an on-disk schema. Any invalid field rejects the affected source or marks it partial; it must not be coerced into a plausible default. `unknown`, `not-collected`, and `not-permitted` stay distinct.

## 7. Phase 8.1 acceptance criteria

1. Every capability has a frozen manifest declaring purpose, allowed domains, minimal fields, sensitivity, and local/remote boundary.
2. Unknown/unapproved capabilities and absent allowlists fail closed; disallowed domains contribute no values.
3. Task projection contains only `date` and `done` for `today-overview`; no title, ID, priority, rewards, or ledger data is present in the result.
4. The builder is deterministic for identical input and injected request date/time; it does not read `Date`, `localStorage`, DOM, network, timers, or random values.
5. Context output is request-scoped, immutable, and contains provenance, schema version, capture time, availability, and sanitized issue metadata.
6. The storage loader distinguishes `available`, `partial`, `empty`, `invalid`, and `unavailable` without adding or changing persisted keys, state fields, migrations, backups, or recovery behavior.
7. Invalid/quarantined/read-failed sources cannot become zero counts. Partial sources are clearly marked partial.
8. A valid empty storage read can be represented as a true empty task state; “no records” is distinct from “no data available.”
9. The `localDate` is supplied by the caller and validated using the existing local-date rules. No UTC date drift occurs.
10. No API in this phase writes tasks, rewards, world state, settings, profiles, contexts, logs, caches, or backups.
11. Existing task schema, reward formula/ledger, world-state v2, transfer envelope, import-before-write, rollback, and recovery-marker contracts remain unchanged.
12. Modules preserve vanilla JS, UMD, classic-script, `file://`, and built-in `node:test` compatibility; no dependency or network request is introduced.
13. Tests cover allow/deny/unknown manifest cases; complete/partial/empty/invalid/unavailable sources; malformed dates/status; immutability; no leakage of excluded fields; and exact repeatability.

## 8. Recommended delivery sequence after this specification

1. Implement the additive task-load status metadata and pure context modules using the recommended D01–D05 defaults; inspect all storage failure/migration/quarantine paths.
2. Run focused and full regression suites; verify serialized task/world fixtures and export/import remain shape-compatible.
3. After 8.1 passes, implement the 8.2 “Today at a glance” summary with the snapshot wording specified above. Keep it deterministic, local, read-only, and title-free.
4. Do not advance to persisted history, scheduling writes, wellbeing analytics, persistent preferences, or model orchestration until their register rows are resolved.

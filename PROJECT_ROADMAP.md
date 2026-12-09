# Minetodo Project Roadmap

**Verified:** 2026-12-09
**Phase 3.1 baseline:** c7050ee on main (origin/main)
**Current branch:** feature/phase-3.1-mood-checkin (7.1 local changes pending commit)
**Scope:** Phases 0–8 from the project handoff, reconciled against the checked-in implementation, tests, Git history, README, PRD, architecture guide, and current AGENTS.md.

Status terms: **Complete** means supported by implementation and regression evidence; **Partially complete** means meaningful pieces exist but the roadmap scope is unfinished; **Not started** means no implementation for that phase’s future scope; **Needs clarification** means requirements or acceptance criteria are not yet defined. “Blocked” is reserved for an external dependency preventing otherwise-defined work.

## Phase summary

| Phase | Status | Verified basis |
|---|---|---|
| 0 — Foundation | Complete | Static vanilla app, UMD modules, local-first storage, and test baseline exist. |
| 1 — Task Engine | Complete | CRUD, reward matrix, permanent ledger, validation/migration, transfer and persistence tests are implemented. |
| 2 — Living World / CozyQuest | Complete | Phases 2.1–2.8 are implemented and covered by world, shell, lifecycle and responsive tests; latest history includes stabilization and documentation commits. |
| 3 — Self-care and Focus | Partially complete | Focus timer and Self-care task label predate Phase 3. Subphases 3.1 Mood Check-In and 3.2 Guided Breathing Pause are implemented as ephemeral, reward-neutral dashboard tools. Persistent mood history, journaling and recurrence remain gated by data-lifecycle or schema decisions. |
| 4 — Advanced Task Management | In progress; 4.1 complete | Search composes with status/date filters in memory; 405-test suite passed. |
| 5 — Game Mechanics and Progression | Partially complete; 5.1–5.2 complete | Existing progression remains intact; companion greeting and schema-neutral placement preview shipped. Economy and crafting remain gated. |
| 6 — Social Features | Not started; architecture gated | Identity, consent, access control, data ownership, sync conflicts, hosting and deletion rules must be approved before implementation. |
| 7 — Production Readiness | Partially complete; 7.1 complete | Local recovery/security review documented and two local hardening issues fixed. CI provider, deployment, backend and monitoring require architecture/cost approval. |
| 8 — Intelligence and AI | Not started; privacy and service gated | First propose consent-aware local insights and deterministic planning. Mood/task-history use, remote inference, external APIs and operating cost require explicit review. |

## Subphase inventory

- Phases 0 and 1: the handoff provides phase-level scope but no numbered subphases; both are complete.
- Phase 2: 2.1 isometric rendering, 2.2 world grid/tiles, 2.3 camera/navigation, 2.4 object inspection, 2.5 XP progression, 2.6 persistence, 2.7 decorations/biomes, and 2.8 dashboard/integration are complete.
- Phase 3: 3.1 Mood Check-In and 3.2 Guided Breathing Pause are complete. 3.3 mood history, 3.4 journaling and 3.5 recurrence are planned but have data-lifecycle or schema approval gates.
- Phases 4–7: subphases and acceptance criteria are defined below. Schema, infrastructure, identity and cost decisions remain gated where noted.
- Phase 8: 8.1 consent/data boundary, 8.2 local insights, 8.3 duration/workload estimates, 8.4 recommendations, 8.5 natural-language task entry, 8.6 intelligent scheduling and 8.7 adaptive companion are planned; see the detailed section below for acceptance and approval gates.

## Phase detail

### Phase 0 — Foundation — Complete

**Implemented:** browser-run static shell, vanilla HTML/CSS/JavaScript, UMD modules, local-first operation, and dependency-free Node tests.
**Dependencies:** none.
**Evidence:** README run instructions and architecture script-order/UMD sections; the current full suite passes: 417 passed, 0 failed, 0 skipped after Phase 5.2 (2026-12-09).
**Acceptance:** the existing app runs from the documented static entry point; source remains compatible with the project’s no-build constraints.

### Phase 1 — Task Engine — Complete

**Implemented:** task create/edit/complete/reopen/delete, 12 reward outcomes, permanent first-completion ledger, derived totals, storage validation and migration, JSON export/import.
**Evidence:** `src/rules.js`, `src/storage.js`, `src/transfer.js`; `tests/tasks.test.js`, `tests/rewards.test.js`, `tests/invariants.test.js`, `tests/storage.test.js`, `tests/transfer.test.js`.
**Acceptance:** rewards are derived from the ledger and paid once; persistence and import validation preserve documented invariants.

### Phase 2 — Living World / CozyQuest — Complete

**Subphases:** 2.1 isometric renderer; 2.2 grid/tiles; 2.3 camera; 2.4 inspection; 2.5 XP progression; 2.6 persistence; 2.7 biomes/decorations; 2.8 productivity dashboard and integration.
**Implemented:** world composition and Canvas renderer, camera/input/target selection, XP-derived stages, world-state v2 and v1 migration, ownership/placement, biome switching, rollback/recovery, dashboard, calendar, focus timer, decorative flowers, CozyQuest identity and responsive styling.
**Evidence:** the source tree under `src/world/`, `src/worldState.js`, `src/stateCommit.js`, `app.js`, `index.html`, `styles.css`; corresponding `tests/world-*.test.js`, persistence, shell, calendar, focus, flowers, identity and responsive suites. Git history includes Phase 2.1–2.8 implementation and stabilization commits.
**Acceptance:** documented PRD criteria are implemented and current automated regression tests pass. Manual browser checks remain unperformed in this audit.

### Phase 3 — Self-care and Focus — Partially complete

**Existing pieces:** focus timer in src/focusTimer.js, the Self-care task type, and Phase 3.1/3.2.
**3.1 — Mood Check-In — Complete:** five labels (Very low, Low, Okay, Good, Great); one replaceable selection held in page memory; clears on reload; no free text, mood history, storage, export/import, analytics or rewards. Evidence: src/moodCheckin.js, app.js, index.html, styles.css, tests/mood-checkin.test.js.
**3.2 — Guided Breathing Pause — Complete:** dashboard visual cue with user-controlled start/stop; state stays in memory; no stored logs, task/reward changes, analytics or additional JavaScript timer; reduced-motion disables animation while text remains. Evidence: src/breathingPause.js, app.js, index.html, styles.css, tests/breathing-pause.test.js.
**3.3 — Mood History — Planned, approval gated:** at most one rating per local date, same-date replacement, clear-all control, no free text or rewards. Before persistence, approve retention, deletion, export/backup inclusion and data ownership; then implement validated local storage and transfer behavior as a separately reviewed data domain.
**3.4 — Private Reflection — Planned, privacy gated:** optional free-text reflection stored locally only after explicit approval of data lifecycle, deletion, backup/export, privacy wording and maximum size. No analytics or automatic inference.
**3.5 — Habit Scheduling — Planned, schema gated:** define recurrence rules, generated instances, timezone/DST behavior, missed occurrences, edit/delete semantics, calendar display, rewards and migration. Requires approval because it changes task schema, storage and backups.
**Dependencies:** 3.3/3.4 require data-lifecycle approval; 3.5 requires task-schema and recurrence approval. Keep focus timing single-instance and all self-care tools reward-neutral.
**Acceptance criteria for 3.1:** (1) five documented choices; (2) replace a choice; (3) keyboard-accessible buttons and aria-pressed; (4) polite feedback; (5) memory only and clears on reload; (6) no notes/analytics; (7) no rewards; (8) focused and full tests.
**Acceptance criteria for 3.2:** (1) visible start/stop breathing cue; (2) accessible pressed toggle and polite status; (3) comfortable-pace and stop-anytime copy; (4) no health claims, persistence, export, analytics or rewards; (5) no extra JavaScript timer; (6) reduced-motion disables animation but preserves instructions; (7) focused and full tests.

**Verification limitation:** manual browser checks remain unavailable because the browser policy rejects local file URLs and disallows alternate routes. Automated checks do not prove visual rendering.

### Phase 4 — Advanced Task Management — In progress; 4.1 complete

**4.1 — Task Search — Complete:** accessible in-memory title search combines case-insensitive partial matching with status and local-date filters. Clear restores the current status/date-filtered list; ordering and task schema are unchanged. Evidence: `src/taskSearch.js`, `app.js`, `index.html`, `styles.css`, `tests/task-search.test.js`; focused search/calendar suites pass (15 tests) and the full suite passes (405 passed, 0 failed, 0 skipped) on 2026-12-09. Manual browser verification remains unavailable under the local-file browser policy.
**4.2 — Project Grouping — Planned, schema gated:** define project identity, naming, membership, deletion/archival and transfer. Acceptance: create, rename, filter and archive projects without losing task or reward history. Requires schema migration and approval.
**4.3 — Task Organization — Planned, schema gated:** evaluate sections/tags after project grouping; specify ordering, uniqueness, filtering and backup compatibility. Acceptance: metadata validates/imports without changing reward invariants.
**4.4 — Scheduling and Reminders — Planned, behavior gated:** clarify due-date meaning, local timezone, overdue display, notification consent and permission fallback. No notifications or recurrence until approved. Acceptance: scheduled tasks display consistently and never silently generate duplicates.
**4.5 — Recurrence — Planned, task-schema gated:** coordinate with Phase 3.5; define templates, occurrence identity, completion rewards and DST/missed-instance rules before storage or calendar changes.
**Dependencies:** 4.1 is schema-neutral and may proceed autonomously; later subphases require written decisions and migration/permission review.

### Phase 5 — Game Mechanics and Progression — Partially complete; 5.1 complete

**5.1 — Companion Interactions — Complete:** CozyQuest includes an optional keyboard/pointer greeting with rotating friendly responses. State is in memory, resets on mount/teardown and does not affect tasks, rewards or world data. Reduced-motion removes decorative transitions. Evidence: `src/companion.js`, the CozyQuest template, delegated app handler, `tests/companion.test.js`; focused 6 tests and full suite 411 passed, 0 failed on 2026-12-09. Manual browser verification remains unavailable under policy.
**5.2 — World Editing Improvements — Complete:** the coordinate inputs now have a compact 11×9 preview showing the chosen cell and object anchors from the active composed biome; a live status describes the selection. Preview refresh is page-only. Place and move still go through existing validators, and schema, reset, rollback and import behavior are unchanged. Evidence: `app.js`, `index.html`, `styles.css`, `tests/world-placement-preview.test.js`; focused 6 preview checks, shell and decoration tests pass, and full suite passes 417/417 on 2026-12-09. Manual browser verification remains unavailable under policy.
**5.3 — Economy and Crafting — Planned, invariant gated:** define spending, inventory, acquisition and balance alternatives. Requires approval before changing reward formulas, ledger meaning, inventory or world-state v2.
**5.4 — Rotation and Map Editing — Planned, schema gated:** scope object rotation and terrain edits, serialization, collision bounds and migrations before adding state fields.
**Dependencies:** 5.1 is independent and reward-neutral; 5.2 must use existing APIs; 5.3/5.4 require architecture and invariant approval.

### Phase 6 — Social Features — Not started; architecture gated

**6.1 — Identity and Privacy Design:** specify account identity, visibility, consent, ownership, deletion, blocking/reporting, offline behavior and export. Deliver a reviewed architecture/threat model; do not upload product data.
**6.2 — Private Sync:** only after approval of provider, cost, authentication, encryption, conflict rules and retention.
**6.3 — Friend Invitations and Access:** explicit invitation/revocation model; private by default; read-only permissions by default.
**6.4 — Visits and Collaboration:** only after access control, moderation, abuse response and deletion semantics are approved.
**Acceptance:** every social action has explicit consent/authorization; revoked access takes effect; offline conflict outcomes are documented and tested.

### Phase 7 — Production Readiness — Partially complete; 7.1 complete

**7.1 — Local Security and Resilience Review — Complete:** reviewed untrusted imported/local values, storage, backup/import, two-domain commit rollback and recovery-marker replay. Escaped persisted task/owned/placement IDs in action attributes and added strict recovery marker type/key validation. Evidence and residual risks: `SECURITY_REVIEW.md`; focused security/storage/transfer/recovery suites pass (19 tests); full regression evidence follows. No schema, reward or external-service changes.
**7.2 — Backup and Recovery UX — Complete:** added dashboard guidance on backup contents and import validation, plus a confirmation note that a local safety copy is saved before replacement. Regression coverage verifies the guidance, validation-before-review ordering and backup-enabled import path. Full suite: 423 passed, 0 failed, 0 skipped (2026-12-09). Import-before-write, absent-world preservation, rollback and recovery-marker guarantees are unchanged.
**7.3 — CI Validation:** select a provider and least-privilege workflow. Approval is required before enabling an external service or credentials.
**7.4 — Deployment Architecture:** compare static hosting and backend options, costs, ownership, security headers, offline and rollback behavior; obtain approval before infrastructure.
**7.5 — Release Operations:** define versioning, monitoring, incident response, support and data deletion before production deployment.
**Acceptance:** tests are reproducible; recovery behavior is documented and verified; no external service, credential or cost is introduced without approval.

### Phase 8 — Intelligence and AI — Not started; privacy and service gated

**8.1 — Consent and Data Boundary:** specify opt-in, minimization, retention and local versus remote processing before analysis features.
**8.2 — Local Insights:** deterministic task/workload summaries; no mood inference, external transmission or persisted analytics without approval.
**8.3 — Duration Estimation and Workload Forecasting:** explainable estimates with user override; define inputs, uncertainty and retention before using personal history.
**8.4 — Recommendations and Planning:** suggestions remain optional and never edit tasks/schedules without confirmation.
**8.5 — Natural-Language Task Entry:** compare local constrained parsing with remote model APIs; external API, cost, privacy and failure behavior require approval.
**8.6 — Intelligent Scheduling:** preserve user control; approve automatic rescheduling, notifications or recurrence before implementing.
**8.7 — Adaptive Companion:** optional cosmetic adaptation only after approval of data use and retention.
**Acceptance:** outputs are explainable, optional, uncertainty-aware and consent-controlled; app remains usable offline; no paid API or personal-data transmission without approval.

## Autonomous milestone dependency plan

The user mandate authorizes detailed subphase design and implementation. Schema-neutral, local and reversible milestones may proceed. Privacy, external-service, cost and invariant gates remain approval requirements. Phases 4.1, 5.1, 5.2, 7.1 and 7.2 are complete. Continue with Phase 7.3 CI Validation; keep economy changes behind the invariant approval gate.
## Cross-phase constraints

- Preserve productivity-first use and keep CozyQuest optional.
- Maintain one shared task/reward authority and permanent first-completion rewards.
- Keep the current task schema, reward matrix/formula, and world-state v2 unchanged unless explicitly approved with migration analysis.
- Preserve classic scripts, UMD modules and `file://` support unless a separately reviewed architecture decision changes them.
- Treat task labels “Daily habit” and “Recurring task” as labels; no recurrence engine exists.
- Preserve import validation-before-confirmation/write, absent-world preservation, rollback, and recovery-marker guarantees.
- Do not add backend/cloud infrastructure, paid APIs, accounts, or external services without a documented design and approval.

## Audit risks and open decisions

1. Phase 3–8 now have a sequenced milestone plan; some work remains gated by privacy, schema, infrastructure or cost decisions.
2. Phase 3 could involve sensitive personal data; storage, retention, export, deletion and privacy need explicit requirements.
3. Local `master` points to the initial MVP commit and differs substantially from `main`; it remains unmerged. Do not merge or delete it without a deliberate decision.
4. The working tree has an untracked `AGENTS.md`; preserve and review it before any future commit.
5. Browser regression is manual; it was not run for the baseline audit. Phase 3.1 UI still needs a browser/device pass; automated tests do not replace visual checks.

## Suggested execution order

1. Complete browser/device verification for Phase 3.1 and 3.2 when an allowed surface is available; automated suite validation is complete.
2. Continue with Phase 7.2 Backup and Recovery UX while economy and sensitive data-lifecycle decisions remain gated.
3. Keep Phase 3.3/3.4, recurrence, social, production hosting and AI data use behind their documented approval gates.

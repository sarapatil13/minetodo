# Minetodo Project Roadmap

**Verified:** 2026-12-08
**Phase 3.1 baseline:** c7050ee on main (origin/main)
**Current verified branch:** feature/phase-3.1-mood-checkin at b81356be6ac33ed48735ef0e9da9a82370192678
**Scope:** Phases 0–8 from the project handoff, reconciled against the checked-in implementation, tests, Git history, README, PRD, architecture guide, and current AGENTS.md.

Status terms: **Complete** means supported by implementation and regression evidence; **Partially complete** means meaningful pieces exist but the roadmap scope is unfinished; **Not started** means no implementation for that phase’s future scope; **Needs clarification** means requirements or acceptance criteria are not yet defined. “Blocked” is reserved for an external dependency preventing otherwise-defined work.

## Phase summary

| Phase | Status | Verified basis |
|---|---|---|
| 0 — Foundation | Complete | Static vanilla app, UMD modules, local-first storage, and test baseline exist. |
| 1 — Task Engine | Complete | CRUD, reward matrix, permanent ledger, validation/migration, transfer and persistence tests are implemented. |
| 2 — Living World / CozyQuest | Complete | Phases 2.1–2.8 are implemented and covered by world, shell, lifecycle and responsive tests; latest history includes stabilization and documentation commits. |
| 3 — Self-care and Focus | Partially complete | Focus timer and Self-care task label predate Phase 3. Subphase 3.1 Mood Check-In is implemented as an ephemeral five-choice check-in. Persistent mood history, journaling, breathing/relaxation and additional workflows remain unimplemented and need product/privacy decisions. |
| 4 — Advanced Task Management | Not started; needs clarification | Project is a task type label; no approved advanced project workflow, scheduling model or task organization requirements were found. |
| 5 — Game Mechanics and Progression | Partially complete; expansion needs clarification | XP progression, milestones, biomes, decoration acquisition and placement exist in Phase 2. Future expansion is only directional; no approved Phase 5 feature set or criteria were found. |
| 6 — Social Features | Not started; needs architectural decisions | No accounts, friend visits, synchronization or collaboration are implemented. Identity, privacy, permissions and data ownership are unresolved. |
| 7 — Production Readiness | Partially complete; architecture decisions required | Local validation, recovery, accessibility and hermetic tests exist. Backend/API, database, authentication, cloud sync, CI/CD, deployment and monitoring are absent. |
| 8 — Intelligence and AI | Not started; needs product/privacy decisions | Analytics, estimation, prediction, recommendations, natural-language task creation, intelligent scheduling and an adaptive companion are absent. AI is optional in current principles and no external API is required or approved. |

## Subphase inventory

- Phases 0 and 1: the handoff provides phase-level scope but no numbered subphases; both are complete.
- Phase 2: 2.1 isometric rendering, 2.2 world grid/tiles, 2.3 camera/navigation, 2.4 object inspection, 2.5 XP progression, 2.6 persistence, 2.7 decorations/biomes, and 2.8 dashboard/integration are complete.
- Phase 3: 3.1 Mood Check-In is complete. Further items are candidate work only; no approved numbering or acceptance criteria exist.
- Phases 4–7: no numbered subphases are defined in the handoff; detailed requirements are pending.
- Phase 8: 8.1 analytics/behavioral insights, 8.2 duration estimation, 8.3 workload/deadline prediction, 8.4 recommendations, 8.5 AI task assistant/NL entry, 8.6 intelligent scheduling and planning, and 8.7 adaptive CozyQuest companion are not started. Criteria, data/privacy constraints and dependencies remain to be defined.

## Phase detail

### Phase 0 — Foundation — Complete

**Implemented:** browser-run static shell, vanilla HTML/CSS/JavaScript, UMD modules, local-first operation, and dependency-free Node tests.
**Dependencies:** none.
**Evidence:** README run instructions and architecture script-order/UMD sections; the current full suite passes: 391 passed, 0 failed, 0 skipped (re-run 2026-12-08).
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

**Existing pieces:** focus timer in src/focusTimer.js, the Self-care task type, and Phase 3.1 Mood Check-In.
**3.1 — Mood Check-In — Complete:** five labels (Very low, Low, Okay, Good, Great); one replaceable selection held in page memory; selection clears on reload; no free text, mood history, storage, export/import, analytics or rewards; accessible pressed state and polite feedback. Evidence: src/moodCheckin.js, app.js, index.html, styles.css, tests/mood-checkin.test.js.
**Candidate later work (not approved subphases):** persisted mood history, journaling/reflection, breathing/relaxation and additional self-care workflows. The handoff does not define their requirements or numbered subphases.
**Dependencies:** mood history would need retention, deletion, export/backup and data-ownership requirements. Keep the focus timer single-instance and reward-neutral.
**Open decisions:** whether to retain history and what its lifecycle is; whether habits gain recurrence semantics. No task schema, reward, world-state or backup/recovery changes are included in 3.1.
**Acceptance criteria for 3.1:** (1) show the five documented mood choices; (2) allow replacing a choice; (3) expose selection through keyboard-accessible buttons and aria-pressed; (4) announce brief feedback accessibly; (5) keep the value only in memory and clear it on reload; (6) collect no notes or analytics; (7) do not award or alter rewards; (8) pass focused and complete tests.

**Verification limitation:** the manual browser check is blocked because the browser policy rejects local file URLs and disallows alternate routes. Automated checks do not verify visual rendering.

### Phase 4 — Advanced Task Management — Not started; needs clarification

**Existing pieces:** basic CRUD, filters, optional local date and a Project task label.
**Potential gaps:** richer project grouping, task organization, scheduling and planning have no agreed semantics.
**Dependencies:** written requirements and interaction decisions; preserve current optional-date behavior and avoid implying automatic recurrence.
**Acceptance criteria:** **not yet defined**. Inventory desired workflows and define behavior and migration impact before selecting a subphase.

### Phase 5 — Game Mechanics and Progression — Partially complete; expansion needs clarification

**Existing pieces:** permanent reward loop, derived levels/stages/milestones, typed unlock catalog, decorations, ownership, placements and biomes.
**Potential future direction:** extend interaction/progression only after core-loop validation. README/PRD list crafting, a shop/spending economy, companion interactions, object rotation and a full map editor as unimplemented. These are proposals, not approved scope.
**Dependencies:** validated product need; changes to rewards, task schema or world-state v2 require explicit approval and a reviewed migration/test plan.
**Acceptance criteria:** **not yet defined** for Phase 5 additions.

### Phase 6 — Social Features — Not started

**Unimplemented:** accounts, friend visits, collaboration, shared worlds and sync.
**Dependencies/decisions:** identity, consent, visibility, permissions, blocking/reporting expectations, synchronization, ownership, offline conflict behavior and data deletion.
**Acceptance criteria:** **not yet defined**. Do not start implementation until product and privacy requirements are approved.

### Phase 7 — Production Readiness — Partially complete; architecture decision required

**Existing foundation:** local-first operation, input/persisted-data validation, quarantine, backup/import, rollback/recovery, responsive/accessibility safeguards and a hermetic test suite.
**Unimplemented:** backend/API, database, authentication/authorization, cloud synchronization, CI/CD, deployment and monitoring. No framework or required cloud service exists.
**Dependencies/decisions:** first define target deployment, threat model, data classification, ownership, availability, cost and offline behavior.
**Acceptance criteria:** **not yet defined**. Produce and review an architecture/tradeoff proposal before introducing backend or cloud dependencies.

### Phase 8 — Intelligence and AI — Not started

**Planned directions:** analytics and behavioral insights; duration estimation; workload/deadline prediction; recommendations; optional natural-language task assistant; intelligent scheduling; adaptive CozyQuest companion.
**Dependencies/decisions:** user consent, data minimization, explainability, local versus remote processing, retention, model quality, failure behavior and operating cost. Current principles favor optional AI and no unnecessary external API.
**Acceptance criteria:** **not yet defined** per milestone. Establish measurable, user-facing requirements and privacy constraints before implementation.

## Cross-phase constraints

- Preserve productivity-first use and keep CozyQuest optional.
- Maintain one shared task/reward authority and permanent first-completion rewards.
- Keep the current task schema, reward matrix/formula, and world-state v2 unchanged unless explicitly approved with migration analysis.
- Preserve classic scripts, UMD modules and `file://` support unless a separately reviewed architecture decision changes them.
- Treat task labels “Daily habit” and “Recurring task” as labels; no recurrence engine exists.
- Preserve import validation-before-confirmation/write, absent-world preservation, rollback, and recovery-marker guarantees.
- Do not add backend/cloud infrastructure, paid APIs, accounts, or external services without a documented design and approval.

## Audit risks and open decisions

1. The current requirements docs describe Phase 2.8 behavior, not a detailed Phase 3–8 feature backlog.
2. Phase 3 could involve sensitive personal data; storage, retention, export, deletion and privacy need explicit requirements.
3. Local `master` points to the initial MVP commit and differs substantially from `main`; it remains unmerged. Do not merge or delete it without a deliberate decision.
4. The working tree has an untracked `AGENTS.md`; preserve and review it before any future commit.
5. Browser regression is manual; it was not run for the baseline audit. Phase 3.1 UI still needs a browser/device pass; automated tests do not replace visual checks.

## Suggested execution order

1. Complete browser/device verification for Phase 3.1, then commit the reviewed milestone locally.
2. Decide whether mood history is wanted; if so, approve retention, deletion, export/backup and data-ownership behavior before implementation.
3. Define requirements and criteria for later Phase 3 self-care work and Phases 4–8 before scheduling implementation; resolve architecture/privacy choices before Phase 6 or 7 work.

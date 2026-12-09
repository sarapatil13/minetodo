# Minetodo Local Security and Resilience Review

**Review date:** 2026-12-09  
**Scope:** local task/world storage, backup import/export, recovery markers and dynamic HTML rendering.  
**Repository:** `C:\Users\Dell\Desktop\Resume_projects\cozyquest-mvp`  
**Status:** review fixes implemented and verified.

## Trust boundaries

- Task titles, dates, task IDs, task types and world-state records can originate from local storage or imported JSON. Treat all persisted values as untrusted when rendering.
- Backup files are user-selected and may be malformed or hostile. They are parsed and validated in the browser before the confirmation/write path.
- Browser localStorage is scoped to the local profile/origin. It is not an encrypted vault and is available to scripts running in that origin and to software with access to the browser profile.
- The application has no account, backend, sync service or task-data API. The optional external font request does not transmit task content.

## Findings and changes

### Imported identifiers in HTML attributes — fixed

Task IDs and world owned/placement IDs are validated as non-empty or namespaced strings, not as HTML-safe tokens. They were interpolated directly into `data-id` attributes, so a crafted backup could break an attribute and inject markup. Task titles and display labels were already escaped. The task and decoration action IDs now use `escapeHtml()` before HTML interpolation; the browser decodes those entities back into the original dataset value for event handling.

### Recovery marker value and key validation — fixed

Recovery markers are written by the rollback path as domain booleans, raw string-or-null snapshots, and known storage keys. Recovery previously checked the broad object shape but could stringify a malformed object value into a primary storage key, silently skip a non-boolean domain, or default an unknown world key to the legacy key. Recovery now requires boolean domain flags with at least one active domain, string-or-null raw values, and the exact task key plus one of the known world keys. Invalid markers remain in place and stored task/world keys remain untouched.

## Existing safeguards reviewed

- Task and world state validators run before writes. Reward-ledger entries are recomputed against their priority snapshots; world state rejects unsupported schemas and invalid records.
- Import is capped at 1 MiB and validates task state and any explicitly supplied world block before the UI asks for confirmation. An absent world block leaves the saved world unchanged.
- Commits compose and preflight a world scene, preserve prior raw values before writing, optionally back up only the domains being changed, and attempt rollback after a write failure.
- If rollback fails, a durable recovery marker records the prior values. Startup replays it before loading either data domain; invalid or failed recovery blocks further commits until reload.
- Task titles, task types, biome names, decoration labels and priority labels are escaped in HTML. Other app-generated labels and catalog identifiers come from fixed definitions.
- No dynamic code evaluation, remote API calls, analytics or task-data network transmission is part of the reviewed flow.

## Remaining risks and limits

- Local data and exported backups are plaintext. Anyone with access to the same browser profile, device account, or a script running in the app origin may read or alter them. Encryption, accounts and remote sync would need a separate threat model and product decision.
- Browser extensions and malware running with profile access are outside the app's isolation boundary.
- Quarantine and backup writes can fail under storage denial or quota exhaustion. The app reports errors where those operations are part of a commit, but browser storage cannot provide a cross-key transaction or guarantee recovery from physical profile loss.
- Automated tests check validation and rendering contracts, but do not replace a manual visual/browser pass. The current local-file browser policy has prevented that pass.

## Verification

- Focused security, storage, transfer and state-commit recovery suites: 19 passed, 0 failed.
- Full suite: 422 passed, 0 failed, 0 skipped. `node --check app.js`, `node --check src/stateCommit.js` and `git diff --check` passed.

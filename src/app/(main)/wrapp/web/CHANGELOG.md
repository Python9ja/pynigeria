# CHANGELOG

All notable changes to the Python9ja Code Archive `web/` project.

## [Unreleased]

### Added (Phase 0)
- **Parser** (`lib/parse/patterns.js`, `lib/parse/parseChat.js`) — copied into `web/` from the Python9ja Code Archive Phase 0 handoff.
  - `detectFormat` reports `MDY`, `DMY`, `ambiguous`, `conflict`.
  - `createParser` streaming with reconciliation `stats`.
  - `readLines` streams from `file.stream()` without loading the file.
  - `utcOffsetMinutes` defaults to 60 (Nigeria).
- **Tests** (`tests/parseChat.test.js`) — 26 vitest fixtures, synthetic data only.
- **Fixture files** (`tests/fixtures/`) — `android-mdy.txt`, `ios-dmy.txt` (synthetic only).

### Added (analyzer scaffolding)
- `parseChat.worker.js` — Web Worker wrapping the parser with `init`/`line`/`end` messages.
- `worker-client.js` — streaming client that reads files, detects format, feeds the worker.
- `unzip.js` — ZIP handling (requires `fflate`, currently stubbed with instructions).
- Admin analyzer screens (`app/admin/analyzer/`): Upload, Format Check, Member Mapping, Opt-outs, Run, Review, Export.
- Review screen with blocking checks (reconciliation, `outOfOrderOverDay`, spot-checks, opt-outs).

### Added (recap site)
- Route `/r/[token]` rendering one member's recap with 5 chapters.
- Identity card via `next/og` (Satori) at `/r/[token]/card.png`.
- Components: `ArchiveFrame`, `RecordLabel`, `StatBlock`, `ProgressIndicator`, `ChapterShell`, `TerminalPrompt`, `Barcode`, `ArchiveStamp`, `IdentityCard`, `ConsentNotice`, `CorrectionLink`, `SoundToggle`.
- View tracking events: `opened`, `chapter_viewed`, `completed`, `card_downloaded`, `share_clicked`.

### Added (API + data layer)
- `lib/metrics.js` — M01–M11 definitions with IDs, definitions, reliability.
- `lib/metrics/streaming-reducers.js` — streaming reducers keyed by `senderKey` and month.
- `lib/identity.config.js` — floors and thresholds, admin-tunable.
- `lib/yoy.js` — year-on-year comparison (allow-list: `activeMonths`, `linksShared`, `eventsAttended`).
- `lib/topics.json` — editable keyword list.
- `lib/optout.js`, `lib/recap/events.js`, `lib/recap/getRecapRecord.js`.
- `lib/api/django-adapter.js` — adapter for the Django API.
- API routes: `/api/recap/[token]`, `/api/recap-events/[token]`, `/api/optout`, `/api/django/recap-status`.

## Notes for builders
- **Never commit a real WhatsApp export.** Raw chats stay in the admin's browser.
- **Never store message text** — records exist only inside `onRecord`.
- Each pattern change needs a synthetic fixture line in the tests.
- Block export on the review screen unless all checks pass.

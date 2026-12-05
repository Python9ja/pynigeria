# Python9ja Code Archive — web/

Next.js project for the Python9ja Code Archive (fragment of the python9ja system, kept under `wrapp/`).

## Structure

```
web/
├── app/
│   ├── admin/analyzer/       (App A — Analyzer screens)
│   ├── admin/dashboard/      (admin view tracking dashboard)
│   ├── r/[token]/            (App B — recap site + card route)
│   └── api/                  (recap, recap-events, optout, django mock)
├── components/archive/       (shared recap-site components)
├── lib/
│   ├── parse/                (patterns.js, parseChat.js, worker, client)
│   ├── metrics/              (streaming reducers M01–M11)
│   ├── recap/                (record store, events)
│   ├── api/                  (Django adapter)
│   ├── identity.config.js    (identity floors / thresholds)
│   ├── yoy.js                (year-on-year comparison)
│   └── topics.json           (editable topics)
└── tests/
    ├── parseChat.test.js     (26 vitest fixtures)
    └── fixtures/             (synthetic chats only)
```

## Run

```bash
npm i
npm run dev        # dev server
npm i -D vitest    # first time
npx vitest run     # tests (26 pass)
```

## Rules

- Raw chats never leave the admin's browser. Never commit a real export.
- Never store message text — records live only inside `onRecord`.
- Never guess: when `detectFormat` returns `ambiguous` or `conflict`, the admin must confirm `dateOrder` on screen.
- Export is blocked on the review screen until all checks pass.
- All dates use the exporting phone's time zone; `utcOffsetMinutes` defaults to 60 (Nigeria).

# Python9ja Code Archive — Phase 1 Design System

## Color Tokens (CSS Custom Properties)

Defined in `app/globals.css` under the `@theme` block:

| Variable | Value | Usage |
|---|---|---|
| `--color-navy` | `#101827` | Background, primary text |
| `--color-orange` | `#F47721` | Accent, buttons |
| `--color-paper` | `#F3F0E8` | Card backgrounds, subtle fills |
| `--color-green` | `#9DBB70` | Community / positive stats |
| `--color-slate` | `#293548` | Section dividers, muted backgrounds |
| `--color-lime` | `#D7FF3F` | Highlight / special mentions |
| `--color-ink` | `#0B0B0B` | Body text on paper |

## Typography Tokens

| Variable | Value | Usage |
|---|---|---|
| `--font-heading` | `"Space Grotesk", sans-serif` | Display headings (`.display`) |
| `--font-mono` | `"IBM Plex Mono", monospace` | Micro copy, code-like text (`.micro`) |
| `--font-body` | `"Inter", sans-serif` | Body text (default `html, body` font) |

### Utility Classes (already in `globals.css`)

| Class | CSS | Purpose |
|---|---|---|
| `.display` | `font-family: var(--font-heading); font-weight: 700; letter-spacing: -0.045em; line-height: 0.86; text-transform: uppercase; margin: 0;` | Main section headings |
| `.micro` | `font-family: var(--font-mono); font-weight: 500; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; margin: 0;` | Small metadata labels |
| `.micro-sm` | `font-size: 10px;` | Even smaller |
| `.micro-md` | `font-size: 12px;` | Medium micro |

## Layout / Grid Tokens

- **Container**: `max-w-[430px] w-full` used in `layout.jsx` header.
- **Grid gutters**: `gap-3` (0.75rem) on mobile, `sm:grid-cols-3`, `lg:grid-cols-4` for metric cards in `NumbersChapter`.
- **Padding/Margin**: Consistent `mt-4`, `mt-6`, `mb-6`, `p-3`, `p-4` patterns across chapters.
- **Responsive breakpoints**: `sm:` (640px), `md:` (768px), `lg:` (1024px) via Tailwind.

## Component Styling Conventions

- **Card backgrounds**: `bg-white/60 backdrop-blur-sm` with `border border-ink/10`.
- **Accent color**: `text-orange` or `bg-orange` for primary actions/accents.
- **Text colors**: `text-paper` (light on dark), `text-ink` (dark on light), `text-green` for community stats, `text-navy` for navy-themed chapters.
- **Shadows/Elevations**: `shadow-[0_6px_0_rgba(16,24,39,.14)]` used on identity cards.

## Known / Edge Cases

- **Font loading**: `Space Grotesk` may fail to download from Google Fonts; fallback to system sans-serif occurs (already handled).
- **Missing data**: Components gracefully show `"–"` via `formatNumber` fallback when `record.stats.field` is absent.
- **Mobile layout**: NumbersChapter grid uses `grid-cols-2` → `sm:grid-cols-3` → `lg:grid-cols-4`. Other chapters stack vertically on mobile.

## Recent Changes (Phase 1 in-progress)

- **NumbersChapter.jsx**: Rewritten with 15 metric cards + member‑to‑community comparison panel; responsive grid layout; lens‑icon numbers; micro‑copy labels.
- **globals.css**: Tokens already defined; no new variables added yet.
- **Phase 1 & 2 fixes (pending)**: Consent removal UI, onNext button label, font‑variable consistency across chapters.

## Next Steps (awaiting approval for Phase 2)

1. Document any additional token usage in a central place (this file).
2. Run a visual regression across all chapters on mobile (i.e., `http://localhost:3000/r/demo-token-1`).
3. Confirm that the `micro` typography and color tokens render consistently across iOS and Android Termux WebView.
4. Once design tokens are approved, Phase 2 will add consent‑screen removal, onNext refactor, and any remaining font‑variable clean‑ups.

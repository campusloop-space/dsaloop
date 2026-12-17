# CampusLoop DSALoop — Design System Specification (v4)

## 1. Brand Identity & Aesthetic Foundation

DSALoop is part of the **CampusLoop** ecosystem (`campusloop.space`) and follows **CampusLoop Design System v4** in the focused **Operate** register: clean `#ffffff` paper and `#15131d` ink in light mode, `#0d0a17` / `#120e1f` night surfaces in dark mode, hairline card structure, and **Loop Violet** (`#6b3df5`) as the single action colour.

### Color Tokens (`src/styles/tokens.css` & `src/app/globals.css`)

| Semantic Token | Light (Day) | Dark (Night) | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg` | `#ffffff` | `#0d0a17` | Page ground |
| `--surface` | `#ffffff` | `#120e1f` | Card, workspace pane, and header surfaces |
| `--surface-muted` | `#f5f3fa` | `#211b30` | Toolbar fills, tabs, footer, muted controls |
| `--surface-raised` | `#ffffff` | `#211b30` | Menus and raised panels |
| `--fg` | `#15131d` | `#f5f3fa` | Primary headings and problem titles |
| `--fg-muted` | `#57526a` | `#cbc6d9` | Descriptions, body text, table cells |
| `--fg-subtle` | `#6c6780` | `#a7a1ba` | Metadata labels, hints, placeholders |
| `--border` | `#e2deec` | `#2a2439` | Card outlines, split panes, hairline dividers |
| `--border-strong` | `#cbc6d9` | `#3d384d` | Interactive outlines and focus borders |
| `--brand` | `#6b3df5` | `#7650fa` | Primary CTAs (`Submit`), selected filters, focus |
| `--brand-hover` | `#5a2be0` | `#6b3df5` | Hover state for primary buttons |
| `--brand-subtle` | `#f2edff` | `#24164f` | Active navigation and highlights |
| `--easy` / `--success` | `#0a6e4d` | `#6ee9b5` | Accepted verdicts, passing test cases, Easy difficulty |
| `--medium` / `--warning` | `#a84f05` | `#ffb547` | Medium difficulty and review warnings |
| `--hard` / `--danger` | `#b81d31` | `#ff7a85` | Hard difficulty, failing test cases, compile/runtime errors |

---

## 2. Typography & Spatial Rhythm

- **Display Font**: Self-hosted `Bricolage Grotesque` (`src/app/fonts/bricolage-latin.woff2`), weight `800` and `font-stretch: 88%` for `h1`/`h2`, weight `700` for `h3`/`h4`.
- **Body Font**: Self-hosted `Figtree` (`src/app/fonts/figtree-latin.woff2`) with `Noto Sans Devanagari` fallback (`src/app/fonts/noto-devanagari.woff2`).
- **Mono Font**: Self-hosted `JetBrains Mono` (`src/app/fonts/jetbrains-mono-latin.woff2`) for code editors, complexity annotations, and test case I/O.
- **Tabular Numbers**: Problem numbers, runtimes, counts, and frequencies use `font-variant-numeric: tabular-nums`.

---

## 3. Design Laws & Anti-Slop Rules

1. **One Action Colour Rule**: Primary CTAs (`Submit`, `Run Code`, active selections) use Loop Violet (`--brand`) or neutral surfaces.
2. **Colour Means One Thing Rule**: Mint green is reserved for accepted verdicts and Easy tags; Amber for Medium tags/review status; Red for Hard tags and runtime/test failures.
3. **Border Or Shadow Rule**: Operate cards, IDE panes, and tables use a clean `1px` hairline border (`border-border`) with no competing `shadow-2xs` layering.
4. **No AI Slop**: Zero `Watermark` banners/cards scattered inside pages, zero cartoon mascot/sparkle graphics, zero eyebrow pill badges above headings, zero hero stat metric grids, zero `backdrop-blur` chrome, zero `Beta` pills, and zero `transition-all`.
5. **Accessibility & Touch Targets**: Controls maintain generous hit targets (`h-10` / `h-11` in navigation and forms), inputs keep `16px` minimum on mobile viewports, and `prefers-reduced-motion` preserves instant colour/state cues without decorative motion.

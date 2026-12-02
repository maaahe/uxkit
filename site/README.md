# UXKit 2026 · website

Static site for UXKit: the interactive Methods Poster, a filterable library of the 50 methods, the 37 worksheets as fillable and printable forms, the Claude skills install page and a short history. The 2026 case study lives on maaahe.com (source copy in `../case-study/uxkit-2026.md`).

Type is Helvetica Neue (system font) with Geist Mono for numbers (self-hosted via Fontsource). Icons are inline SVG in `src/components/Icon.astro`. Design tokens are at the top of `src/styles/global.css`.

Built with [Astro](https://astro.build). Everything is generated at build time from the sibling folders, which the site only reads:

```text
UXKit-2026/
├── content/   poster.json, methods/*.md, worksheets/*.md (+ previews)  ← source of truth
├── skills/    Claude skills (zipped into public/skills/ at build time)
└── site/      this project
```

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm run preview    # serve dist/
```

`npm run dev` and `npm run build` first run `scripts/sync-assets.mjs`, which copies the worksheet previews and packages each skill as a zip into `public/`. Point at other folders with `CONTENT_DIR=…` and `SKILLS_DIR=…`.

## How the content maps to the site

| Content | Route |
|---|---|
| `poster.json → tree` | The decision tree on `/poster/` |
| `poster.json → phases` | `/poster/` (all six lanes) and `/phases/<id>/` |
| `methods/NN-slug.md` | `/methods/` (filters) and `/methods/<slug>/` |
| `worksheets/<slug>.md` | `/worksheets/` and `/worksheets/<slug>/` (fillable form) |
| `skills/uxkit-*/SKILL.md` | `/skills/` with per-skill and all-in-one zips |

Worksheet templates become forms automatically (`src/lib/worksheet.ts`): a `## Heading` followed by `…` becomes a text area, `[placeholder]` and `______` become inline inputs, `☐`/`○` become choices, and empty table cells become editable rows. Answers are saved in `localStorage` on the visitor's device, and every worksheet prints cleanly and downloads as Markdown.

## Deploy (not done yet)

The output is plain static files in `dist/`.

**Vercel:** import the repository, set *Root Directory* to `site`, keep "Include files outside the root directory" on (the build reads `../content` and `../skills`). `vercel.json` sets the rest.

**GitHub Pages:** copy `deploy/github-pages.yml` to `.github/workflows/` at the repository root and enable Pages → *GitHub Actions*. For a project site the workflow sets `BASE_PATH=/<repo>`; remove it for a custom domain.

Set `SITE_URL` to the final domain for correct canonical and Open Graph URLs.

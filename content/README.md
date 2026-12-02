# UXKit 2026: content

The UXKit v4 (2019) kit converted to structured Markdown. This is the single source for the Claude skills and the interactive site.

- `poster.md` / `poster.json`: the structure index, taken from the v4 Methods Poster. It has 6 phases, the decision tree, and the method order within each group. `poster.json` also holds a flat index of all methods and worksheets.
- `methods/NN-slug.md`: the 50 method guides, one file each. The YAML frontmatter has `id`, `title`, `phase`, `poster_groups`, `also_in`, `goal`, `hcd_stages`, `simplicity`, `effectiveness`, `time`, `team_size`, `research_type`, `materials`, `steps`, `tips` and `related_worksheets`. The body has the full guide.
- `worksheets/slug.md`: the 37 worksheets as fillable Markdown templates, with a PNG preview of the original layout in `worksheets/previews/`.

The wording is kept from the original guides apart from typo fixes. The originals are in `../../UXKit-original/UXKit_v4/`.

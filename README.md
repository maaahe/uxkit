# UXKit

**50 human-centered product design methods, organized by one decision tree, as Claude skills and an interactive site.**

UXKit starts with a single question: *Is this product already on the market?* From there it guides you through six phases (Foundations, Research, Ideate, Prototype, Design & Launch, and Improve & Measure) to the methods that fit where your product is right now. Each method has a step-by-step guide and fillable worksheets.

- 🌐 **Site:** https://maaahe.github.io/uxkit/
- 🧩 **Claude skills:** a “which method?” router plus six phase skills, in [`skills/`](skills/)

## Install the skills

**Claude Code** (all 7 skills as one plugin):

```text
/plugin marketplace add maaahe/uxkit
/plugin install uxkit@uxkit
```

**Claude apps:** download a skill zip from the [latest release](https://github.com/maaahe/uxkit/releases) or the site, then upload it under **Settings → Capabilities → Skills**.

See [`skills/README.md`](skills/README.md) for details and example prompts.

## What’s in this repo

```text
content/   source of truth: poster.json (the decision tree), 50 method guides, 37 worksheets
skills/    Claude skills generated from content/ (python3 skills/tools/build_skills.py)
site/      Astro site, built from content/ and skills/ and deployed to GitHub Pages
```

## Background

UXKit started as a printed method kit in 2017 and has been in the making for almost 10 years. This is the 2026 edition, by [Martin Ahe](https://www.maaahe.com).

## License

Content is licensed under [CC BY 4.0](skills/LICENSE-CONTENT.md) and code under [MIT](skills/LICENSE). Copyright © 2017–2026 Martin Ahe.

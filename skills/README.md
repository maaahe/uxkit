# UXKit: Claude skills for human-centered product design

**UXKit** is a kit of 50 human-centered product design methods, organized by a single decision tree that starts with one question: *Is this product already on the market?* These skills let Claude recommend the right method for where your product is and then walk you through it step by step, with fillable worksheets.

UXKit has been in the making for almost 10 years. It started as a printed method kit in 2017, and this is the 2026 edition.

## The skills

| Skill | Phase | What it helps with |
|---|---|---|
| [`uxkit-method-router`](uxkit-method-router/SKILL.md) | All | “Which method should I use?” Finds where you are in the decision tree and recommends 1–3 methods. |
| [`uxkit-foundations`](uxkit-foundations/SKILL.md) | 1. Foundations | Human-Centered Design, Jobs-to-be-Done, Hypothesis-Driven Design, Design Space, Stakeholder Map |
| [`uxkit-research`](uxkit-research/SKILL.md) | 2. Research | Light and advanced research tracks: interviews, contextual inquiry, diaries, personas, journey maps and more (17 methods) |
| [`uxkit-ideate`](uxkit-ideate/SKILL.md) | 3. Ideate | How Might We, Crazy 8s, Design Thinking Workshop, Concept Monsters, Brainstorming, Dot Voting |
| [`uxkit-prototype`](uxkit-prototype/SKILL.md) | 4. Prototype | Sketching, Storyboarding, Roleplay, Concept Testing, Physical Prototyping |
| [`uxkit-design-launch`](uxkit-design-launch/SKILL.md) | 5. Design & Launch | UI and responsive design, style guides, usability checks before coding, user stories, value proposition, brand pitch |
| [`uxkit-improve-measure`](uxkit-improve-measure/SKILL.md) | 6. Improve & Measure | Analytics, audits, A/B testing, usability testing, SUS, Time on Task, NPS |

Each skill folder contains a `SKILL.md` and a `references/` folder. `references/methods/` holds the full guide for each method in that phase. `references/worksheets/` holds the worksheets as fillable Markdown, with a preview of the original layout.

## Install

### Claude Code

The easiest way is to install all 7 skills as one plugin:

```text
/plugin marketplace add maaahe/uxkit
/plugin install uxkit@uxkit
```

Or copy the skill folders into your personal skills folder, so they're available in every project:

```bash
git clone https://github.com/maaahe/uxkit.git
mkdir -p ~/.claude/skills
cp -R uxkit/skills/uxkit-* ~/.claude/skills/
```

Or copy them into a single project's `.claude/skills/` folder to share them with your team through that repository. Claude picks up a skill automatically when your request matches its description.

### Claude apps (claude.ai, desktop)

1. Run `tools/package.sh` to create one zip per skill in `dist/`, or zip a skill folder yourself.
2. In Claude, go to **Settings → Capabilities → Skills** and upload the zip.
3. Upload `uxkit-method-router` plus the phase skills you want.

## Try it

- “We’re building a new app for freelance photographers. Where do we start?”
- “Plan a contextual inquiry for warehouse pickers, and give me the observation sheet.”
- “Run a Crazy 8s session with me on how we could make onboarding less painful.”
- “Our product is live but conversion is low. Which methods should we use, and how do we measure the impact?”

## Repository layout

```text
uxkit-method-router/        router skill and the method index
uxkit-<phase>/SKILL.md      one skill per poster phase
uxkit-<phase>/references/   method guides and worksheets bundled with that skill
tools/build_skills.py       regenerates the skills from ../content (the source of truth)
tools/package.sh            zips each skill into dist/ for upload
```

The source content lives in `../content/` (the poster structure in `poster.json`, plus the methods and worksheets). After editing the content, run `python3 tools/build_skills.py` to update the bundled references.

## Credits

Created by Martin Ahe. Content adapted from UXKit v4 (2019), originally published by Single Fin Labs. Jakob Nielsen’s heuristics and the System Usability Scale are credited in their worksheets.

## License

- **Content** (method guides, worksheets, skill instructions and references): [CC BY 4.0](LICENSE-CONTENT.md). You can share and adapt it, including commercially, as long as you credit “UXKit by Martin Ahe”.
- **Code** (`tools/`): [MIT](LICENSE).

Copyright © 2017–2026 Martin Ahe.

---
name: uxkit-method-router
description: "Recommend which UX or product design method to use right now, based on where a product is in its lifecycle, using the UXKit decision tree (50 human-centered design methods across 6 phases: Foundations, Research, Ideate, Prototype, Design & Launch, Improve & Measure). Use when someone asks which design or research method to use, where to start, what the next step in their design process is, how to plan a design sprint or project, or describes their product's stage and wants a method plan."
---

# UXKit · Which method should I use?

UXKit organizes 50 human-centered product design methods with one decision tree. It starts with a single question: **Is this product already on the market?** Use this skill to find out where the user is, then recommend the phase and the 1–3 methods that fit best. Hand over to the matching phase skill for the step-by-step guidance.

## How to route

1. **Locate the user in the tree** by asking the tree’s questions in order. Skip any question their message already answers, and ask at most two or three before recommending.
2. **Name the phase and the group** they land in, quoting the poster’s guidance for that spot.
3. **Recommend 1–3 methods** from that group. Weigh their time, team size and budget against the simplicity and effectiveness ratings in `references/method-index.md`. Say why each fits.
4. **Point to the phase skill** for the full guide and worksheets, e.g. `uxkit-research`. If it isn’t installed, summarize the method from the index and offer the next step.
5. **Show the path ahead:** what the next question in the tree will be once this step is done.

## The decision tree

```text
Is this product already on the market?
├─ No → Have you already spent time with would-be users?
│   ├─ No → 1. FOUNDATIONS (uxkit-foundations)
│   │      └─ Is it a complex technical problem, or does context play a major role?
│   │          ├─ No  → 2. RESEARCH · Light research (uxkit-research)
│   │          └─ Yes → 2. RESEARCH · Advanced research (uxkit-research)
│   └─ Yes → Have you considered a wide range of possible solutions?
│       ├─ No  → 3. IDEATE (uxkit-ideate)
│       └─ Yes → Have you prototyped any ideas to get user feedback?
│           ├─ No  → 4. PROTOTYPE (uxkit-prototype)
│           └─ Yes → 5. DESIGN & LAUNCH · Design the MVP (uxkit-design-launch)
│               └─ Have you usability-tested the first designs?
│                   ├─ No  → Usability check before coding
│                   └─ Yes → Hand off to development → Go to market → Launch
└─ Yes → 6. IMPROVE & MEASURE · Improve the live product → Measure impact (uxkit-improve-measure)
```

## Phases and groups

### 1. Foundations → `uxkit-foundations`

**You’re here when:** Is this product already on the market? → No. Have you already spent time with would-be users to make sure you really understand them and the problem you are solving? → No.

- **Theoretical foundation**: 01 Human-Centered Design, 02 Jobs-to-be-Done, 03 Hypothesis-Driven Design, 04 Design Space, 05 Stakeholder Map

### 2. Research → `uxkit-research`

**You’re here when:** Now, is this a complex technical problem, or a problem where the context plays a major role?

- **Light research**: 15 Personas, 17 Emotional Journey Map, 16 Empathy Maps, 06 Individual Interview, 18 Mindmap
- **Advanced research**: 15 Personas, 06 Individual Interview, 17 Emotional Journey Map, 07 Contextual Inquiry, 09 Desk Research, 08 Mobile Diaries, 13 Moodboards, 10 Expert Interview, 11 Netnography, 12 Mystery Shopping, 16 Empathy Maps, 23 Product Love Letters, 18 Mindmap, 34 Future Trends Workshop, 19 AEIOU Framework, 20 POEMS Framework
- _Also: 14 Card Sorting (not on the original poster)_

### 3. Ideate → `uxkit-ideate`

**You’re here when:** Have you already spent time with would-be users? → Yes. Have you considered a wide range of possible solutions and ideas? Even the really crazy ones? → No.

- **Ideation**: 26 How Might We Questions, 27 Crazy 8s, 22 Design Thinking Workshop, 30 Concept Monsters, 28 Brainstorming and Affinity Mapping, 29 Dot Voting

### 4. Prototype → `uxkit-prototype`

**You’re here when:** Have you considered a wide range of ideas? → Yes. Have you prototyped any of your ideas to get user feedback on them? → No.

- **Quick prototyping**: 31 Sketching, 32 Storyboarding, 33 Roleplay, 37 Concept Testing, 38 Prototyping Physical Spaces and Objects

### 5. Design & Launch → `uxkit-design-launch`

**You’re here when:** Have you prototyped your ideas to get user feedback? → Yes.

- **Design the MVP**: 48 UI Design, 49 Responsive Design, 47 Style Guides
- **Usability check before coding**: 36 Expert Usability Review, 35 Usability Testing
- **Hand off to development**: 46 User Stories
- **Go to market**: 39 Value Proposition, 40 Brand Pitch

### 6. Improve & Measure → `uxkit-improve-measure`

**You’re here when:** Is this product already on the market? → Yes.

- **Improve the live product**: 45 A/B Testing, 23 Product Love Letters, 25 Web Analytics, 21 Content Audit, 41 Sitemap, 24 Task Analysis, 35 Usability Testing, 36 Expert Usability Review, 42 Eyetracking
- **Measure impact**: 50 System Usability Scale, 44 Time on Task, 43 Net Promoter Score

## Rules of thumb

- When in doubt, go one step back. If the team can’t tell real stories about users’ struggles, they need research before ideation.
- Prefer simple, cheap methods early and invest in effortful ones once the questions get sharper.
- Test usability before coding. The poster’s point: it’s about 100x cheaper to change things before they’re coded.
- After launch, measure (SUS, Time on Task, NPS) so the impact of design work is visible.

---
_UXKit 2026 by Martin Ahe. Content adapted from UXKit v4 (2019)._

#!/usr/bin/env python3
"""Generate the UXKit Claude skills from ../content (poster.json + method and worksheet Markdown).

Run from anywhere:  python3 tools/build_skills.py
It rewrites each skill folder's SKILL.md and references/ from the content source.
"""
import json, os, shutil, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # skills/
CONTENT = os.path.join(os.path.dirname(ROOT), "content")
P = json.load(open(os.path.join(CONTENT, "poster.json")))
M = {m["id"]: m for m in P["methods"]}
W = {w["slug"]: w for w in P["worksheets"]}
PH = {p["id"]: p for p in P["phases"]}
ORDER = [p["id"] for p in P["phases"]]

def dots(n): return "●" * n + "○" * (5 - n) if n is not None else "n/a"

SKILL = {
 "foundations": dict(name="uxkit-foundations",
  desc="Set up the theoretical foundation for a new product or design project with UXKit's Foundations methods: Human-Centered Design, Jobs-to-be-Done, Hypothesis-Driven Design, Design Space and Stakeholder Map. Use when a team is starting something new and has not yet spent time with users, needs to frame the problem, list risky assumptions, map stakeholders, or set up a project room. Includes step-by-step guides and fillable worksheets (JTBD canvas, hypothesis canvas, stakeholder map, UX kanban).",
  picks=["The team or stakeholders are new to design thinking → **01 Human-Centered Design** (pair it with a 22 Design Thinking Workshop from the Ideate skill).",
         "It’s unclear what customers truly want, or you’re defining a new product → **02 Jobs-to-be-Done**.",
         "The plan rests on big assumptions nobody has tested → **03 Hypothesis-Driven Design**.",
         "You’re setting up a project room or a shared workspace → **04 Design Space**.",
         "Many stakeholders, politics or approvals are involved → **05 Stakeholder Map**."],
  next="Once the foundation is in place, move to research. The poster’s next question is *“Is this a complex technical problem, or does context play a major role?”* (use the `uxkit-research` skill)."),
 "research": dict(name="uxkit-research",
  desc="Plan and run user research with UXKit's Research methods, using a light or an advanced track: Personas, Empathy Maps, Emotional Journey Map, Individual Interview, Mindmap, Contextual Inquiry, Mobile Diaries, Desk Research, Expert Interview, Netnography, Mystery Shopping, Moodboards, Card Sorting, Product Love Letters, Future Trends Workshop, and the AEIOU and POEMS frameworks. Use when someone needs to understand users or a problem before designing, asks how to do user research or interviews, or needs a persona, journey map, interview script, diary study or field-research plan. Includes guides and fillable worksheets.",
  picks=["Little time, or the problem is fairly well understood (**Light research**) → start with **06 Individual Interview**, then synthesize into **15 Personas**, **16 Empathy Maps** and a **17 Emotional Journey Map**. Use **18 Mindmap** to organize what you know.",
         "Context matters a lot, e.g. people work with equipment or with other people → **07 Contextual Inquiry**, structured with **19 AEIOU** or **20 POEMS**.",
         "You need to see behavior over days or weeks → **08 Mobile Diaries**.",
         "You need to get up to speed fast → **09 Desk Research** and **10 Expert Interview**.",
         "The topic is sensitive, or users are spread across geographies → **11 Netnography**.",
         "You want first-hand experience of your own or a competitor’s journey → **12 Mystery Shopping**.",
         "You want to explore aspirations, taste or emotions → **13 Moodboards** or **23 Product Love Letters**.",
         "You want to understand users’ mental models for structuring content → **14 Card Sorting**.",
         "You need a strategic, long-range view → **34 Future Trends Workshop**."],
  next="When the team can tell real stories about users’ struggles, move to ideation (use the `uxkit-ideate` skill). If they can’t, do more research first."),
 "ideate": dict(name="uxkit-ideate",
  desc="Generate and choose solution ideas with UXKit's Ideate methods: How Might We questions, Crazy 8s, Design Thinking Workshop, Concept Monsters, Brainstorming and Affinity Mapping, and Dot Voting. Use after user research, when a team needs to turn insights into opportunity questions, run an ideation workshop or brainstorm, come up with a wide range of ideas (including crazy ones), cluster them, or decide which ideas to take forward. Includes facilitation guides and canvases.",
  picks=["Turn research insights into opportunity questions → **26 How Might We Questions** (always a good first step).",
         "Get many diverse ideas fast, sketched individually → **27 Crazy 8s**.",
         "Kick off with a larger group of stakeholders → **22 Design Thinking Workshop**.",
         "The ideas feel obvious and the team is stuck → **30 Concept Monsters**.",
         "Generate ideas and cluster them into themes → **28 Brainstorming and Affinity Mapping**.",
         "Decide quickly and fairly which ideas move forward → **29 Dot Voting**."],
  next="Take the most promising ideas into quick prototypes and get user feedback (use the `uxkit-prototype` skill)."),
 "prototype": dict(name="uxkit-prototype",
  desc="Quickly prototype and test ideas with UXKit's Prototype methods: Sketching, Storyboarding, Roleplay, Concept Testing and Physical Prototyping. Use when a team has ideas but has not yet shown them to users, needs low-fidelity prototypes, wants to visualize an end-to-end experience, act out a service interaction, prototype a physical product or space, or get rapid concept feedback. Includes guides, a storyboarding canvas and a concept testing plan.",
  picks=["Visualize screens or concepts in minutes → **31 Sketching**.",
         "Show the whole experience over time, beyond single screens → **32 Storyboarding**.",
         "Explore a service or human interaction → **33 Roleplay**.",
         "Show early concepts to users for rapid feedback → **37 Concept Testing**.",
         "It’s a physical product or a space → **38 Prototyping Physical Spaces and Objects**."],
  next="When users have reacted to your prototypes and you know what to build, move on to designing the MVP (use the `uxkit-design-launch` skill)."),
 "design-launch": dict(name="uxkit-design-launch",
  desc="Design, validate, hand off and launch an MVP with UXKit's Design & Launch methods: UI Design, Responsive Design, Style Guides, Expert Usability Review and Usability Testing before coding, User Stories for developer handoff, and Value Proposition and Brand Pitch for go-to-market. Use when a team has tested prototypes and is ready for real designs, needs to check usability before development, write user stories, build a style guide or design system, or craft positioning and a brand story for launch. Includes guides, test plans, scorecards and worksheets.",
  picks=["Turn tested concepts into final visual designs → **48 UI Design**, then **49 Responsive Design** for each breakpoint.",
         "Several teams or an agency work on the product → **47 Style Guides**.",
         "Check usability before anything is coded (about 100x cheaper than fixing it later) → **36 Expert Usability Review** (fast and cheap) and **35 Usability Testing** (with real users).",
         "Hand designs over to developers → **46 User Stories**.",
         "Prepare for launch → **39 Value Proposition**, then **40 Brand Pitch**."],
  next="Launch. *“What are you waiting for? 3.. 2.. 1..”* Once the product is live, use the `uxkit-improve-measure` skill."),
 "improve-measure": dict(name="uxkit-improve-measure",
  desc="Improve and measure a live product with UXKit's Improve & Measure methods: A/B Testing, Product Love Letters, Web Analytics, Content Audit, Sitemap, Task Analysis, Usability Testing, Expert Usability Review, Eyetracking, and the usability metrics System Usability Scale (SUS), Time on Task and Net Promoter Score (NPS). Use when a product is already on the market and someone wants to find usability problems, plan a redesign, restructure content, compare design variants, or measure the impact of design work with KPIs. Includes guides, calculators and templates.",
  picks=["Find out where the product underperforms → **25 Web Analytics**, then **35 Usability Testing** or **36 Expert Usability Review** to learn why.",
         "Planning a redesign or a new information architecture → **21 Content Audit**, **24 Task Analysis** and **41 Sitemap**.",
         "Learn how users feel about the product → **23 Product Love Letters**.",
         "Compare design variants on live traffic → **45 A/B Testing**.",
         "Understand visual attention (advanced, needs budget) → **42 Eyetracking**.",
         "Measure impact: a usability benchmark → **50 System Usability Scale**; efficiency → **44 Time on Task**; customer sentiment → **43 Net Promoter Score**. Track them over time with the KPI Tracker."],
  next="Feed what you learn back into the loop: new problems take you back to research or ideation (use the `uxkit-research` or `uxkit-ideate` skill)."),
}

def methods_in_phase(pid):
    ids = []
    for g in PH[pid]["groups"]:
        for m in g["methods"]:
            if m not in ids: ids.append(m)
    for u in P.get("unplaced", []):
        if u["suggested_phase"] == pid and u["method"] not in ids: ids.append(u["method"])
    return ids

def clean_links(text, has_methods=True):
    # References live side by side in references/methods and references/worksheets, so ../ links keep working.
    return text

def write_refs(skill_dir, mids):
    ref = os.path.join(skill_dir, "references")
    if os.path.exists(ref): shutil.rmtree(ref)
    os.makedirs(os.path.join(ref, "methods")); os.makedirs(os.path.join(ref, "worksheets", "previews"))
    ws = []
    for mid in mids:
        m = M[mid]; shutil.copy(os.path.join(CONTENT, m["file"]), os.path.join(ref, "methods"))
        for w in m["worksheets"]:
            if w not in ws: ws.append(w)
    for w in ws:
        shutil.copy(os.path.join(CONTENT, W[w]["file"]), os.path.join(ref, "worksheets"))
        shutil.copy(os.path.join(CONTENT, W[w]["preview"]), os.path.join(ref, "worksheets", "previews"))
    # links from worksheets to methods not bundled in this skill → plain text
    present = set(os.listdir(os.path.join(ref, "methods")))
    for d in ("methods", "worksheets"):
        for f in os.listdir(os.path.join(ref, d)):
            fp = os.path.join(ref, d, f)
            if not f.endswith(".md"): continue
            t = open(fp).read()
            def fix(mo):
                label, target = mo.group(1), mo.group(2)
                name = os.path.basename(target)
                if target.startswith("../methods/") and name not in present: return label
                if target.startswith("../worksheets/") and name not in os.listdir(os.path.join(ref, "worksheets")): return label
                return mo.group(0)
            t = re.sub(r"\[([^\]]+)\]\((\.\./(?:methods|worksheets)/[^)]+)\)", fix, t)
            open(fp, "w").write(t)
    return ws

HOW = """## How to use this skill

1. **Check where the user is.** {entry} If they are somewhere else in the process, say so and point them to the right UXKit skill (or `uxkit-method-router`).
2. **Recommend 1–3 methods** from the decision guide below. For each, say why it fits, based on their goal, time, team and budget. Use the simplicity and effectiveness ratings to weigh the trade-offs.
3. **Read the method’s reference file before guiding.** Each file in `references/methods/` holds the full guide: when to use it, the questions it answers, the steps, tips and materials. Follow it rather than working from memory.
4. **Tailor the steps** to the user’s product, team and constraints. Keep the method’s intent, but make every step concrete (who, what, how long, which tool).
5. **Offer the worksheet.** Each method lists its worksheets. Produce the worksheet from `references/worksheets/` as a fillable Markdown template, or fill it in together with the user. The PNG preview shows the original layout.
6. **Close with outputs and next steps:** what the user should have at the end, and where they go next in the process.
"""

def phase_skill(pid):
    s = SKILL[pid]; ph = PH[pid]; d = os.path.join(ROOT, s["name"]); os.makedirs(d, exist_ok=True)
    mids = methods_in_phase(pid); ws = write_refs(d, mids)
    L = ["---", f"name: {s['name']}", f"description: {json.dumps(s['desc'], ensure_ascii=False)}", "---", "",
         f"# UXKit · {ph['n']}. {ph['name']}", "",
         f"Part of **UXKit**, a kit of 50 human-centered product design methods organized by the *Human-Centered Product Design Methods* poster. This skill covers phase {ph['n']} of 6.", ""]
    if ph.get("poster_text"): L += [f"> {ph['poster_text']}", ""]
    L += [HOW.format(entry=f"This phase fits when: {ph['question']}"), "## Decision guide (from the poster)", ""]
    for g in ph["groups"]:
        L += [f"### {g['name']}" + (f" (answer: {g['answer']})" if g.get("answer") else ""), ""]
        if g.get("question"): L += [f"**Question:** {g['question']}", ""]
        if g.get("poster_text"): L += [f"> {g['poster_text']}", ""]
        L += [", ".join(f"{m} {M[m]['title']}" for m in g["methods"]), ""]
    for u in P.get("unplaced", []):
        if u["suggested_phase"] == pid: L += [f"_Also here: {u['method']} {M[u['method']]['title']}. {u['note']}_", ""]
    L += ["## Quick picks", ""] + [f"- {x}" for x in s["picks"]] + [""]
    L += ["## Method catalog", "", "| # | Method | What it is | Simplicity | Effectiveness | Time | Participants | Reference |", "|---|---|---|---|---|---|---|---|"]
    for mid in mids:
        m = M[mid]; fn = os.path.basename(m["file"])
        summ = m["summary"].replace("|", "/")
        L.append(f"| {mid} | {m['title']} | {summ} | {dots(m['simplicity'])} | {dots(m['effectiveness'])} | {m['time']} | {m['participants']} | [{fn}](references/methods/{fn}) |")
    L += ["", "## Worksheets", ""]
    for w in ws:
        L.append(f"- [{W[w]['title']}](references/worksheets/{w}.md): {W[w]['description']} (used with {', '.join(W[w]['methods'])})")
    L += ["", "## What comes next", "", s["next"], "",
          "---", "_UXKit 2026 by Martin Ahe. Content adapted from UXKit v4 (2019)._", ""]
    open(os.path.join(d, "SKILL.md"), "w").write("\n".join(L))
    return s["name"], len(mids), len(ws)

def router():
    d = os.path.join(ROOT, "uxkit-method-router"); os.makedirs(os.path.join(d, "references"), exist_ok=True)
    L = ["---", "name: uxkit-method-router",
         "description: " + json.dumps("Recommend which UX or product design method to use right now, based on where a product is in its lifecycle, using the UXKit decision tree (50 human-centered design methods across 6 phases: Foundations, Research, Ideate, Prototype, Design & Launch, Improve & Measure). Use when someone asks which design or research method to use, where to start, what the next step in their design process is, how to plan a design sprint or project, or describes their product's stage and wants a method plan.", ensure_ascii=False),
         "---", "", "# UXKit · Which method should I use?", "",
         "UXKit organizes 50 human-centered product design methods with one decision tree. It starts with a single question: **Is this product already on the market?** Use this skill to find out where the user is, then recommend the phase and the 1–3 methods that fit best. Hand over to the matching phase skill for the step-by-step guidance.", "",
         "## How to route", "",
         "1. **Locate the user in the tree** by asking the tree’s questions in order. Skip any question their message already answers, and ask at most two or three before recommending.",
         "2. **Name the phase and the group** they land in, quoting the poster’s guidance for that spot.",
         "3. **Recommend 1–3 methods** from that group. Weigh their time, team size and budget against the simplicity and effectiveness ratings in `references/method-index.md`. Say why each fits.",
         "4. **Point to the phase skill** for the full guide and worksheets, e.g. `uxkit-research`. If it isn’t installed, summarize the method from the index and offer the next step.",
         "5. **Show the path ahead:** what the next question in the tree will be once this step is done.", "",
         "## The decision tree", "", "```text",
         "Is this product already on the market?",
         "├─ No → Have you already spent time with would-be users?",
         "│   ├─ No → 1. FOUNDATIONS (uxkit-foundations)",
         "│   │      └─ Is it a complex technical problem, or does context play a major role?",
         "│   │          ├─ No  → 2. RESEARCH · Light research (uxkit-research)",
         "│   │          └─ Yes → 2. RESEARCH · Advanced research (uxkit-research)",
         "│   └─ Yes → Have you considered a wide range of possible solutions?",
         "│       ├─ No  → 3. IDEATE (uxkit-ideate)",
         "│       └─ Yes → Have you prototyped any ideas to get user feedback?",
         "│           ├─ No  → 4. PROTOTYPE (uxkit-prototype)",
         "│           └─ Yes → 5. DESIGN & LAUNCH · Design the MVP (uxkit-design-launch)",
         "│               └─ Have you usability-tested the first designs?",
         "│                   ├─ No  → Usability check before coding",
         "│                   └─ Yes → Hand off to development → Go to market → Launch",
         "└─ Yes → 6. IMPROVE & MEASURE · Improve the live product → Measure impact (uxkit-improve-measure)",
         "```", "", "## Phases and groups", ""]
    for pid in ORDER:
        ph = PH[pid]; L += [f"### {ph['n']}. {ph['name']} → `{SKILL[pid]['name']}`", "", f"**You’re here when:** {ph['question']}", ""]
        for g in ph["groups"]:
            L.append(f"- **{g['name']}**: " + ", ".join(f"{m} {M[m]['title']}" for m in g["methods"]))
        for u in P.get("unplaced", []):
            if u["suggested_phase"] == pid: L.append(f"- _Also: {u['method']} {M[u['method']]['title']} (not on the original poster)_")
        L.append("")
    L += ["## Rules of thumb", "",
          "- When in doubt, go one step back. If the team can’t tell real stories about users’ struggles, they need research before ideation.",
          "- Prefer simple, cheap methods early and invest in effortful ones once the questions get sharper.",
          "- Test usability before coding. The poster’s point: it’s about 100x cheaper to change things before they’re coded.",
          "- After launch, measure (SUS, Time on Task, NPS) so the impact of design work is visible.", "",
          "---", "_UXKit 2026 by Martin Ahe. Content adapted from UXKit v4 (2019)._", ""]
    open(os.path.join(d, "SKILL.md"), "w").write("\n".join(L))
    I = ["# UXKit method index", "", "All 50 methods with their phase, ratings and a one-line summary. Simplicity and effectiveness are rated out of 5.", "",
         "| # | Method | Phase | Also in | Summary | Simplicity | Effectiveness | Time | Participants |", "|---|---|---|---|---|---|---|---|---|"]
    for mid in sorted(M):
        m = M[mid]
        I.append(f"| {mid} | {m['title']} | {PH[m['phase']]['name']} | {', '.join(PH[a]['name'] for a in m['also_in'])} | {m['summary'].replace('|','/')} | {dots(m['simplicity'])} | {dots(m['effectiveness'])} | {m['time']} | {m['participants']} |")
    open(os.path.join(d, "references", "method-index.md"), "w").write("\n".join(I) + "\n")
    return "uxkit-method-router", len(M), 0

if __name__ == "__main__":
    out = [router()] + [phase_skill(p) for p in ORDER]
    for n, mc, wc in out: print(f"{n:24} methods={mc:2} worksheets={wc}")

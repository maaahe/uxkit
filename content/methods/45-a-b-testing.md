---
id: "45"
slug: a-b-testing
title: "A/B Testing"
phase: improve-measure
poster_groups: ["improve-measure/improve"]
also_in: []
on_poster: true
goal: "A technique for randomly splitting the traffic to your service and showing each stream a slightly different version to determine which one performs better."
hcd_stages: ["Test"]
simplicity: 2
effectiveness: 3
time: "n/a"
team_size: "10,000+ visitors"
research_type: "Quantitative"
materials: ["A/B Testing Tool (e.g. Optimizely)"]
steps: ["Plan your redesign", "Create variations", "Run the test", "Analyse results", "Plan next steps"]
steps_source: original
tips: ["Go for one of the existing A/B Testing Tools to simplify setup", "Changes can be as small or as big as you want, but bigger changes make it difficult to isolate what specifically caused the difference in performance"]
related_worksheets: ["hypothesis-testing-canvas"]
source: "UXKit v4 (2019) · Method Guides/45 A_B Testing.pdf"
---

# 45. A/B Testing

> A technique for randomly splitting the traffic to your service and showing each stream a slightly different version to determine which one performs better.

| | |
|---|---|
| **Phase** | Improve & Measure |
| **HCD stage** | Test |
| **Simplicity** | ●●○○○ (2/5) |
| **Effectiveness** | ●●●○○ (3/5) |
| **Time** | n/a |
| **Team size / participants** | 10,000+ visitors |
| **Research type** | Quantitative |

## Where it sits on the poster

- **Improve & Measure → Improve the live product**: Great, you’ve launched! You’re now probably wondering how to improve your product and to make it more usable. Try these methods:

## When to use

- When needing to compare two versions of the same variable
- Purchase funnels are usually good candidates for A/B testing
- With traffic of 10k+ visitors over the course of the test
- When you need to prove effectiveness of redesign or improvement

## Helps to answer

- Which version of our site works better?
- What is the quantitative impact of changes we want to implement?
- Which copy (text) works leads to a better conversion rate?

## Steps

### 1. Plan your redesign

Look at your web traffic to identify key pages. They could be either high-traffic or high-drop-off areas. Funnels are usually good candidates. Then define what constitutes a “success” on that page (e.g. click “buy”).

### 2. Create variations

Use one of the many A/B Tools to create variations of the page you’re looking to test. Simple changes like copy can be made without coding, but for larger redesigns you’d have to work with your developer.

### 3. Run the test

Ensure that you get at least 10k visitors to the testing page during your study. Use one of the off-the-shelf tools to randomly reassign traffic.

### 4. Analyse results

Your A/B Testing software will show you the difference between the two versions and whether it was statistically significant. If you’re doing the A/B test manually, use the statistical method of “Two Sample Hypothesis Testing”

### 5. Plan next steps

If your A/B test resulted in a win — Great! You can now implement it and run another test. Keep in mind that A/B testing measures incremental improvements and is generally used for optimization of working funnels.

## Tips

- Go for one of the existing A/B Testing Tools to simplify setup
- Changes can be as small or as big as you want, but bigger changes make it difficult to isolate what specifically caused the difference in performance

## Resources & materials

- A/B Testing Tool (e.g. Optimizely)

## Worksheets

- [Hypothesis Testing Canvas](../worksheets/hypothesis-testing-canvas.md)

---
_Source: UXKit v4 (2019), `Method Guides/45 A_B Testing.pdf`. Converted to Markdown for UXKit 2026; wording kept from the original apart from typo fixes._

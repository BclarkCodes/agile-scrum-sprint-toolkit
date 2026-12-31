# Agile Scrum Sprint Toolkit

**[▶ Live workbench: https://bclarkcodes.github.io/agile-scrum-sprint-toolkit/](https://bclarkcodes.github.io/agile-scrum-sprint-toolkit/)**

An open-source Agile Scrum sprint workbench, **192-hour Excel burndown model**, **Definition-of-Done gatekeeper**, and **Scrum vs. Waterfall transformation kit** built for small cross-functional delivery and operations teams.

Static web app (HTML, CSS, vanilla ES modules) plus ready-to-use `.xlsx`, `.csv`, and Markdown templates. No framework build step, no external API keys, and 100% synthetic/anonymized case-study data.

---

## Why this toolkit exists

Small teams adopting Scrum usually hit three practical friction points in their first few sprints:

1. **"Almost done" cards sneaking into Done.** Without explicit *Definition of Done* checkboxes enforced per story, teams count unfinished tasks as completed velocity and pay for the rework next sprint.
2. **Sprint 1 scope over-commitment.** Teams routinely pull 3–4× more hours into their first sprint than their real capacity supports. Plotting *Ideal Remaining Hours* against *Actual Remaining Hours* exposes scope drift by Day 3 while stakeholders can still reprioritize calmly.
3. **Explaining Scrum to Waterfall-oriented leadership.** Non-technical stakeholders care about risk visibility and measurable outcomes (such as catching a `$1,500` vendor transport savings during Sprint 2 backlog refinement), not Agile jargon.

---

## What's included

| Component | Description |
|---|---|
| **1. Sprint Board & DoD Gatekeeper** | 3-column Agile board (`Product Backlog` → `In Process` → `Done`) pre-loaded with 12 user stories. Cards are blocked from entering `Done` until 100% of their *Definition of Done* criteria are checked. |
| **2. 192-Hour Sprint Burndown Calculator** | Interactive 24-task × 6-day sprint grid + live SVG chart comparing `Ideal(d) = Start - (Start / 6) × d` against `Actual(d) = Actual(d-1) - SUM(Day_d)`, plus 1-click live Excel formula `.csv` export. |
| **3. Cost Trade-Offs & Retrospective** | Itemized sprint refinement table illustrating a `$1,500` charter-vs.-pooled-fleet savings analysis alongside structured *Went Well / Velocity Findings / Next-Sprint Actions* retrospective logs. |
| **4. Scrum vs. Waterfall Playbook** | Executive decision matrix and 4-step pilot adoption guide (`docs/SCRUM_TRANSFORMATION_PLAYBOOK.md`) grounded in *The Scrum Guide* (Schwaber & Sutherland), *Essential Scrum* (Rubin), and the *17th State of Agile Report*. |
| **Downloadable Templates (`templates/`)** | Clean `sprint_burndown_template.xlsx` (live Excel `=SUM(...)` and burndown formulas), `backlog_definition_of_done.csv`, and `retrospective_template.md`. |

---

## Architecture

```text
index.html                              4-tab interactive Sprint Workbench
css/styles.css                          Responsive dark UI
js/
  scrum-engine.js                       Pure math & gating: burndown, DoD enforcement, budget variance, Excel CSV export
  sample-data.js                        Anonymized 5-night group operations sprint case study
  app.js                                State persistence (localStorage), SVG burndown chart, event handlers
templates/
  sprint_burndown_template.xlsx         Clean OpenXML Excel burndown template with live formulas
  backlog_definition_of_done.csv        Import-ready backlog & DoD checklist template
  retrospective_template.md             Sprint review & retrospective Markdown template
docs/
  SCRUM_TRANSFORMATION_PLAYBOOK.md      Scrum vs. Waterfall briefing & pilot adoption roadmap
tests/
  scrum-engine.test.js                  Node test suite (math invariants, DoD rules, formula export, zero-PII check)
```

---

## Run locally

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Run tests

```bash
npm test                        # node --test tests/ (Node 18+, zero dependencies)
```

## License

MIT

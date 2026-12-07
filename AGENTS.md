# AGENTS.md — Virtual Coffee Bar

Interactive 2D web application for learning coffee brewing mechanics (**Moka Pot**, **French Press**, and **V60 Drip**; extensible to AeroPress and Espresso Machine).

## Memory & Rules

- Read `.agents/memory/project.md` for product vision, equipment scope, tech stack, and milestones.
- Read `.agents/memory/rules.md` for project-specific 2D SVG, UI (`DESIGN.md`), and Thai copy rules.

## Project Structure

```text
vbar/
├── AGENTS.md
├── DESIGN.md                   # Apple Minimalism design system tokens & rules
├── .agents/
│   ├── memory/
│   │   ├── project.md          # Vision, scope, tech stack, milestones
│   │   └── rules.md            # Project-specific engineering & UI rules
│   └── skills/                 # Project-local agent skills
└── src/
    ├── main.ts                 # App bootstrap, GSAP matchMedia, keyboard & hash routing
    ├── styles/                 # DESIGN.md tokens & Canvas-First layout
    ├── data/                   # Schema-driven equipment, steps, parameters, i18n
    │   ├── schema.ts           # Unified equipment/step/parameter types
    │   ├── i18n/               # th.ts (default), en.ts
    │   └── equipment/          # moka-pot.ts, french-press.ts, v60-drip.ts
    ├── simulation/             # Brewing physics/extraction parameter solver
    ├── stage2d/                # Interactive 2D Cross-Section SVG renderer
    └── ui/                     # HeaderBar, FloatingDock, InspectorDrawer
```

## Skill Catalog (`.agents/skills/`)

| Skill | When to Invoke |
|---|---|
| `gsap-core` | Timeline sequencing, SVG animations, step scrubber tweening, and `prefers-reduced-motion` (`gsap.matchMedia`) |
| `ui-elements-and-design-system` | Layout, design tokens, playback controls, step bar, inline scrubber, and ARIA/keyboard accessibility |
| `lesson-architecture` | Unified equipment/step schema, Step-by-step vs What-if state, URL routing, and i18n structure |
| `unslop-ui` | Final polish pass on any UI screen or panel to strip AI slop, decorative chrome, and visual clutter |
| `thai-natural-writing` | Writing or reviewing Thai UI copy, brewing explanations, and tooltips so they read naturally without translationese |

## Core Coding Standards

1. **Schema-Driven Extensibility**: Keep equipment definitions (steps, what-if parameters, i18n keys) in `src/data/` decoupled from `stage2d/` and `ui/` so adding AeroPress or Espresso Machine requires zero core engine rewrites.
2. **Clean Resource Cleanup**: Remove all event listeners, `requestAnimationFrame` loops, and GSAP tweens/matchMedia contexts on teardown.
3. **Bilingual Ready**: Store all user-facing strings in i18n dictionaries (`th` default, `en` ready); avoid hardcoding Thai or English copy inside SVG or UI components.
4. **Motion & Accessibility**: Respect `prefers-reduced-motion`, support keyboard shortcuts (`Space`, `ArrowLeft`/`ArrowRight`, `Escape`), and maintain 44px touch targets.

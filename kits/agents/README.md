# @justanarthur/modo-ui-agents

The organic design system of just-agents on [modo-ui](https://www.npmjs.com/package/@justanarthur/modo-ui): a theme
(a warm stone ground, a deep forest dark, earthy team hues, one type scale with nothing under 13px) and the
components the just-agents canvas and its landing page share. Presentational: every component takes its data and
callbacks as props, and faces come in as slots, so the kit draws no avatars of its own.

Docs and live examples: https://justanarthur.github.io/modo/agents/

## Install

```sh
npm install @justanarthur/modo-ui-agents @justanarthur/modo-ui react react-dom
```

`@justanarthur/modo-ui` (^5.3), `react` and `react-dom` are peers. `@justanarthur/just-ai-avatar` is an optional
peer: the avatar slots are drawn for its glow look, and every example uses it.

## Styles

Load modo-ui's stylesheet, the kit's utilities, then the theme:

```ts
import '@justanarthur/modo-ui/styles.css'
import '@justanarthur/modo-ui-agents/styles.css'
import '@justanarthur/modo-ui-agents/theme.css'
```

On UnoCSS, use modo-ui's preset, scan the kit's `dist/` too, and import `@justanarthur/modo-ui/base.css` then the
theme. The theme is opt-in: it only re-points modo-ui's `--modo-ui-*` tokens.

| Export | What it is |
|---|---|
| `AgentBadge` | An agent's lanyard ID card: company and staff number, face, name, job, team, status and this week's result; with a clip, a slot or flat; `AgentBadge.Skeleton`. |
| `StatusChip`, `ApprovalChip` | An agent's status (working, waiting, done, failed); where a call that needs a yes stands. |
| `ToneField` | A team's colour as a whole field: `field`, `wash` or `soft`. |
| `CaseCard`, `CaseStack` | A use case on its team's field with the work beside it; a stack of them that slide over each other. |
| `PartCard` | A part of the catalogue: its mark and name, where it comes from, what it adds and its path; `.Grid`, `.Skeleton`. |
| `ListingCard` | A catalogue listing, a team or one agent, featured or not; `.Grid`, `.Create`, `.Skeleton`. |
| `FilterChips` | One choice among filters, toggle buttons with a hue dot and a count. |
| `IntegrationField` | Every tool by shelf, one ink until picked. |
| `IntegrationSettings` | An integration's sign-in, approval, tools and audit, the agents using it and its file. |
| `OutputPaper`, `OutputSheet`, `OutputChat`, `OutputInbox`, `OutputMail`, `OutputLog`, `OutputPlot` | The work agents ship, as the thing it is. |
| `DarkSection` | A forest section in a light page. |
| `StackDiagram` | A system as its layers, top to bottom. |
| `TONE_CLASS` | A team hue's tone-scope class. |
| `TONE_HUE` | A team hue's OKLCH angle, for a glow avatar. |
| `AgentFace`, `agentFaceSvg` | An agent's still glow face: `AgentFace` from `./components/people/agent-face`, `agentFaceSvg` (SVG text, no `'use client'`) from `./components/people/agent-face/svg`. Both need `@justanarthur/just-ai-avatar`. |

## Rules

Team colour is a field, a dot or the avatar's glow, never a stripe along an edge. Labels sit beside what they name.
Show the work, not icon tiles. Text never drops under 13px. Overlays and bars sit on modo-ui's layers
(`z-modo-*`). See the Rules guide on the docs site.

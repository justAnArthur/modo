import type { ReactNode } from 'react'

/** A modo badge hue (`--modo-ui-badge-*`), any of the 17: a team's colour, through `tone-modo-<hue>`. */
export type Tone =
  | 'gray'
  | 'red'
  | 'orange'
  | 'amber'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'purple'
  | 'fuchsia'
  | 'pink'
  | 'rose'

/**
 * What an agent is doing: running, waiting on a person, finished, or stopped by an error; or,
 * for an agent that is deployed somewhere, how it stands: live and idle, still a draft, paused,
 * or being deployed.
 */
export type AgentStatus = 'working' | 'waiting' | 'done' | 'failed' | 'live' | 'draft' | 'paused' | 'deploying'

/** Where a call that needs a yes stands. */
export type ApprovalState = 'needed' | 'approved' | 'denied' | 'auto'

/** A row of facts: a label and its value, such as Runs and Mondays at 07:00. */
export interface Fact {
  label: string
  value: ReactNode
}

/** An integration's settings, as a connection file takes them. */
export interface IntegrationConfig {
  /** One credential for everyone (`shared`), or each person signs in and the agent calls as them (`each`). */
  signIn: 'shared' | 'each'
  /** Who says yes to a call: nobody, once per session, every time, a reviewer agent, or only for writes. */
  approval: 'never' | 'once' | 'always' | 'auto' | 'writes'
  /** Only the listed tools (`allow`) or all but them (`block`). */
  tools: { mode: 'allow' | 'block'; names: string[] }
}

/** One tool on the integration field. */
export interface IntegrationItem {
  id: string
  name: string
  /** Its mark in one ink, drawn in `currentColor`. */
  logo: ReactNode
  /** Its mark in its own colours, shown once hovered or picked. Defaults to `logo`. */
  brandLogo?: ReactNode
}

/** A shelf of tools on the integration field, by kind of work. */
export interface IntegrationShelf {
  name: string
  items: IntegrationItem[]
}

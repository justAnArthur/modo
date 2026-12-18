/*!
 * Local addition: an integration's settings and the agents that use it, for the agents kit.
 */

'use client'

import Badge from '@justanarthur/modo-ui/components/data-display/badge'
import Radio from '@justanarthur/modo-ui/components/inputs/radio'
import Switch from '@justanarthur/modo-ui/components/inputs/switch'
import { useControllableState } from '@justanarthur/modo-ui/lib/use-controllable-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Code from '@justanarthur/modo-ui/primitives/content/code'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import type { ReactNode } from 'react'
import type { IntegrationConfig } from '../../lib/types'

/** An agent proposed to use the integration. */
interface IntegrationAgent {
  /** A stable id. */
  id: string
  /** Its name. */
  name: string
  /** What it does with the tool. */
  job: string
  /** Its face, small. */
  avatar?: ReactNode
}

/** A choice's name and what it means. */
type Option = { label: string; hint: string }

/** Every word the panel writes, in English by default. */
interface IntegrationSettingsLabels {
  signIn: string
  approval: string
  tools: string
  audit: string
  auditOn: string
  auditHint: string
  noTools: string
  agents: string
  noAgents: string
  /** The panel's accessible name, from the tool's. */
  panel: (name: string) => string
  signInOptions: Record<IntegrationConfig['signIn'], Option>
  approvalOptions: Record<IntegrationConfig['approval'], Option>
  toolsOptions: Record<IntegrationConfig['tools']['mode'], Option>
}

const LABELS: IntegrationSettingsLabels = {
  signIn: 'Sign-in',
  approval: 'Approval',
  tools: 'Tools',
  audit: 'Audit',
  auditOn: 'Always on',
  auditHint: 'Every call the server does not mark read-only is logged.',
  noTools: 'No tools listed.',
  agents: 'Agents using it',
  noAgents: 'No agent uses it yet.',
  panel: name => `${name} settings`,
  signInOptions: {
    shared: { label: 'Shared', hint: 'One credential for everyone.' },
    each: { label: 'Each person', hint: 'Each person signs in on the canvas and the agent calls as them.' },
  },
  approvalOptions: {
    never: { label: 'Never', hint: 'No call waits for anyone.' },
    once: { label: 'Once', hint: 'The first call in a session waits for a yes.' },
    always: { label: 'Always', hint: 'Every call waits for a yes.' },
    auto: { label: 'Reviewer', hint: 'A reviewer agent says yes or asks you.' },
    writes: { label: 'Writes', hint: 'Every tool the server does not mark read-only waits for a yes.' },
  },
  toolsOptions: {
    allow: { label: 'Allow', hint: 'Only the tools listed.' },
    block: { label: 'Block', hint: 'Every tool but those listed.' },
  },
}

interface IntegrationSettingsBase {
  /** The tool's name. */
  name: string
  /** Its mark, large. */
  logo?: ReactNode
  /** What kind of connection it is, such as "Help desk, an MCP server". */
  kind?: string
  /** Called with the whole settings when one changes. */
  onValueChange?: (value: IntegrationConfig) => void
  /** The agents that use it, or are proposed to. */
  agents?: IntegrationAgent[]
  /** The connection file as the canvas writes it, shown folded under its path. */
  file?: { path: string; source: string }
  /** Shows the settings without letting them change. Defaults to `false`. */
  readOnly?: boolean
  /** The words the panel writes, any of them. Defaults to English. */
  labels?: Partial<IntegrationSettingsLabels>
  /** Classes for the panel. */
  className?: string
}

/**
 * Where the settings come from: `value` (controlled) or `defaultValue`, else the panel is `loading` them or shows
 * the `error` that kept them from being read. It never shows settings it was not given.
 */
type IntegrationSettingsSource =
  | { value: IntegrationConfig; defaultValue?: never; loading?: false; error?: never }
  | { defaultValue: IntegrationConfig; value?: never; loading?: false; error?: never }
  | { loading: true; value?: never; defaultValue?: never; error?: never }
  | { error: ReactNode; value?: never; defaultValue?: never; loading?: false }

type IntegrationSettingsProps = IntegrationSettingsBase & IntegrationSettingsSource

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5 @md:grid-cols-[6.5rem_minmax(0,1fr)] @md:gap-4">
      <dt className="text-modo-body weight-modo-semibold text-modo-foreground @md:pt-1">{label}</dt>
      <dd className="m-0 grid min-w-0 gap-1.5">
        {children}
        {hint && <span className="text-modo-caption text-modo-muted-foreground">{hint}</span>}
      </dd>
    </div>
  )
}

function Choice<T extends string>({
  label,
  options,
  value,
  onValueChange,
  readOnly,
}: {
  label: string
  options: Record<T, Option>
  value: T
  onValueChange: (value: T) => void
  readOnly: boolean
}) {
  if (readOnly) return <span className="text-modo-body text-modo-foreground @md:pt-1">{options[value].label}</span>
  return (
    <Radio.Group
      aria-label={label}
      size="compact"
      value={value}
      onValueChange={next => onValueChange(next as T)}
      className="-ml-1.5"
    >
      {(Object.entries(options) as [T, Option][]).map(([key, option]) => (
        <Radio key={key} value={key} label={option.label} />
      ))}
    </Radio.Group>
  )
}

function Settings({
  config,
  setConfig,
  readOnly,
  labels,
}: {
  config: IntegrationConfig
  setConfig: (next: IntegrationConfig) => void
  readOnly: boolean
  labels: IntegrationSettingsLabels
}) {
  const set = (patch: Partial<IntegrationConfig>) => setConfig({ ...config, ...patch })
  return (
    <dl className="m-0 grid gap-4">
      <Row label={labels.signIn} hint={labels.signInOptions[config.signIn].hint}>
        <Choice
          label={labels.signIn}
          options={labels.signInOptions}
          value={config.signIn}
          onValueChange={signIn => set({ signIn })}
          readOnly={readOnly}
        />
      </Row>
      <Row label={labels.approval} hint={labels.approvalOptions[config.approval].hint}>
        <Choice
          label={labels.approval}
          options={labels.approvalOptions}
          value={config.approval}
          onValueChange={approval => set({ approval })}
          readOnly={readOnly}
        />
      </Row>
      <Row label={labels.tools} hint={labels.toolsOptions[config.tools.mode].hint}>
        <Choice
          label={labels.tools}
          options={labels.toolsOptions}
          value={config.tools.mode}
          onValueChange={mode => set({ tools: { ...config.tools, mode } })}
          readOnly={readOnly}
        />
        <span className="flex flex-wrap gap-1.5">
          {config.tools.names.length ? (
            config.tools.names.map(tool => (
              <Badge key={tool} variant="outline" size="compact" className="font-modo-mono">
                {tool}
              </Badge>
            ))
          ) : (
            <span className="text-modo-caption text-modo-muted-foreground">{labels.noTools}</span>
          )}
        </span>
      </Row>
      <Row label={labels.audit} hint={labels.auditHint}>
        <Switch checked disabled label={labels.auditOn} size="compact" />
      </Row>
    </dl>
  )
}

/** The settings, both ways, once they exist. */
function Editable({
  value,
  defaultValue,
  onValueChange,
  readOnly,
  labels,
}: {
  value?: IntegrationConfig
  defaultValue: IntegrationConfig
  onValueChange?: (value: IntegrationConfig) => void
  readOnly: boolean
  labels: IntegrationSettingsLabels
}) {
  const [config, setConfig] = useControllableState(value, defaultValue, onValueChange)
  return <Settings config={config} setConfig={setConfig} readOnly={readOnly} labels={labels} />
}

/**
 * One integration as it is set up: who signs in, who approves a call, which of
 * its tools the agents may use, the audit, the agents that use it and the file
 * the canvas writes for it.
 *
 * Sign-in is shared or each person's own; approval is never, once, always, a
 * reviewer agent, or every write; tools are an allow or a block list. Each
 * choice is a radio group whose hint says what the pick means. The audit logs
 * every call the server does not mark read-only, and stays on. The whole
 * settings object comes back through `onValueChange`.
 *
 * It fails closed: it shows only settings it is given (`value` or
 * `defaultValue`); otherwise it is `loading` them (placeholders) or shows the
 * `error` that kept them from being read, never an invented configuration.
 * `readOnly` shows each choice as text. Every word is in `labels`.
 *
 * @example {@include ./examples.mdx}
 */
export default function IntegrationSettings(props: IntegrationSettingsProps) {
  const { name, logo, kind, onValueChange, agents = [], file, readOnly = false, className } = props
  const labels = { ...LABELS, ...props.labels }
  const given = props.value ?? props.defaultValue

  return (
    <section
      aria-label={labels.panel(name)}
      className={cn(
        '@container grid min-w-0 gap-5 rounded-modo-3xl bg-modo-sunken p-6 text-modo-foreground',
        className,
      )}
    >
      <header className="grid gap-1.5">
        {logo}
        <h3 className="m-0 mt-2 text-modo-display weight-modo-semibold">{name}</h3>
        {kind && <p className="m-0 text-modo-body text-modo-muted-foreground">{kind}</p>}
      </header>

      {props.error !== undefined ? (
        <p
          role="alert"
          className="m-0 rounded-modo-xl bg-modo-destructive-wash px-4 py-3 text-modo-body text-modo-destructive-strong"
        >
          {props.error}
        </p>
      ) : given ? (
        <Editable
          value={props.value}
          defaultValue={given}
          onValueChange={onValueChange}
          readOnly={readOnly}
          labels={labels}
        />
      ) : (
        <div aria-busy className="grid gap-4">
          {[0, 1, 2, 3].map(row => (
            <Skeleton key={row} className="h-9 w-full rounded-modo-lg" />
          ))}
        </div>
      )}

      <div className="grid gap-2.5">
        <h4 className="m-0 text-modo-body weight-modo-semibold">{labels.agents}</h4>
        {agents.length ? (
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {agents.map(agent => (
              <li key={agent.id} className="flex items-start gap-3 text-modo-body">
                {agent.avatar}
                <span className="grid">
                  <span className="weight-modo-semibold">{agent.name}</span>
                  <span className="text-modo-caption text-modo-muted-foreground">{agent.job}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-modo-body text-modo-muted-foreground">{labels.noAgents}</p>
        )}
      </div>

      {file && (
        <details>
          <summary className="cursor-pointer rounded-modo-sm text-modo-body text-modo-tone-ink outline-none focus-visible:ring-1 focus-visible:ring-modo-focus-ring">
            {file.path}
          </summary>
          <div className="mt-2.5">
            <Code language="ts">{file.source}</Code>
          </div>
        </details>
      )}
    </section>
  )
}

export type { IntegrationAgent, IntegrationSettingsLabels, IntegrationSettingsProps }
export { IntegrationSettings }

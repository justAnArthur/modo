/*!
 * Local addition: an integration's settings and the agents that use it, for the agents kit.
 */

'use client'

import Badge from '@justanarthur/modo-ui/components/data-display/badge'
import Switch from '@justanarthur/modo-ui/components/inputs/switch'
import Tabs from '@justanarthur/modo-ui/components/navigation/tabs'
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

interface IntegrationSettingsProps {
  /** The tool's name. */
  name: string
  /** Its mark, large. */
  logo?: ReactNode
  /** What kind of connection it is, such as "Help desk, an MCP server". */
  kind?: string
  /** The settings. Controlled: pair it with `onValueChange`. */
  value?: IntegrationConfig
  /** The settings first shown when uncontrolled. Defaults to shared sign-in, approval for writes and an empty allow list. */
  defaultValue?: IntegrationConfig
  /** Called with the whole settings when one changes. */
  onValueChange?: (value: IntegrationConfig) => void
  /** The agents that use it, or are proposed to. */
  agents?: IntegrationAgent[]
  /** The connection file as the canvas writes it, shown folded under its path. */
  file?: { path: string; source: string }
  /** Shows the settings without letting them change. Defaults to `false`. */
  readOnly?: boolean
  /** Shows placeholders while the settings load. Defaults to `false`. */
  loading?: boolean
  /** Why the settings could not be read; shown in place of them. */
  error?: ReactNode
  /** Classes for the panel. */
  className?: string
}

const SIGN_IN: [IntegrationConfig['signIn'], string, string][] = [
  ['shared', 'Shared', 'One credential for everyone.'],
  ['each', 'Each person', 'Each person signs in on the canvas and the agent calls as them.'],
]

const APPROVAL: [IntegrationConfig['approval'], string, string][] = [
  ['never', 'Never', 'No call waits for anyone.'],
  ['once', 'Once', 'The first call in a session waits for a yes.'],
  ['always', 'Always', 'Every call waits for a yes.'],
  ['auto', 'Reviewer', 'A reviewer agent says yes or asks you.'],
  ['writes', 'Writes', 'Every tool the server does not mark read-only waits for a yes.'],
]

const TOOLS: [IntegrationConfig['tools']['mode'], string, string][] = [
  ['allow', 'Allow', 'Only the tools listed.'],
  ['block', 'Block', 'Every tool but those listed.'],
]

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5 @md:grid-cols-[6.5rem_minmax(0,1fr)] @md:gap-4">
      <dt className="text-modo-body @md:pt-1 weight-modo-semibold text-modo-foreground">{label}</dt>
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
  options: [T, string, string][]
  value: T
  onValueChange: (value: T) => void
  readOnly: boolean
}) {
  if (readOnly)
    return (
      <span className="text-modo-body text-modo-foreground @md:pt-1">{options.find(([v]) => v === value)?.[1]}</span>
    )
  return (
    <Tabs variant="subtle" size="compact" value={value} onValueChange={next => onValueChange(next as T)}>
      <Tabs.List aria-label={label} className="-ml-1">
        {options.map(([v, name]) => (
          <Tabs.Item key={v} value={v} label={name} />
        ))}
      </Tabs.List>
    </Tabs>
  )
}

const FALLBACK: IntegrationConfig = { signIn: 'shared', approval: 'writes', tools: { mode: 'allow', names: [] } }

/**
 * One integration as it is set up: who signs in, who approves a call, which of
 * its tools the agents may use, the audit, the agents that use it and the file
 * the canvas writes for it.
 *
 * Sign-in is shared or each person's own; approval is never, once, always, a
 * reviewer agent, or every write; tools are an allow or a block list. Each
 * choice is a strip of subtle tabs whose hint says what it means. The audit
 * logs every call the server does not mark read-only, and stays on. The whole
 * settings object comes back through `onValueChange`.
 *
 * States: `readOnly` shows each choice as text, `loading` shows placeholders,
 * `error` says why the settings could not be read in place of them, and no
 * agents says so.
 *
 * @example {@include ./examples.mdx}
 */
export default function IntegrationSettings({
  name,
  logo,
  kind,
  value,
  defaultValue = FALLBACK,
  onValueChange,
  agents = [],
  file,
  readOnly = false,
  loading = false,
  error,
  className,
}: IntegrationSettingsProps) {
  const [config, setConfig] = useControllableState(value, defaultValue, onValueChange)
  const set = (patch: Partial<IntegrationConfig>) => setConfig({ ...config, ...patch })
  const hint = <T extends string>(options: [T, string, string][], v: T) => options.find(([o]) => o === v)?.[2]

  return (
    <section
      aria-label={`${name} settings`}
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

      {error ? (
        <p
          role="alert"
          className="m-0 rounded-modo-xl bg-modo-destructive-wash px-4 py-3 text-modo-body text-modo-destructive-strong"
        >
          {error}
        </p>
      ) : loading ? (
        <div aria-busy className="grid gap-4">
          {[0, 1, 2, 3].map(row => (
            <Skeleton key={row} className="h-9 w-full rounded-modo-lg" />
          ))}
        </div>
      ) : (
        <dl className="m-0 grid gap-4">
          <Row label="Sign-in" hint={hint(SIGN_IN, config.signIn)}>
            <Choice
              label="Sign-in"
              options={SIGN_IN}
              value={config.signIn}
              onValueChange={signIn => set({ signIn })}
              readOnly={readOnly}
            />
          </Row>
          <Row label="Approval" hint={hint(APPROVAL, config.approval)}>
            <Choice
              label="Approval"
              options={APPROVAL}
              value={config.approval}
              onValueChange={approval => set({ approval })}
              readOnly={readOnly}
            />
          </Row>
          <Row label="Tools" hint={hint(TOOLS, config.tools.mode)}>
            <Choice
              label="Tools"
              options={TOOLS}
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
                <span className="text-modo-caption text-modo-muted-foreground">No tools listed.</span>
              )}
            </span>
          </Row>
          <Row label="Audit" hint="Every call the server does not mark read-only is logged.">
            <Switch checked disabled label="Always on" size="compact" />
          </Row>
        </dl>
      )}

      <div className="grid gap-2.5">
        <h4 className="m-0 text-modo-body weight-modo-semibold">Agents using it</h4>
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
          <p className="m-0 text-modo-body text-modo-muted-foreground">No agent uses it yet.</p>
        )}
      </div>

      {file && (
        <details className="group">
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

export type { IntegrationAgent, IntegrationSettingsProps }
export { IntegrationSettings }

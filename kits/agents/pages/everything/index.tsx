/*!
 * Local addition: every token and component of the agents kit on one page, light and dark.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Ticket } from 'lucide-react'
import type { ReactNode } from 'react'
import IntegrationSettings from '../../blocks/integration-settings'
import CaseCard from '../../components/cards/case-card'
import ListingCard from '../../components/cards/listing-card'
import StackDiagram from '../../components/diagrams/stack-diagram'
import ToneField from '../../components/fields/tone-field'
import FilterTabs from '../../components/filters/filter-tabs'
import IntegrationField from '../../components/integrations/integration-field'
import OutputChat from '../../components/outputs/output-chat'
import OutputInbox from '../../components/outputs/output-inbox'
import OutputLog from '../../components/outputs/output-log'
import OutputMail from '../../components/outputs/output-mail'
import OutputPlot from '../../components/outputs/output-plot'
import OutputSheet from '../../components/outputs/output-sheet'
import AgentBadge from '../../components/people/agent-badge'
import DarkSection from '../../components/sections/dark-section'
import ApprovalChip from '../../components/status/approval-chip'
import StatusChip from '../../components/status/status-chip'
import { CONNECTION, PATCH, SHELVES, TOOL } from '../../mock/data'
import { Face } from '../../mock/face'

interface EverythingProps {
  /** Which schemes to show, side by side on a wide screen. Defaults to both. */
  schemes?: ('light' | 'dark')[]
}

const COLORS = [
  ['background', 'bg-modo-background'],
  ['sunken', 'bg-modo-sunken'],
  ['muted', 'bg-modo-muted'],
  ['card', 'bg-modo-card'],
  ['accent', 'bg-modo-accent'],
  ['foreground', 'bg-modo-foreground'],
  ['muted-foreground', 'bg-modo-muted-foreground'],
  ['brand', 'bg-modo-brand'],
  ['focus-ring', 'bg-modo-focus-ring'],
  ['success', 'bg-modo-status-success'],
  ['warning', 'bg-modo-status-warning'],
  ['info', 'bg-modo-status-info'],
  ['error', 'bg-modo-status-error'],
]

const TONES = ['emerald', 'lime', 'green', 'teal', 'cyan', 'amber', 'yellow', 'orange', 'rose'] as const

const TONE_SCOPE = {
  emerald: 'tone-modo-emerald',
  lime: 'tone-modo-lime',
  green: 'tone-modo-green',
  teal: 'tone-modo-teal',
  cyan: 'tone-modo-cyan',
  amber: 'tone-modo-amber',
  yellow: 'tone-modo-yellow',
  orange: 'tone-modo-orange',
  rose: 'tone-modo-rose',
} as const

const TYPE = [
  ['hero', 'text-modo-hero weight-modo-semibold', 'Agents that do the work.'],
  ['headline', 'text-modo-headline weight-modo-semibold', 'Pick a problem.'],
  ['lead', 'text-modo-lead', 'Ready teams for every desk.'],
  ['display · 32', 'text-modo-display weight-modo-semibold', 'Growth lead'],
  ['title · 20', 'text-modo-title weight-modo-semibold', 'Weekly review'],
  ['subtitle · 17', 'text-modo-subtitle', 'One page of numbers'],
  ['body · 15', 'text-modo-body', 'Answers in the client’s own chat.'],
  ['caption · 13', 'text-modo-caption text-modo-muted-foreground', 'Mon 07:04, sample work at acme'],
  ['serif', 'font-modo-serif text-modo-display', 'Week 47 at acme'],
]

const RADII = [
  'rounded-modo-sm',
  'rounded-modo-lg',
  'rounded-modo-xl',
  'rounded-modo-2xl',
  'rounded-modo-3xl',
  'rounded-full',
]
const SURFACES = [
  'bg-modo-surface-1 shadow-modo-surface-1',
  'bg-modo-surface-2 shadow-modo-surface-2',
  'bg-modo-surface-3 shadow-modo-surface-3',
  'bg-modo-surface-4 shadow-modo-surface-4',
  'bg-modo-surface-5 shadow-modo-surface-5',
  'bg-modo-surface-6 shadow-modo-surface-6',
]
const SPACE = ['w-1', 'w-2', 'w-3', 'w-4', 'w-6', 'w-8']
const LAYERS = ['raised 10', 'sticky 20', 'panel 30', 'overlay 50', 'toast 60', 'tooltip 70']

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h3 className="m-0 text-modo-title weight-modo-semibold text-modo-foreground">{title}</h3>
      {children}
    </section>
  )
}

function Sheet({ scheme }: { scheme: 'light' | 'dark' }) {
  return (
    <div className={cn(scheme, 'grid min-w-0 gap-10 bg-modo-background p-6 text-modo-foreground md:p-10')}>
      <h2 className="m-0 text-modo-headline weight-modo-semibold">{scheme === 'light' ? 'Stone' : 'Forest'}</h2>

      <Part title="Colour">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
          {COLORS.map(([name, fill]) => (
            <span key={name} className="grid gap-1.5 text-modo-caption text-modo-muted-foreground">
              <span className={cn('h-12 rounded-modo-lg shadow-modo-surface-1', fill)} />
              {name}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
          {TONES.map(tone => (
            <span key={tone} className={cn('grid gap-1 rounded-modo-xl bg-modo-tone-field p-3', TONE_SCOPE[tone])}>
              <span className="text-modo-body weight-modo-semibold">{tone}</span>
              <span className="flex gap-1">
                <span className="size-5 rounded-full bg-modo-tone" />
                <span className="size-5 rounded-full bg-modo-tone-wash" />
                <span className="size-5 rounded-full bg-modo-tone-soft" />
              </span>
              <span className="text-modo-caption text-modo-tone-ink">ink</span>
            </span>
          ))}
        </div>
      </Part>

      <Part title="Type: one scale, nothing under 13px">
        <div className="grid gap-3">
          {TYPE.map(([name, classes, sample]) => (
            <div key={name} className="grid min-w-0 gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline">
              <span className="text-modo-caption text-modo-muted-foreground">{name}</span>
              <span className={cn('min-w-0 break-words', classes)}>{sample}</span>
            </div>
          ))}
        </div>
      </Part>

      <Part title="Corners, spacing, elevation, layers">
        <div className="flex flex-wrap items-end gap-3">
          {RADII.map(radius => (
            <span key={radius} className={cn('size-14 bg-modo-tone-wash', radius)} title={radius} />
          ))}
        </div>
        <div className="flex items-end gap-3">
          {SPACE.map(space => (
            <span key={space} className={cn('h-6 rounded-modo-xs bg-modo-brand', space)} />
          ))}
          <span className="text-modo-caption text-modo-muted-foreground">4 · 8 · 12 · 16 · 24 · 32</span>
        </div>
        <div className="grid grid-cols-3 gap-3 rounded-modo-2xl bg-modo-sunken p-4 sm:grid-cols-6">
          {SURFACES.map((surface, index) => (
            <span
              key={surface}
              className={cn('grid h-14 place-items-center rounded-modo-xl text-modo-caption', surface)}
            >
              {index + 1}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LAYERS.map(layer => (
            <code key={layer} className="rounded-modo-sm bg-modo-muted px-2 py-0.5 font-modo-mono text-modo-caption">
              z-modo-{layer}
            </code>
          ))}
        </div>
      </Part>

      <Part title="Buttons, links and chips">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Get a team</Button>
          <Button variant="secondary">Browse the teams</Button>
          <Button variant="ghost">See how it works</Button>
          <Button variant="link">Read the docs</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status="working" />
          <StatusChip status="waiting" />
          <StatusChip status="done" />
          <StatusChip status="failed" />
          <ApprovalChip state="needed" />
          <ApprovalChip state="approved" />
          <ApprovalChip state="denied" />
          <ApprovalChip state="auto" />
        </div>
        <FilterTabs
          label="Kind of work"
          options={[
            { value: 'all', label: 'All work', count: 50 },
            { value: 'sales', label: 'Sales', count: 6, tone: 'lime' },
            { value: 'support', label: 'Support', count: 7, tone: 'teal' },
            { value: 'data', label: 'Data', count: 4, tone: 'amber' },
          ]}
        />
      </Part>

      <Part title="People">
        <div className="flex flex-wrap gap-4">
          <AgentBadge
            avatar={<Face tone="emerald" size={72} />}
            name="Growth lead"
            job="Runs the growth plan"
            team="Growth"
            tone="emerald"
            status="working"
            statusLabel="On shift"
            week="Shipped the pricing page"
            number="AC-0140"
          />
          <AgentBadge
            avatar={<Face tone="teal" size={72} />}
            name="Support agent"
            job="Answers in the client's chat"
            team="Support"
            tone="teal"
            status="waiting"
            week="41 of 44 solved"
            number="AC-0149"
          />
          <AgentBadge.Skeleton />
        </div>
      </Part>

      <Part title="Fields and cases">
        <CaseCard
          tone="emerald"
          problem="Monday starts with no idea what moved last week"
          ships="One page of numbers, with what moved and why."
          facts={[
            { label: 'Who', value: 'Metrics digest, an agent' },
            { label: 'Runs', value: 'Mondays at 07:00' },
          ]}
          work={
            <OutputSheet
              agent={{ name: 'Metrics digest', avatar: <Face tone="amber" size={28} /> }}
              time="Mon 07:04"
              title="Week 47 at acme"
              lines={['Revenue 48,200, up 6%', 'Signups 412, up 12%', 'Churn 3 accounts']}
            />
          }
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <ToneField tone="teal" className="rounded-modo-2xl p-4">
            field
          </ToneField>
          <ToneField tone="teal" strength="wash" className="rounded-modo-2xl p-4">
            wash
          </ToneField>
          <ToneField tone="teal" strength="soft" className="rounded-modo-2xl p-4">
            soft
          </ToneField>
        </div>
      </Part>

      <Part title="Catalogue">
        <ListingCard.Grid>
          <ListingCard
            featured
            href="#everything"
            name="Growth"
            kind="team"
            members={['Growth lead', 'Scout', 'Presenter']}
            result="A standup, a backlog and a weekly review"
            trade="Marketing, any business"
            tone="emerald"
            faces={
              <span className="flex gap-2">
                <Face tone="emerald" size={56} />
                <Face tone="green" size={56} />
                <Face tone="teal" size={56} />
              </span>
            }
            tools={
              <>
                {TOOL.chat}
                {TOOL.docs}
              </>
            }
          />
          <ListingCard
            href="#everything"
            name="Code reviewer"
            kind="agent"
            result="A second read on every pull request"
            trade="Engineering, software"
            tone="cyan"
            faces={<Face tone="cyan" size={56} />}
            tools={<>{TOOL.repo}</>}
          />
          <ListingCard.Create href="#everything" description="Describe the job in plain words." />
        </ListingCard.Grid>
      </Part>

      <Part title="Integrations">
        <div className="grid gap-6 xl:grid-cols-2">
          <IntegrationSettings
            name="Help desk"
            kind="Help desk, an MCP server"
            logo={<Ticket size={44} strokeWidth={1.5} />}
            defaultValue={{
              signIn: 'each',
              approval: 'writes',
              tools: { mode: 'allow', names: ['search', 'get', 'update'] },
            }}
            agents={[
              {
                id: 'support',
                name: 'Support agent',
                job: 'Answers and tags tickets',
                avatar: <Face tone="teal" size={32} />,
              },
            ]}
            file={{ path: 'agent/connections/help-desk.ts', source: CONNECTION }}
          />
          <IntegrationField shelves={SHELVES} columns={2} defaultValue="desk" />
        </div>
      </Part>

      <Part title="What agents ship">
        <div className="grid gap-6 xl:grid-cols-2">
          <OutputInbox
            agent="Outreach"
            avatar={<Face tone="lime" size={28} />}
            items={[
              {
                id: '1',
                to: 'Birch Freight',
                subject: 'Your night shift picks',
                preview: 'A night picker role',
                time: 'Thu 08:10',
              },
              { id: '2', to: 'Harbor Supply', subject: 'A shelf-map template', preview: 'No ask', time: 'Thu 08:12' },
            ]}
          />
          <OutputChat
            messages={[
              {
                id: '1',
                from: 'person',
                author: 'Kim, acme',
                time: 'Thu 14:06',
                text: 'Exports lost the warehouse column.',
              },
              {
                id: '2',
                from: 'agent',
                author: 'Support agent',
                time: 'Thu 14:08',
                text: 'Filed it; I will post the fix here.',
                avatar: <Face tone="teal" size={36} />,
              },
            ]}
          />
          <OutputMail
            messages={[
              {
                id: '1',
                from: 'person',
                sender: 'A customer',
                time: 'Thu 10:41',
                subject: 'Two vans?',
                body: 'Two vans Friday to Sunday?',
              },
              {
                id: '2',
                from: 'agent',
                sender: 'Desk',
                time: 'Thu 10:42',
                subject: 'Re: Two vans?',
                body: 'Two are free at the north branch.',
                avatar: <Face tone="yellow" size={28} />,
              },
            ]}
          />
          <OutputPlot
            label="Orders by weekday; Tuesday highest"
            bars={[
              { label: 'Mon', value: 72 },
              { label: 'Tue', value: 104 },
              { label: 'Wed', value: 81 },
              { label: 'Thu', value: 77 },
              { label: 'Fri', value: 63 },
            ]}
            caption="Orders, last 28 days"
          />
          <OutputLog
            path="src/export/columns.ts"
            patch={PATCH}
            events={[
              {
                id: '1',
                time: 'Wed 15:22',
                actor: 'Foreman',
                text: 'passed typecheck, tests',
                ok: true,
                avatar: <Face tone="lime" size={24} />,
              },
              { id: '2', time: 'Thu 10:02', actor: 'You', text: 'merged pull request 482' },
            ]}
          />
        </div>
      </Part>

      <Part title="The stack">
        <StackDiagram
          layers={[
            {
              name: 'Your repo',
              what: 'Each agent is a folder of plain files.',
              parts: ['agent.ts', 'skills/'],
              ground: 'stone',
            },
            {
              name: 'The harness',
              what: 'A runtime every agent imports.',
              parts: ['tools', 'channels'],
              ground: 'field',
            },
            { name: 'Your machines', what: 'One container per agent.', parts: ['containers'], ground: 'forest' },
          ]}
        />
      </Part>
    </div>
  )
}

/**
 * Every token and every component of the agents kit on one page, in the stone
 * (light) and forest (dark) schemes side by side: colour, the tone hues, the
 * one type scale, corners, spacing, elevation and the stacking layers, then
 * the buttons, chips, filters, badges, fields, cards, integrations, the work
 * agents ship and the stack.
 *
 * Each column pins its scheme with the `.light` or `.dark` class, as a
 * `DarkSection` does, so the two read side by side on one page whatever the
 * docs' theme.
 *
 * @example {@include ./examples.mdx}
 */
export default function Everything({ schemes = ['light', 'dark'] }: EverythingProps) {
  return (
    <div id="everything" className="grid min-h-screen 2xl:grid-cols-2">
      {schemes.map(scheme => (
        <Sheet key={scheme} scheme={scheme} />
      ))}
    </div>
  )
}

export type { EverythingProps }
export { DarkSection, Everything }

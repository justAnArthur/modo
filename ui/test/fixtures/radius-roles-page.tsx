import { createRoot } from 'react-dom/client'
import Accordion from '../../components/containers/accordion'
import Card from '../../components/containers/card'
import ChoiceList from '../../components/inputs/choice-list'
import Calendar from '../../components/inputs/date-time/calendar'
import Radio from '../../components/inputs/radio'
import Select from '../../components/inputs/select'
import Tabs from '../../components/navigation/tabs'
import Popover from '../../components/overlays/popover'

// The item- and container-shaped components, rendered open where they can be, so their corners can be measured.
createRoot(document.getElementById('root')!).render(
  <div className="flex w-96 flex-col gap-4">
    <div data-case="tabs">
      <Tabs defaultValue="open">
        <Tabs.List>
          <Tabs.Item value="open" label="Open" />
          <Tabs.Item value="closed" label="Closed" />
        </Tabs.List>
      </Tabs>
    </div>
    <div data-case="radio">
      <Radio.Group defaultSelectedIndex={0}>
        <Radio label="Option A" />
        <Radio label="Option B" />
      </Radio.Group>
    </div>
    <div data-case="choice-list">
      <ChoiceList
        label="Model"
        defaultValue="fast"
        options={[
          { value: 'fast', label: 'Fast' },
          { value: 'thorough', label: 'Thorough' },
        ]}
      />
    </div>
    <div data-case="accordion">
      <Accordion type="single" defaultValue="one">
        <Accordion.Item value="one">
          <Accordion.Trigger>One</Accordion.Trigger>
          <Accordion.Content>Body</Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </div>
    <div data-case="calendar">
      <Calendar mode="single" selected={new Date(2026, 9, 9)} defaultMonth={new Date(2026, 9, 1)} />
    </div>
    <div data-case="card">
      <Card>
        <Card.Title>Card</Card.Title>
      </Card>
    </div>
    <div data-case="select">
      <Select defaultValue="apple" defaultOpen>
        <Select.Trigger placeholder="Fruit" />
        <Select.Content>
          <Select.Item value="apple">Apple</Select.Item>
          <Select.Item value="banana">Banana</Select.Item>
        </Select.Content>
      </Select>
    </div>
    <div data-case="popover">
      <Popover defaultOpen>
        <Popover.Trigger>Edit</Popover.Trigger>
        <Popover.Content>
          <Popover.Title>Edit profile</Popover.Title>
        </Popover.Content>
      </Popover>
    </div>
  </div>,
)

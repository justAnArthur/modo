import { createRoot } from 'react-dom/client'
import Button from '../../components/actions/button'
import ColorPicker from '../../components/inputs/color-picker'
import DatePicker from '../../components/inputs/date-time/date-picker'
import DateRangePicker from '../../components/inputs/date-time/date-range-picker'
import DurationPicker from '../../components/inputs/date-time/duration-picker'
import MonthPicker from '../../components/inputs/date-time/month-picker'
import TimePicker from '../../components/inputs/date-time/time-picker'
import EditableText from '../../components/inputs/editable-text'
import { Input, InputAction } from '../../components/inputs/input'
import NumberInput from '../../components/inputs/number-input'
import Select from '../../components/inputs/select'
import Textarea from '../../components/inputs/textarea'

const PLACES = ['bg-modo-background', 'bg-modo-card']

createRoot(document.getElementById('root')!).render(
  PLACES.map(ground => (
    <section key={ground} aria-label={ground} className={`${ground} flex w-80 flex-col gap-4 p-6`}>
      <Button variant="secondary">Button</Button>
      <Input aria-label="Borderless" placeholder="Borderless" />
      <Input
        aria-label="Bordered"
        placeholder="Bordered"
        variant="bordered"
        endAdornment={<InputAction label="Clear">×</InputAction>}
      />
      <Input aria-label="Invalid" placeholder="Invalid" invalid />
      <Input aria-label="Read-only" value="Read-only" readOnly />
      <Textarea aria-label="Textarea" placeholder="Textarea" />
      <NumberInput aria-label="Number" />
      <EditableText label="Name" defaultValue="Name" />
      <Select>
        <Select.Trigger aria-label="Select" placeholder="Select" />
      </Select>
      <Select>
        <Select.Trigger aria-label="Invalid select" placeholder="Invalid select" error="Pick one" />
      </Select>
      <ColorPicker.Popover aria-label="Color" />
      <ColorPicker.Popover aria-label="Invalid color" aria-invalid />
    </section>
  )).concat(
    <section key="pickers" aria-label="Pickers" className="flex w-80 flex-col gap-4 p-6">
      <DatePicker aria-label="Date" />
      <DateRangePicker aria-label="Range" />
      <TimePicker aria-label="Time" />
      <DurationPicker aria-label="Duration" />
      <MonthPicker aria-label="Month" />
    </section>,
  ),
)

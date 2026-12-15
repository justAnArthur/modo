import { createRoot } from 'react-dom/client'
import Button from '../../components/actions/button'
import ColorPicker from '../../components/inputs/color-picker'
import Combobox from '../../components/inputs/combobox'
import DatePicker from '../../components/inputs/date-time/date-picker'
import DateRangePicker from '../../components/inputs/date-time/date-range-picker'
import DurationPicker from '../../components/inputs/date-time/duration-picker'
import MonthPicker from '../../components/inputs/date-time/month-picker'
import TimePicker from '../../components/inputs/date-time/time-picker'
import EditableText from '../../components/inputs/editable-text'
import Field from '../../components/inputs/field'
import { Input, InputAction, InputGroup } from '../../components/inputs/input'
import NumberInput from '../../components/inputs/number-input'
import Select from '../../components/inputs/select'
import Textarea from '../../components/inputs/textarea'
import Sidebar from '../../components/navigation/sidebar'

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
      <Input aria-label="Read-only" value="Read-only" readOnly />
      <Textarea aria-label="Textarea" placeholder="Textarea" />
      <NumberInput aria-label="Number" />
      <EditableText label="Name" defaultValue="Name" />
      <Select>
        <Select.Trigger aria-label="Select" placeholder="Select" />
      </Select>
      <ColorPicker.Popover aria-label="Color" />
      <Combobox items={[]}>
        <Combobox.Input aria-label="Combobox" />
      </Combobox>
      <Sidebar.Input aria-label="Sidebar" />
      <DatePicker aria-label="Date" />
      <DatePicker aria-label="Editable date" editable />
      <Input
        aria-label="Invalid input"
        placeholder="Invalid"
        variant="bordered"
        invalid
        endAdornment={<InputAction label="Clear invalid">×</InputAction>}
      />
      <Input aria-label="Invalid read-only" value="Read-only" readOnly invalid />
      <Textarea aria-label="Invalid textarea" invalid />
      <NumberInput aria-label="Invalid number" invalid />
      <InputGroup>
        <InputGroup.Field label="Invalid in a group" error="Required" />
      </InputGroup>
      <Field invalid>
        <EditableText label="Invalid name" defaultValue="Name" />
      </Field>
      <Select>
        <Select.Trigger aria-label="Invalid select" placeholder="Select" error="Pick one" />
      </Select>
      <Combobox items={[]}>
        <Combobox.Input aria-label="Invalid combobox" error="Pick one" />
      </Combobox>
      <Combobox items={[]} multiple>
        <Combobox.Chips aria-label="Invalid chips" error="Pick one" />
      </Combobox>
      <ColorPicker.Popover aria-label="Invalid color" aria-invalid />
      <Sidebar.Input aria-label="Invalid sidebar" data-invalid="" />
      <DatePicker aria-label="Invalid date" invalid />
      <DatePicker aria-label="Invalid editable date" editable invalid />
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

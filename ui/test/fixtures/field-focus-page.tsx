import { createRoot } from 'react-dom/client'
import Button from '../../components/actions/button'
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
    </section>
  )),
)

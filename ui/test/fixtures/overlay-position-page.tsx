import { createRoot } from 'react-dom/client'
import Select from '../../components/inputs/select'
import { StickyRegion } from '../../primitives/systems/layers/demo'

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Mango', 'Peach', 'Plum']

const Fruits = ({ label }: { label: string }) => (
  <Select>
    <Select.Trigger aria-label={label} placeholder={label} />
    <Select.Content>
      {FRUITS.map(fruit => (
        <Select.Item key={fruit} value={fruit.toLowerCase()}>
          {fruit}
        </Select.Item>
      ))}
    </Select.Content>
  </Select>
)

// A page a little taller than the viewport, a Select in a scroll container, a
// Select under a sticky header, and a Select on the document's last line.
createRoot(document.getElementById('root')!).render(
  <main className="flex flex-col gap-6 p-6">
    <div className="h-80 w-80 overflow-auto bg-modo-sunken" data-testid="scroller">
      <div className="h-40" />
      <Fruits label="In a scroller" />
      <div className="h-160" />
    </div>
    <StickyRegion title="Sticky header">
      <div className="h-14" />
      <Fruits label="Under the header" />
      <div className="h-160" />
    </StickyRegion>
    <div className="h-120" />
    <Fruits label="At the bottom" />
  </main>,
)

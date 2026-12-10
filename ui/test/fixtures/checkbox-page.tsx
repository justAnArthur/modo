import { createRoot } from 'react-dom/client'
import Checkbox from '../../components/inputs/checkbox'
import Switch from '../../components/inputs/switch'

createRoot(document.getElementById('root')!).render(
  <div className="flex w-80 flex-col gap-4">
    <div data-plain>
      <Checkbox label="Accept the terms" />
      <Checkbox label="Subscribe" defaultChecked />
      <Checkbox.Group defaultCheckedIndices={[0]}>
        <Checkbox label="Apples" />
        <Checkbox label="Bananas" />
      </Checkbox.Group>
      <Switch label="Auto-update" />
    </div>
    <div data-rich>
      <Checkbox
        label={
          <>
            Read <b>records</b>
          </>
        }
        description="See records and reports"
      />
      <Switch label={<b>Sync</b>} description="Keep the car in step" />
      <p id="hint">Applies to every car</p>
      <Checkbox label="Apples" aria-label="Pick apples" description="Fruit" aria-describedby="hint" />
      <Checkbox aria-label="Select row" aria-describedby="hint" />
      <Checkbox.Group>
        <Checkbox aria-label="Unlabelled row" />
      </Checkbox.Group>
    </div>
  </div>,
)

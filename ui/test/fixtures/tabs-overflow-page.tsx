import { createRoot } from 'react-dom/client'
import Tabs from '../../components/navigation/tabs'

const TABS = ['Chat', 'Parts', 'Instructions', 'Activity', 'Settings', 'Profession']

function Strip({ name, width, variant }: { name: string; width: number; variant: 'subtle' | 'segmented' }) {
  return (
    <div data-strip={name} style={{ width }}>
      <Tabs variant={variant} defaultValue="chat">
        <Tabs.List>
          {TABS.map(tab => (
            <Tabs.Item key={tab} value={tab.toLowerCase()} label={tab} />
          ))}
        </Tabs.List>
      </Tabs>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="flex flex-col gap-6 p-6">
    <Strip name="narrow-subtle" width={260} variant="subtle" />
    <Strip name="narrow-segmented" width={260} variant="segmented" />
    <Strip name="wide-subtle" width={900} variant="subtle" />
  </div>,
)

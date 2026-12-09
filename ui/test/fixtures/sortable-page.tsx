import { createRoot } from 'react-dom/client'
import Sortable from '../../primitives/layout/sortable'

const fruit = (handle: boolean) =>
  ['Apple', 'Banana', 'Cherry'].map(label => ({
    id: label.toLowerCase(),
    label,
    content: handle ? (
      <div className="flex items-center gap-2">
        <Sortable.Handle />
        {label}
      </div>
    ) : undefined,
  }))

createRoot(document.getElementById('root')!).render(
  <div className="flex w-72 flex-col gap-4">
    <button type="button">Before</button>
    <div data-list="item">
      <Sortable label="By item" items={fruit(false)} />
    </div>
    <div data-list="handle">
      <Sortable label="By handle" items={fruit(true)} handle />
    </div>
    <ul data-list="bare" aria-label="Host list">
      <Sortable as="none" items={fruit(true)} handle />
    </ul>
    <button type="button">After</button>
  </div>,
)

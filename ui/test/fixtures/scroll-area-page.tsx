import { createRoot } from 'react-dom/client'
import ScrollArea from '../../primitives/layout/scroll-area'

type Orientation = 'vertical' | 'horizontal' | 'both'

// Each area is 256 × 160 and its content 2px wider and far taller, the
// sidebar's case: a child barely wider than the column.
function Area({ orientation, native }: { orientation: Orientation; native: boolean }) {
  return (
    <ScrollArea
      data-area={`${orientation}${native ? '-native' : ''}`}
      orientation={orientation}
      native={native}
      className="h-40 w-64"
      viewportClassName="modo-scroll-fade"
    >
      <div className="w-[258px]">
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i}>Row {i + 1}</p>
        ))}
      </div>
    </ScrollArea>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="flex flex-wrap gap-4">
    {(['vertical', 'horizontal', 'both'] as const).flatMap(orientation =>
      [false, true].map(native => <Area key={`${orientation}${native}`} orientation={orientation} native={native} />),
    )}
  </div>,
)

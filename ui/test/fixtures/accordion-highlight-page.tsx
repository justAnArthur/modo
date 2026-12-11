import { createRoot } from 'react-dom/client'
import type { AccordionItemProps, AccordionProps } from '../../components/containers/accordion'
import Accordion from '../../components/containers/accordion'

// A site's own trigger, the whole row through `asChild`, as a footer column's.
const Column = ({ name, highlight }: { name: string; highlight?: AccordionItemProps['highlight'] }) => (
  <Accordion.Item value={name} highlight={highlight}>
    <Accordion.Trigger asChild>
      <button type="button">{name}</button>
    </Accordion.Trigger>
    <Accordion.Content>{name} links</Accordion.Content>
  </Accordion.Item>
)

const Root = ({ id, highlight, item }: { id: string; highlight?: AccordionProps['highlight']; item?: 'none' }) => (
  <Accordion data-testid={id} className="w-72" type="single" defaultValue={id} highlight={highlight}>
    <Column name={id} highlight={item} />
  </Accordion>
)

createRoot(document.getElementById('root')!).render(
  <>
    <Root id="default" />
    <Root id="none" highlight="none" />
    <Root id="item-none" item="none" />
  </>,
)

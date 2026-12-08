import { createRoot } from 'react-dom/client'
import Accordion from '../../components/containers/accordion'

createRoot(document.getElementById('root')!).render(
  <Accordion.Group className="w-72" type="multiple" hiddenUntilFound>
    <Accordion.Item value="shipping">
      <Accordion.Trigger>Shipping</Accordion.Trigger>
      <Accordion.Content>
        Packed by the lighthouse team. <a href="#returns">Returns policy</a>
      </Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="returns">
      <Accordion.Trigger>Returns</Accordion.Trigger>
      <Accordion.Content>Thirty days, unused.</Accordion.Content>
    </Accordion.Item>
  </Accordion.Group>,
)

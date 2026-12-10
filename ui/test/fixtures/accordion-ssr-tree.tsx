import Accordion from '../../components/containers/accordion'

/** A server-rendered FAQ: the first item open, the rest closed, found in page. */
export function SsrAccordion() {
  return (
    <Accordion className="w-72" type="multiple" defaultValue={['delivery']} hiddenUntilFound>
      <Accordion.Item value="delivery">
        <Accordion.Trigger>Delivery</Accordion.Trigger>
        <Accordion.Content>Two working days.</Accordion.Content>
      </Accordion.Item>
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
    </Accordion>
  )
}

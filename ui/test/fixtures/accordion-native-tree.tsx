import Accordion from '../../components/containers/accordion'

/** Server-rendered accordions that open without JavaScript: a FAQ, and a plain disclosure with its own trigger. */
export function NativeAccordions() {
  return (
    <div className="flex flex-col gap-8 p-8">
      <Accordion id="faq" native className="w-72" type="single" collapsible defaultValue="delivery">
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
      <Accordion
        id="multi"
        native
        className="w-72"
        type="multiple"
        defaultValue={['one', 'two']}
        onValueChange={() => {
          const host = globalThis as { valueChanges?: number }
          host.valueChanges = (host.valueChanges ?? 0) + 1
        }}
      >
        <Accordion.Item value="one">
          <Accordion.Trigger>One</Accordion.Trigger>
          <Accordion.Content>First.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="locked" disabled>
          <Accordion.Trigger>Locked</Accordion.Trigger>
          <Accordion.Content>Locked.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="two">
          <Accordion.Trigger>Two</Accordion.Trigger>
          <Accordion.Content>Second.</Accordion.Content>
        </Accordion.Item>
      </Accordion>
      <Accordion id="languages" native highlight="none" className="w-72" type="multiple">
        <Accordion.Item value="languages">
          <Accordion.Trigger asChild>
            <button type="button" aria-label="Language: English" className="rounded-modo-button px-3 py-1">
              English
            </button>
          </Accordion.Trigger>
          <Accordion.Content contentClassName="px-0 text-modo-foreground">
            <a href="/sk">Slovak</a>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </div>
  )
}

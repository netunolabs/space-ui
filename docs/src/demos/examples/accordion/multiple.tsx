import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function AccordionMultiple() {
  return (
    <Accordion multiple defaultValue={["email", "push"]} className="max-w-md">
      <AccordionItem value="email">
        <AccordionTrigger>Email</AccordionTrigger>
        <AccordionPanel>A weekly summary, and approvals.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="push">
        <AccordionTrigger>Push</AccordionTrigger>
        <AccordionPanel>Mentions, as they happen.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="sms" disabled>
        <AccordionTrigger>Text message</AccordionTrigger>
        <AccordionPanel>Not available in your country.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}

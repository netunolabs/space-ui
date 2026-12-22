import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"

const questions = [
  {
    value: "publish",
    question: "When does a scheduled post go out?",
    answer: "At the time you picked, in the time zone of the workspace.",
  },
  {
    value: "edit",
    question: "Can I edit a post after it is approved?",
    answer: "Yes. The edit sends it back to review.",
  },
  {
    value: "invite",
    question: "How do I invite someone?",
    answer: "Open the workspace settings and add their email.",
  },
]

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["publish"]} className="max-w-md">
      {questions.map(({ value, question, answer }) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionPanel>{answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

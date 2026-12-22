import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"

const licenses = [
  {
    name: "React",
    author: "Meta",
    license: "MIT",
    notice: "Copyright (c) Meta Platforms, Inc. and affiliates.",
  },
  {
    name: "shadcn/ui",
    author: "shadcn",
    license: "MIT",
    notice: "Copyright (c) 2023 shadcn",
  },
]

export default function AccordionLicenses() {
  return (
    <Accordion className="max-w-md">
      {licenses.map(({ name, author, license, notice }) => (
        <AccordionItem key={name} value={name}>
          <AccordionTrigger description={author} end={license}>
            {name}
          </AccordionTrigger>
          <AccordionPanel>
            <p className="rounded-lg bg-muted p-3 font-mono text-xs">
              {notice}
            </p>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

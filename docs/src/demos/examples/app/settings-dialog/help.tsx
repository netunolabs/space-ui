import { IconFileText } from "@tabler/icons-react"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
  SettingsDialogTrigger,
} from "@/components/ui/app/settings-dialog"
import { Button } from "@/components/ui/button"

const projects = [
  { name: "React", notice: "Copyright (c) Meta Platforms, Inc." },
  { name: "shadcn/ui", notice: "Copyright (c) 2023 shadcn" },
]

export default function SettingsDialogHelp() {
  return (
    <SettingsDialog>
      <SettingsDialogTrigger render={<Button variant="outline" />}>
        Help
      </SettingsDialogTrigger>
      <SettingsDialogContent defaultSection="licenses">
        <SettingsDialogMenu title="Help">
          <SettingsDialogItem value="licenses" icon={<IconFileText />}>
            Licenses
          </SettingsDialogItem>
        </SettingsDialogMenu>
        <SettingsDialogPanel
          value="licenses"
          title="Licenses"
          description="The projects this app is built on."
        >
          <Accordion>
            {projects.map(({ name, notice }) => (
              <AccordionItem key={name} value={name}>
                <AccordionTrigger end="MIT" headingLevel={4}>
                  {name}
                </AccordionTrigger>
                <AccordionPanel>{notice}</AccordionPanel>
              </AccordionItem>
            ))}
          </Accordion>
        </SettingsDialogPanel>
      </SettingsDialogContent>
    </SettingsDialog>
  )
}

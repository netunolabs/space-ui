import type { AppEntry } from "../types"

export const inspect: AppEntry[] = [
  {
    slug: "property-list",
    name: "Property list",
    imports: ["PropertyList"],
    registry: "property-list",
    description:
      "Label and value pairs in two aligned columns, with monospaced values and a copy button where the value is worth copying.",
  },
  {
    slug: "json-view",
    name: "JSON view",
    imports: ["JsonView"],
    registry: "json-view",
    description:
      "A JSON tree that folds by depth, with the types in color and a button that copies the whole value.",
  },
  {
    slug: "event-log",
    name: "Event log",
    imports: ["EventLog"],
    registry: "event-log",
    description:
      "The events of a request or a job in order, each with its time and kind, expanding into the JSON it carried.",
  },
  {
    slug: "timing-waterfall",
    name: "Timing waterfall",
    imports: ["TimingWaterfall"],
    registry: "timing-waterfall",
    description:
      "Where the time went, as lanes of bars on one shared scale, from the first byte to the end.",
  },
]

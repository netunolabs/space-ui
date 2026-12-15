import type { ReactNode } from "react"

import { exampleLoader } from "~/content/guides"
import type {
  Guide,
  GuideComponent,
  GuideExample,
  GuideProp,
  Kit,
} from "~/content/types"
import { DemoPreview } from "~/ui/demo-preview"
import { RichText } from "~/ui/rich-text"
import { Section } from "~/ui/section"

type GuideSectionsProps = { kit: Kit; slug: string; guide: Guide }

export function GuideSections({ kit, slug, guide }: GuideSectionsProps) {
  return (
    <>
      {guide.examples.length > 0 && (
        <Section id="examples" title="Examples">
          {guide.examples.map((example) => (
            <Example key={example.id} kit={kit} slug={slug} example={example} />
          ))}
        </Section>
      )}
      {guide.api.length > 0 && (
        <Section id="api-reference" title="API reference" lead={apiLead(guide)}>
          {guide.api.map((component) => (
            <ApiTable key={component.component} component={component} />
          ))}
        </Section>
      )}
      {guide.accessibility.length > 0 && (
        <Section id="accessibility" title="Accessibility">
          <ul>
            {guide.accessibility.map((line) => (
              <li key={line}>
                <RichText text={line} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}

function SubHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3
      id={id}
      className="group pt-4 text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] first:pt-0"
    >
      <a href={`#${id}`} className="outline-none focus-visible:underline">
        {children}
        <span
          aria-hidden="true"
          className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
        >
          #
        </span>
      </a>
    </h3>
  )
}

type ExampleProps = { kit: Kit; slug: string; example: GuideExample }

function Example({ kit, slug, example }: ExampleProps) {
  const load = exampleLoader(kit, slug, example.id)
  return (
    <>
      <SubHeading id={`example-${example.id}`}>{example.title}</SubHeading>
      <p>
        <RichText text={example.description} />
      </p>
      {load && <DemoPreview load={load} name={example.title.toLowerCase()} />}
    </>
  )
}

function apiLead(guide: Guide) {
  if (guide.api.every((entry) => entry.kind === "tokens"))
    return "The CSS variables the setup defines, with the Tailwind utility that reads each one."
  return "The props each part adds. Unless its entry says otherwise, a part also takes the attributes of the element it renders, such as className."
}

/* Um nome em minúscula é uma função ou um hook: a tabela lista argumentos e campos, não props. */
const isFunction = (name: string) => /^[a-z]/.test(name)

const anchorOf = (name: string) =>
  `api-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`

function headersOf(component: GuideComponent) {
  if (component.kind === "tokens") return ["Token", "Utility"]
  return [isFunction(component.component) ? "Name" : "Prop", "Type"]
}

function emptyText(component: GuideComponent) {
  if (isFunction(component.component)) return "Takes no arguments."
  if (component.attributes === false) return "No props of its own."
  return "No props of its own: it takes the attributes of the element it renders."
}

function ApiTable({ component }: { component: GuideComponent }) {
  const [first, second] = headersOf(component)
  const closed = component.attributes === false && component.props.length > 0
  return (
    <>
      <SubHeading id={anchorOf(component.component)}>
        {component.kind === "tokens" ? (
          component.component
        ) : (
          <code>{component.component}</code>
        )}
      </SubHeading>
      {component.description && (
        <p>
          <RichText text={component.description} />
        </p>
      )}
      {component.props.length > 0 ? (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="min-w-[36rem]">
            <thead>
              <tr>
                <th className="w-[22%]">{first}</th>
                <th className="w-[30%]">{second}</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {component.props.map((prop) => (
                <PropRow key={prop.name} prop={prop} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-muted-foreground">{emptyText(component)}</p>
      )}
      {closed && (
        <p className="text-muted-foreground">It takes only these props.</p>
      )}
    </>
  )
}

function PropRow({ prop }: { prop: GuideProp }) {
  return (
    <tr>
      <td>
        <code>{prop.name}</code>
        {prop.required && (
          <span className="mt-1 block text-xs text-muted-foreground">
            Required
          </span>
        )}
      </td>
      <td className="break-words">
        <code>{prop.type}</code>
        {prop.default !== undefined && (
          <span className="mt-1.5 block text-xs">
            Default: <code>{prop.default}</code>
          </span>
        )}
      </td>
      <td>
        <RichText text={prop.description} />
        {prop.values && (
          <ul className="mt-2 space-y-1.5">
            {prop.values.map((value) => (
              <li key={value.name}>
                <code>{value.name}</code>: <RichText text={value.description} />
              </li>
            ))}
          </ul>
        )}
      </td>
    </tr>
  )
}

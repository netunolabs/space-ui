import { Link } from "react-router"

import {
  firstComponent,
  indexCss,
  rootMounts,
  viteConfig,
} from "~/content/setup-snippets"
import { DocPage } from "~/layout/doc-page"
import { CodeBlock } from "~/ui/code-block"
import { CommandTabs } from "~/ui/command-tabs"
import { PageHeader } from "~/ui/page-header"
import { Section } from "~/ui/section"

export function QuickStart() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "General" }]}
        title="Quick start"
        description="Add space-ui to a Vite and React app and render your first component."
      />
      <Section id="registry" title="1. Point the app at the registry">
        <p>
          space-ui is a shadcn registry. Add the <code>@space-ui</code> registry
          to your <code>components.json</code> as shown in{" "}
          <Link to="/installation">Installation</Link>.
        </p>
      </Section>
      <Section id="setup" title="2. Add the setup">
        <p>
          The setup writes the brand tokens and the Vite plugin into your app
          and installs the exact ui-sdk versions.
        </p>
        <CommandTabs args="add @space-ui/setup" />
      </Section>
      <Section id="wire" title="3. Wire Vite and the CSS">
        <p>
          The setup only writes files. Register the plugin, which pre-bundles
          the ui-sdk entries, and point <code>@</code> to <code>src</code>, as
          in the <code>paths</code> of your{" "}
          <Link to="/installation#vite">tsconfig</Link>:
        </p>
        <CodeBlock file="vite.config.ts" code={viteConfig} />
        <p>
          Then import the tokens after Tailwind, with <code>@layer ui-sdk</code>{" "}
          first so your styles win over the ui-sdk's.{" "}
          <Link to="/installation#css">Installation</Link> explains the order.
        </p>
        <CodeBlock file="src/index.css" code={indexCss} />
      </Section>
      <Section id="component" title="4. Add a component">
        <CommandTabs args="add @space-ui/button" />
        <p>
          The code lands in your app, under the alias you chose for components:
        </p>
        <CodeBlock file="src/toolbar.tsx" code={firstComponent} />
      </Section>
      <Section id="mount" title="5. Mount the root pieces">
        <CommandTabs args="add @space-ui/alert-dialog @space-ui/toast" />
        <p>
          Two components live once near the root: <code>&lt;Toaster /&gt;</code>{" "}
          for <code>toast()</code> and <code>&lt;ConfirmDialog /&gt;</code> for{" "}
          <code>confirm()</code>.
        </p>
        <CodeBlock file="src/app.tsx" code={rootMounts} />
      </Section>
      <Section id="next" title="Next steps">
        <ul>
          <li>
            Read <Link to="/installation">Installation</Link> for the fonts, the
            themes and the agent bridge.
          </li>
          <li>
            Browse the <Link to="/components">general components</Link> and the{" "}
            <Link to="/components/ai-chat">AI Chat</Link> components.
          </li>
        </ul>
      </Section>
    </DocPage>
  )
}

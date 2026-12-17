import {
  agentBridge,
  componentsJson,
  fontsCss,
  indexCss,
  tsconfigPaths,
  viteConfig,
} from "~/content/setup-snippets"
import { DocPage } from "~/layout/doc-page"
import { CodeBlock } from "~/ui/code-block"
import { CommandTabs } from "~/ui/command-tabs"
import { PageHeader } from "~/ui/page-header"
import { Section } from "~/ui/section"

export function Installation() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "General" }]}
        title="Installation"
        description="How your app receives space-ui components. There is no npm package and no build step: the app gets the source code."
      />
      <RegistrySection />
      <SetupSection />
      <ViteSection />
      <CssSection />
      <FontsSection />
      <AgentsSection />
    </DocPage>
  )
}

function RegistrySection() {
  return (
    <Section id="registry" title="Registry">
      <CodeBlock file="components.json" code={componentsJson} />
      <ul>
        <li>
          <strong>
            The style starts with <code>ui-sdk-</code>.
          </strong>{" "}
          That makes the CLI treat the base as ui-sdk, so <code>add</code>{" "}
          always takes the namespace: <code>@space-ui/button</code>. Without it,
          the CLI looks in the shadcn registry and gets a 404.
        </li>
        <li>
          <strong>The version is the tag in the URL</strong> (
          <code>v0.4.0</code>). To update, change the tag, see what changes with{" "}
          <code>add @space-ui/&lt;item&gt; --diff</code> (it writes nothing),
          then write it with <code>--overwrite</code>. A plain <code>add</code>{" "}
          asks before replacing each file that changed. Release notes live in
          the repository's Releases.
        </li>
        <li>
          The <code>aliases</code> are your app's. The CLI rewrites the
          components' <code>@/lib/*</code> and <code>@/components/ui/*</code>{" "}
          imports to them.
        </li>
      </ul>
    </Section>
  )
}

function SetupSection() {
  return (
    <Section id="setup" title="Setup">
      <CommandTabs args="add @space-ui/setup" />
      <p>
        It installs the ui-sdk, <code>cn</code>,{" "}
        <code>class-variance-authority</code> and{" "}
        <code>@tabler/icons-react</code> at the exact versions the kit uses, and
        writes three files:
      </p>
      <table>
        <thead>
          <tr>
            <th>File</th>
            <th>What it is</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>&lt;lib&gt;/space-ui.css</code>
            </td>
            <td>The brand tokens</td>
          </tr>
          <tr>
            <td>
              <code>&lt;lib&gt;/part-class.ts</code>
            </td>
            <td>
              <code>partClass</code>, which merges the base class with yours
            </td>
          </tr>
          <tr>
            <td>
              <code>space-ui.vite.ts</code>
            </td>
            <td>
              The Vite plugin, next to <code>vite.config.ts</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Every component depends on the setup, so the first component you add
        brings it too.
      </p>
    </Section>
  )
}

function ViteSection() {
  return (
    <Section id="vite" title="Vite">
      <p>
        The plugin pre-bundles the ui-sdk entries. Without it, the dev server
        reloads the page the first time you visit each new component.
      </p>
      <CodeBlock file="vite.config.ts" code={viteConfig} />
      <p>
        The components import each other through <code>@</code>. If your app
        doesn't have that alias yet, add it to TypeScript too, in{" "}
        <code>tsconfig.json</code>, where the shadcn CLI looks for it, and in{" "}
        <code>tsconfig.app.json</code>:
      </p>
      <CodeBlock file="tsconfig.app.json" code={tsconfigPaths} />
    </Section>
  )
}

function CssSection() {
  return (
    <Section id="css" title="CSS">
      <p>
        Order matters. <code>@layer ui-sdk</code> comes first: it is the layer
        where the ui-sdk injects the little CSS it needs, and declared first it
        loses to any style of yours. The tokens come after Tailwind.
      </p>
      <CodeBlock file="src/index.css" code={indexCss} />
    </Section>
  )
}

function FontsSection() {
  return (
    <Section id="fonts-and-theme" title="Fonts and theme">
      <p>
        The typeface is Geist. The tokens look for the <code>"Geist"</code> and{" "}
        <code>"Geist Mono"</code> families by name, the ones Google Fonts uses.
        The Fontsource packages register other names, so set{" "}
        <code>--font-geist-sans</code> and <code>--font-geist-mono</code> after
        the imports:
      </p>
      <CodeBlock file="src/index.css" code={fontsCss} />
      <p>
        The theme comes from the <code>data-theme</code> attribute on{" "}
        <code>&lt;html&gt;</code>: <code>light</code> (default),{" "}
        <code>dark</code> or <code>system</code>. No component takes the theme
        as a prop.
      </p>
    </Section>
  )
}

function AgentsSection() {
  return (
    <Section id="agents" title="Agents">
      <p>
        The agent bridge comes straight from the ui-sdk. The app has a single
        copy of the ui-sdk, so the bridge sees every component on the screen.
      </p>
      <CodeBlock file="src/agent.ts" code={agentBridge} />
      <p>
        <code>agent.snapshot()</code> lists the components on screen with their
        state and actions; <code>agent.act(&#123; steps &#125;)</code> runs
        actions by each field's label; <code>agentTools</code> describes both as
        tools for the model. Steps marked with <code>data-agent-confirm</code>{" "}
        wait for a person's approval.
      </p>
    </Section>
  )
}

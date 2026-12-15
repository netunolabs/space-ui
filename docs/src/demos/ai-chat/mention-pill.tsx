import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

export default function MentionPillDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <UserMessage text="Compare @campanha:Natal 2026 com @campanha:Black Friday 2026 e siga o @arquivo:guia-da-marca-2026.pdf.">
        Compare{" "}
        <MentionPill
          kind="campaign"
          label="Natal 2026"
          status="active"
          href="#campanha-natal-2026"
        />{" "}
        com{" "}
        <MentionPill
          kind="campaign"
          label="Black Friday 2026"
          status="ended"
          href="#campanha-black-friday-2026"
        />{" "}
        e siga o{" "}
        <span className="whitespace-nowrap">
          <MentionPill
            kind="file"
            label="guia-da-marca-2026.pdf"
            href="#guia-da-marca-2026"
          />
          .
        </span>
      </UserMessage>
      <AgentMessage agentName="Analista de dados">
        <p>
          O{" "}
          <MentionPill
            kind="post"
            platform="instagram"
            label="Carrossel Kit Natal"
            href="#post-carrossel-kit-natal"
          />{" "}
          já passou o melhor post da Black Friday em salvamentos. Pedi ao{" "}
          <MentionPill
            kind="agent"
            label="Revisor de textos"
            hue="aurora"
            href="#agente-revisor-de-textos"
          />{" "}
          que confira as legendas com o guia.
        </p>
      </AgentMessage>
    </div>
  )
}
